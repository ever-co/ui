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
export declare class PrefsConflictError extends Error {
    readonly stored: LauncherPrefs | null;
    constructor(stored: LauncherPrefs | null);
}
export declare const EMPTY_PREFS: LauncherPrefs;
/** The id signed-out people share. Only this key may be copied into an account, once (PLAN §2.8). */
export declare const ANONYMOUS_USER = "anon";
/** `ever-launcher:<userId>`: one key per person, so two people on one browser never read each other's set. */
export declare function prefsKey(userId: string): string;
/** Anything read from storage or a network, made safe: unknown shapes become the empty set. */
export declare function sanitizePrefs(value: unknown): LauncherPrefs | null;
interface KeyValueStorage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
}
/**
 * Preferences in `localStorage`, one key per user id. Sign-out needs to clear nothing: the next person reads
 * another key. Pass a storage to test it; by default it uses the window's.
 */
export declare function createBrowserPrefsStore(storage?: KeyValueStorage): LauncherPrefsStore;
export {};
