/**
 * Launcher preferences (PLAN §2.8): what a person hid, pinned and reordered, and where the switcher sits. The
 * switcher reads and writes them through one store interface. This file has the interface and its three stores:
 * this browser, the Ever account and an app's own backend. The last two get their transport from the host: the
 * functions the app passes in. Nothing in here calls an Ever host, or any host.
 */
export interface LauncherPrefs {
	/** Grows by one on every write; 0 means "never saved". */
	version: number;
	hidden: string[];
	pinned: string[];
	order: string[];
	/** Where the switcher sits in an app. The values every app and the Platform API already store. */
	placement?: 'sidebar' | 'header' | 'rail';
}

export type LauncherPlacement = NonNullable<LauncherPrefs['placement']>;

export interface LauncherPrefsStore {
	/** `account`: Ever Platform. `standalone`: the app's own backend. `browser`: this browser only. */
	mode: 'account' | 'standalone' | 'browser';
	/** Null when the person has never saved a set. A failed read rejects, and must never lead to a write. */
	read(userId: string): Promise<LauncherPrefs | null>;
	/** Rejects with `PrefsConflictError` when `baseVersion` is no longer the stored version. */
	write(userId: string, next: LauncherPrefs, baseVersion: number): Promise<LauncherPrefs>;
}

export class PrefsConflictError extends Error {
	/** What is stored now, when the store said so with the refusal. */
	readonly stored: LauncherPrefs | null;

	constructor(stored: LauncherPrefs | null = null) {
		super('Launcher preferences changed elsewhere: read them again before writing.');
		this.name = 'PrefsConflictError';
		this.stored = stored;
	}
}

export const EMPTY_PREFS: LauncherPrefs = { version: 0, hidden: [], pinned: [], order: [] };

/** The id signed-out people share. Only this key may be copied into an account, once (PLAN §2.8). */
export const ANONYMOUS_USER = 'anon';

/** `ever-launcher:<userId>`: one key per person, so two people on one browser never read each other's set. */
export function prefsKey(userId: string): string {
	return `ever-launcher:${userId || ANONYMOUS_USER}`;
}

function uniqueStrings(value: unknown): string[] {
	if (!Array.isArray(value)) {
		return [];
	}
	return [...new Set(value.filter((item): item is string => typeof item === 'string' && item.length > 0))];
}

/** Anything read from storage or a network, made safe: unknown shapes become the empty set. */
export function sanitizePrefs(value: unknown): LauncherPrefs | null {
	if (!value || typeof value !== 'object') {
		return null;
	}
	const raw = value as Record<string, unknown>;
	const version = typeof raw.version === 'number' && Number.isInteger(raw.version) && raw.version >= 0 ? raw.version : 0;
	const prefs: LauncherPrefs = {
		version,
		hidden: uniqueStrings(raw.hidden),
		pinned: uniqueStrings(raw.pinned),
		order: uniqueStrings(raw.order)
	};
	if (raw.placement === 'sidebar' || raw.placement === 'header' || raw.placement === 'rail') {
		prefs.placement = raw.placement;
	}
	return prefs;
}

/** True when the set says anything: something hidden, pinned or moved, or a placement. */
export function hasPrefs(prefs: LauncherPrefs | null | undefined): prefs is LauncherPrefs {
	return !!prefs && (prefs.hidden.length > 0 || prefs.pinned.length > 0 || prefs.order.length > 0 || prefs.placement !== undefined);
}

export interface KeyValueStorage {
	getItem(key: string): string | null;
	setItem(key: string, value: string): void;
	removeItem?(key: string): void;
}

/**
 * The window's storage, or the one given, behind calls that never throw: a browser that refuses storage (private
 * mode, a blocked cookie jar) keeps the values in memory for as long as the page lives.
 */
export function tolerantStorage(storage?: KeyValueStorage | null): Required<KeyValueStorage> {
	const memory = new Map<string, string>();
	const real = (): KeyValueStorage | null => {
		try {
			return storage ?? (typeof window === 'undefined' ? null : window.localStorage);
		} catch {
			return null;
		}
	};
	return {
		getItem(key) {
			const kept = memory.get(key);
			if (kept !== undefined) {
				return kept;
			}
			try {
				return real()?.getItem(key) ?? null;
			} catch {
				return null;
			}
		},
		setItem(key, value) {
			try {
				const target = real();
				if (target) {
					target.setItem(key, value);
					memory.delete(key);
					return;
				}
			} catch {
				// Falls through to memory.
			}
			memory.set(key, value);
		},
		removeItem(key) {
			memory.delete(key);
			try {
				real()?.removeItem?.(key);
			} catch {
				// Nothing to remove from a storage that cannot be used.
			}
		}
	};
}

export interface BrowserPrefsStore extends LauncherPrefsStore {
	mode: 'browser';
	/** The stored set, read at once (for the first paint). */
	peek(userId: string): LauncherPrefs | null;
	/** Keeps a set as it is, version included: the copy of what a backend stored. */
	put(userId: string, prefs: LauncherPrefs): void;
	remove(userId: string): void;
}

