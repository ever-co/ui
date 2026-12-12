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
export declare class PrefsConflictError extends Error {
    /** What is stored now, when the store said so with the refusal. */
    readonly stored: LauncherPrefs | null;
    constructor(stored?: LauncherPrefs | null);
}
export declare const EMPTY_PREFS: LauncherPrefs;
/** The id signed-out people share. Only this key may be copied into an account, once (PLAN §2.8). */
export declare const ANONYMOUS_USER = "anon";
/** `ever-launcher:<userId>`: one key per person, so two people on one browser never read each other's set. */
export declare function prefsKey(userId: string): string;
/** Anything read from storage or a network, made safe: unknown shapes become the empty set. */
export declare function sanitizePrefs(value: unknown): LauncherPrefs | null;
/** True when the set says anything: something hidden, pinned or moved, or a placement. */
export declare function hasPrefs(prefs: LauncherPrefs | null | undefined): prefs is LauncherPrefs;
export interface KeyValueStorage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem?(key: string): void;
}
/**
 * The window's storage, or the one given, behind calls that never throw: a browser that refuses storage (private
 * mode, a blocked cookie jar) keeps the values in memory for as long as the page lives.
 */
export declare function tolerantStorage(storage?: KeyValueStorage | null): Required<KeyValueStorage>;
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
export declare function createBrowserPrefsStore(storage?: KeyValueStorage | null): BrowserPrefsStore;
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
/**
 * The Ever account's set: one for all Ever apps. Use it when the deployment has a platform link and the person
 * is signed in with Ever ID. The transport is the host's.
 */
export declare function createAccountPrefsStore(transport: PrefsTransport): LauncherPrefsStore;
/**
 * A self-hosted app's own set, per user, in its own database. Use it when the install is not connected to Ever
 * Platform. The transport is the host's own API: no request leaves the install.
 */
export declare function createStandalonePrefsStore(transport: PrefsTransport): LauncherPrefsStore;
/**
 * For an install that was connected to Ever Platform later: the account holds the set, and every write is copied
 * to the app's own store, so disconnecting loses nothing. A copy that fails never fails the write: the next write
 * copies again.
 */
export declare function createMirroredPrefsStore(primary: LauncherPrefsStore, mirror: LauncherPrefsStore): LauncherPrefsStore;
