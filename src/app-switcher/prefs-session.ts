import {
	ANONYMOUS_USER,
	type BrowserPrefsStore,
	createBrowserPrefsStore,
	EMPTY_PREFS,
	hasPrefs,
	type LauncherPrefs,
	type LauncherPrefsStore,
	PrefsConflictError,
	prefsKey,
	sanitizePrefs
} from './prefs.js';

/** `idle`: nothing read yet. `offline`: the backend could not be read, so this browser's copy is in use. */
export type PrefsStatus = 'idle' | 'loading' | 'ready' | 'offline';

/** A change to the set, as a function, so it can be made again on a newer set after a version conflict. */
export type PrefsChange = (prefs: LauncherPrefs) => LauncherPrefs;

export interface PrefsSnapshot {
	prefs: LauncherPrefs;
	status: PrefsStatus;
	/** Where writes go right now. `browser` when signed out, and while the backend cannot be read. */
	mode: LauncherPrefsStore['mode'];
}

export interface PrefsSessionOptions {
	/** The signed-in person's id. Absent or empty: a signed-out visitor. */
	userId?: string | null;
	/** Where a signed-in person's set is kept: an account or a standalone store. Absent: this browser only. */
	store?: LauncherPrefsStore | null;
	/** This browser's copy. Default: `localStorage`. Null: keep nothing in the browser. */
	browser?: BrowserPrefsStore | null;
	/** Told about a read or a write that failed. */
	onError?: (error: unknown) => void;
}

export interface PrefsSession {
	/** The same object until something changes (fits React's `useSyncExternalStore`). */
	snapshot(): PrefsSnapshot;
	subscribe(listener: () => void): () => void;
	/**
	 * Reads the set, again on every call; calls made while a backend is being read share that read, also from a
	 * listener. A backend that cannot be read is no rejection: it gives the browser's copy and `offline`. To try
	 * again from a listener told of `offline`, wait a moment first (a timer).
	 */
	load(): Promise<LauncherPrefs>;
	/** Makes a change, shows it at once and stores it. Rejects when it could not be stored; the change is then undone. */
	update(change: PrefsChange): Promise<LauncherPrefs>;
	/** Back to the default: nothing hidden, pinned or moved, no placement. */
	reset(): Promise<LauncherPrefs>;
	dispose(): void;
}

const MAX_CONFLICT_RETRIES = 3;

/**
 * One person's preferences on one page, with the rules of PLAN §2.8 built in:
 *
 * - The first paint uses this person's own key in this browser, or the default. Never another person's.
 * - A failed read never leads to a write to the backend: until a read succeeds, changes stay in this browser.
 * - Only the signed-out key (`ever-launcher:anon`) is ever copied into a signed-in person's set, once, and only
 *   when that person has no set yet (version 0).
 * - A version conflict is settled by reading the newer set and making the same change on top of it.
 */