/**
 * Preferences in `localStorage`, one key per user id. Sign-out needs to clear nothing: the next person reads
 * another key. Pass a storage to test it; by default it uses the window's.
 */
export function createBrowserPrefsStore(storage?: KeyValueStorage | null): BrowserPrefsStore {
	const box = tolerantStorage(storage);
	const peek = (userId: string): LauncherPrefs | null => {
		const text = box.getItem(prefsKey(userId));
		if (text === null) {
			return null;
		}
		try {
			return sanitizePrefs(JSON.parse(text));
		} catch {
			return null;
		}
	};
	const put = (userId: string, prefs: LauncherPrefs) => {
		box.setItem(prefsKey(userId), JSON.stringify(sanitizePrefs(prefs) ?? EMPTY_PREFS));
	};
	return {
		mode: 'browser',
		peek,
		put,
		remove: (userId) => box.removeItem(prefsKey(userId)),
		async read(userId) {
			return peek(userId);
		},
		async write(userId, next, baseVersion) {
			const stored = peek(userId);
			if ((stored?.version ?? 0) !== baseVersion) {
				throw new PrefsConflictError(stored);
			}
			const clean = { ...(sanitizePrefs(next) ?? EMPTY_PREFS), version: baseVersion + 1 };
			put(userId, clean);
			return clean;
		}
	};
}

/**
 * How a host reaches the place a signed-in person's set is kept. The app writes these two functions: a request
 * to its own backend, which for an Ever account passes it on to Ever Platform. The package never makes a request.
 */
export interface PrefsTransport {
	/** The stored set, or null/undefined when the person has none. Rejects when it cannot be read. */
	read(userId: string): Promise<unknown>;
	/**
	 * Stores `next` if the stored version is still `baseVersion`, and answers the stored set. A version conflict
	 * rejects with a `PrefsConflictError`, or with any error whose `status` is 409 or 412 (a failed `If-Match`) or
	 * whose `code` is `conflict`, `version_conflict` or `stale_version`.
	 */
	write(userId: string, next: LauncherPrefs, baseVersion: number): Promise<unknown>;
}

function isConflict(error: unknown): boolean {
	if (error instanceof PrefsConflictError) {
		return true;
	}
	if (!error || typeof error !== 'object') {
		return false;
	}
	const raw = error as { status?: unknown; statusCode?: unknown; code?: unknown; name?: unknown };
	// 412 is what an API answers to a failed `If-Match`: the same thing under another number.
	const status = raw.status ?? raw.statusCode;
	return (
		status === 409 ||
		status === 412 ||
		raw.code === 'conflict' ||
		raw.code === 'version_conflict' ||
		raw.code === 'stale_version' ||
		raw.name === 'PrefsConflictError'
	);
}

function createHostPrefsStore(mode: 'account' | 'standalone', transport: PrefsTransport): LauncherPrefsStore {
	const person = (userId: string): string => {
		if (!userId || userId === ANONYMOUS_USER) {
			throw new Error(`The ${mode} store keeps a signed-in person's set: a signed-out visitor has none there.`);
		}
		return userId;
	};
	return {
		mode,
		async read(userId) {
			return sanitizePrefs(await transport.read(person(userId)));
		},
		async write(userId, next, baseVersion) {
			const clean = { ...(sanitizePrefs(next) ?? EMPTY_PREFS), version: baseVersion };
			let stored: unknown;
			try {
				stored = await transport.write(person(userId), clean, baseVersion);
			} catch (error) {
				if (isConflict(error)) {
					const held = error as { stored?: unknown; current?: unknown };
					throw new PrefsConflictError(sanitizePrefs(held.stored ?? held.current ?? null));
				}
				throw error;
			}
			return sanitizePrefs(stored) ?? { ...clean, version: baseVersion + 1 };
		}
	};
}

/**
 * The Ever account's set: one for all Ever apps. Use it when the deployment has a platform link and the person
 * is signed in with Ever ID. The transport is the host's.
 */
export function createAccountPrefsStore(transport: PrefsTransport): LauncherPrefsStore {
	return createHostPrefsStore('account', transport);
}

/**
 * A self-hosted app's own set, per user, in its own database. Use it when the install is not connected to Ever
 * Platform. The transport is the host's own API: no request leaves the install.
 */
export function createStandalonePrefsStore(transport: PrefsTransport): LauncherPrefsStore {
	return createHostPrefsStore('standalone', transport);
}

/**
 * For an install that was connected to Ever Platform later: the account holds the set, and every write is copied
 * to the app's own store, so disconnecting loses nothing. A copy that fails never fails the write: the next write
 * copies again.
 */
export function createMirroredPrefsStore(primary: LauncherPrefsStore, mirror: LauncherPrefsStore): LauncherPrefsStore {
	return {
		mode: primary.mode,
		read: (userId) => primary.read(userId),
		async write(userId, next, baseVersion) {
			const stored = await primary.write(userId, next, baseVersion);
			try {
				const copy = await mirror.read(userId);
				await mirror.write(userId, stored, copy?.version ?? 0);
			} catch {
				// The copy catches up on the next write.
			}
			return stored;
		}
	};
}
