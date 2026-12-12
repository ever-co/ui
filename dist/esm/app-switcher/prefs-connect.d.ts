import { type KeyValueStorage, type LauncherPrefs, type LauncherPrefsStore } from './prefs.js';
export type PrefsField = 'hidden' | 'pinned' | 'order' | 'placement';
export interface PrefsMerge {
    /** The set to store in the account. Its version is the account's: the base of that write. */
    prefs: LauncherPrefs;
    /** The fields taken from the app's own set. Empty: the account's set stays as it is. */
    taken: PrefsField[];
}
/**
 * A self-hosted install gets connected to Ever Platform later (PLAN §2.8): the set a person made in the app is
 * merged into their Ever account. The account wins, field by field, wherever it already says something; the
 * app's own set fills in what the account leaves open. An account with no set takes the app's set whole.
 */
export declare function mergeOnConnect(own: LauncherPrefs | null, account: LauncherPrefs | null): PrefsMerge;
/** `ever-launcher-connect:<userId>`: remembers that the person was asked, so they are asked once. */
export declare function connectOfferKey(userId: string): string;
export type ConnectOutcome = 'merged' | 'declined' | 'asked-before' | 'nothing-to-merge' | 'unreachable';
export interface ConnectLaterOptions {
    userId: string;
    /** The Ever account's store, now that the install has a platform link. */
    account: LauncherPrefsStore;
    /** The app's own store, which the person used until now. */
    standalone: LauncherPrefsStore;
    /** Asks, once: "Use your switcher settings from this app in your Ever account?" */
    confirm: (merge: PrefsMerge) => boolean | Promise<boolean>;
    /** Where "asked" is remembered. Default: `localStorage`. */
    memory?: KeyValueStorage | null;
}
/**
 * The first sign-in with Ever ID after a platform link appeared: offers once to take the app's own set into the
 * Ever account, and stores the merge when the person says yes. A store that cannot be read ends it without a
 * write and without using up the one offer.
 */
export declare function connectLater(options: ConnectLaterOptions): Promise<{
    outcome: ConnectOutcome;
    prefs?: LauncherPrefs;
}>;
