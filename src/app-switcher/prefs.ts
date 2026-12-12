/**
 * Launcher preferences (PLAN §2.8): what a person hid, pinned and reordered. The switcher reads and writes them
 * through one store interface; this file has the interface and the browser store. The account store (Ever
 * Platform) and each app's own store are written by their hosts against the same interface.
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

export interface LauncherPrefsStore {
	/** `account`: Ever Platform. `standalone`: the app's own backend. `browser`: this browser only. */
	mode: 'account' | 'standalone' | 'browser';
	/** Null when the person has never saved a set. A failed read rejects, and must never lead to a write. */
	read(userId: string): Promise<LauncherPrefs | null>;
	/** Rejects with `PrefsConflictError` when `baseVersion` is no longer the stored version. */
	write(userId: string, next: LauncherPrefs, baseVersion: number): Promise<LauncherPrefs>;
}

export class PrefsConflictError extends Error {
	readonly stored: LauncherPrefs | null;

	constructor(stored: LauncherPrefs | null) {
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

interface KeyValueStorage {
	getItem(key: string): string | null;
	setItem(key: string, value: string): void;
}

/**
 * Preferences in `localStorage`, one key per user id. Sign-out needs to clear nothing: the next person reads
 * another key. Pass a storage to test it; by default it uses the window's.
 */
export function createBrowserPrefsStore(storage?: KeyValueStorage): LauncherPrefsStore {
	const resolveStorage = (): KeyValueStorage => storage ?? window.localStorage;
	const readNow = (userId: string): LauncherPrefs | null => {
		const text = resolveStorage().getItem(prefsKey(userId));
		if (text === null) {
			return null;
		}
		try {
			return sanitizePrefs(JSON.parse(text));
		} catch {
			return null;
		}
	};
	return {
		mode: 'browser',
		async read(userId) {
			return readNow(userId);
		},
		async write(userId, next, baseVersion) {
			const stored = readNow(userId);
			const storedVersion = stored?.version ?? 0;
			if (storedVersion !== baseVersion) {
				throw new PrefsConflictError(stored);
			}
			const clean = sanitizePrefs({ ...next, version: baseVersion + 1 }) ?? { ...EMPTY_PREFS, version: baseVersion + 1 };
			resolveStorage().setItem(prefsKey(userId), JSON.stringify(clean));
			return clean;
		}
	};
}
