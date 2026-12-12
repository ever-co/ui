import { type BrowserPrefsStore, type LauncherPrefs, type LauncherPrefsStore } from './prefs.js';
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
    /** Reads the set. Never rejects: a backend that cannot be read gives the browser's copy and `offline`. */
    load(): Promise<LauncherPrefs>;
    /** Makes a change, shows it at once and stores it. Rejects when it could not be stored; the change is then undone. */
    update(change: PrefsChange): Promise<LauncherPrefs>;
    /** Back to the default: nothing hidden, pinned or moved, no placement. */
    reset(): Promise<LauncherPrefs>;
    dispose(): void;
}
/**
 * One person's preferences on one page, with the rules of PLAN §2.8 built in:
 *
 * - The first paint uses this person's own key in this browser, or the default. Never another person's.
 * - A failed read never leads to a write to the backend: until a read succeeds, changes stay in this browser.
 * - Only the signed-out key (`ever-launcher:anon`) is ever copied into a signed-in person's set, once, and only
 *   when that person has no set yet (version 0).
 * - A version conflict is settled by reading the newer set and making the same change on top of it.
 */
export declare function createPrefsSession(options?: PrefsSessionOptions): PrefsSession;