export function createPrefsSession(options: PrefsSessionOptions = {}): PrefsSession {
	const userId = options.userId || ANONYMOUS_USER;
	const browser = options.browser === null ? null : (options.browser ?? createBrowserPrefsStore());
	const backend = userId === ANONYMOUS_USER ? null : (options.store ?? null);
	const listeners = new Set<() => void>();
	const pending: PrefsChange[] = [];

	let confirmed: LauncherPrefs = browser?.peek(userId) ?? EMPTY_PREFS;
	let status: PrefsStatus = 'idle';
	let isBackendRead = false;
	let loading: Promise<LauncherPrefs> | null = null;
	let chain: Promise<unknown> = Promise.resolve();
	let isDisposed = false;

	const apply = (change: PrefsChange, base: LauncherPrefs): LauncherPrefs => ({
		...(sanitizePrefs(change(base)) ?? EMPTY_PREFS),
		version: base.version
	});
	const view = (): LauncherPrefs => pending.reduce((prefs, change) => apply(change, prefs), confirmed);
	const says = (prefs: LauncherPrefs) => JSON.stringify([prefs.hidden, prefs.pinned, prefs.order, prefs.placement ?? null]);
	const mode = (): LauncherPrefsStore['mode'] => (backend && status !== 'offline' ? backend.mode : 'browser');
	const takeSnapshot = (): PrefsSnapshot => ({ prefs: view(), status, mode: mode() });
	let snapshot = takeSnapshot();
	const publish = () => {
		snapshot = takeSnapshot();
		if (!isDisposed) {
			for (const listener of [...listeners]) {
				listener();
			}
		}
	};

	// Only the signed-out key may be copied into a person's set: once, and only when they have none.
	const adoptAnonymous = async (): Promise<LauncherPrefs | null> => {
		const anonymous = browser?.peek(ANONYMOUS_USER);
		if (!backend || !browser || !hasPrefs(anonymous)) {
			return null;
		}
		try {
			const stored = await backend.write(userId, { ...anonymous, version: 0 }, 0);
			browser.remove(ANONYMOUS_USER);
			return stored;
		} catch (error) {
			if (error instanceof PrefsConflictError) {
				// A set was saved meanwhile, in another tab or on another device: it stands, nothing is copied.
				return error.stored ?? (await backend.read(userId));
			}
			// The copy waits for the next load; the person starts from the default.
			options.onError?.(error);
			return null;
		}
	};

	// Read at once, so there is nothing to wait for. Only a difference is told: a listener that loads in its turn,
	// here or in another session on the page, comes to an end.
	const readBrowser = () => {
		// With nothing kept in the browser either, this page's own set is the only one there is.
		const stored = browser ? (browser.peek(userId) ?? EMPTY_PREFS) : confirmed;
		const isNew = status !== 'ready' || stored.version !== confirmed.version || says(stored) !== says(confirmed);
		confirmed = stored;
		status = 'ready';
		if (isNew) {
			publish();
		}
	};

	const readBackend = async (store: LauncherPrefsStore) => {
		try {
			let stored = await store.read(userId);
			isBackendRead = true;
			if (!stored || stored.version === 0) {
				stored = (await adoptAnonymous()) ?? stored;
			}
			confirmed = stored ?? EMPTY_PREFS;
			browser?.put(userId, confirmed);
			status = 'ready';
		} catch (error) {
			isBackendRead = false;
			status = 'offline';
			confirmed = browser?.peek(userId) ?? confirmed;
			options.onError?.(error);
		} finally {
			// Over only once everybody was told, so a listener that loads at every notification does not start the next read.
			try {
				publish();
			} finally {
				loading = null;
			}
		}
	};

	const load = (): Promise<LauncherPrefs> => {
		if (loading) {
			return loading;
		}
		if (!backend) {
			return new Promise((resolve) => {
				readBrowser();
				resolve(view());
			});
		}
		status = 'loading';
		// Set before anybody is told, so a listener that loads gets this read, not another one.
		const reading = Promise.resolve(backend).then(readBackend).then(view);
		loading = reading;
		publish();
		return reading;
	};

	const storeInBackend = async (store: LauncherPrefsStore, change: PrefsChange): Promise<LauncherPrefs> => {
		let base = confirmed;
		for (let attempt = 0; ; attempt += 1) {
			const next = apply(change, base);
			// A change that changes nothing (the first row moved up, a reset of the default) is not a write.
			if (says(next) === says(base)) {
				return base;
			}
			try {
				const stored = await store.write(userId, next, base.version);
				browser?.put(userId, stored);
				return stored;
			} catch (error) {
				if (!(error instanceof PrefsConflictError) || attempt >= MAX_CONFLICT_RETRIES) {
					throw error;
				}
				// Changed elsewhere: what is stored now is the base, and the same change is made on top of it.
				base = error.stored ?? (await store.read(userId)) ?? EMPTY_PREFS;
			}
		}
	};

	// Signed out, no backend, or a backend that could not be read: this browser, under this person's own key.
	const storeInBrowser = (change: PrefsChange): LauncherPrefs => {
		const base = browser?.peek(userId) ?? confirmed;
		const changed = apply(change, base);
		if (says(changed) === says(base)) {
			return base;
		}
		const next = { ...changed, version: base.version + 1 };
		browser?.put(userId, next);
		return next;
	};

	const update = (change: PrefsChange): Promise<LauncherPrefs> => {
		pending.push(change);
		publish();
		const result = chain.then(async () => {
			try {
				if (status === 'idle' || status === 'loading') {
					await load();
				}
				// In the browser it is stored at once: with a wait here, a load in between would show the change twice.
				confirmed = backend && isBackendRead ? await storeInBackend(backend, change) : storeInBrowser(change);
			} catch (error) {
				options.onError?.(error);
				throw error;
			} finally {
				pending.splice(pending.indexOf(change), 1);
				publish();
			}
			return view();
		});
		chain = result.catch(() => undefined);
		return result;
	};

	// Another tab of this browser stored this person's set: show it here too.
	const onStorage = (event: StorageEvent) => {
		if (event.key === prefsKey(userId) && browser) {
			confirmed = browser.peek(userId) ?? EMPTY_PREFS;
			publish();
		}
	};
	const canListen = typeof window !== 'undefined' && typeof window.addEventListener === 'function';
	if (canListen) {
		window.addEventListener('storage', onStorage);
	}

	return {
		snapshot: () => snapshot,
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		load,
		update,
		reset: () => update((prefs) => ({ ...EMPTY_PREFS, version: prefs.version })),
		dispose() {
			isDisposed = true;
			listeners.clear();
			if (canListen) {
				window.removeEventListener('storage', onStorage);
			}
		}
	};
}
