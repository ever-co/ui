import {
	EMPTY_PREFS,
	hasPrefs,
	type KeyValueStorage,
	type LauncherPrefs,
	type LauncherPrefsStore,
	PrefsConflictError,
	tolerantStorage
} from './prefs.js';

export type PrefsField = 'hidden' | 'pinned' | 'order' | 'placement';

const FIELDS: ReadonlyArray<PrefsField> = ['hidden', 'pinned', 'order', 'placement'];

export interface PrefsMerge {
	/** The set to store in the account. Its version is the account's: the base of that write. */
	prefs: LauncherPrefs;
	/** The fields taken from the app's own set. Empty: the account's set stays as it is. */
	taken: PrefsField[];
}

function isSet(prefs: LauncherPrefs | null, field: PrefsField): boolean {
	if (!prefs) {
		return false;
	}
	return field === 'placement' ? prefs.placement !== undefined : prefs[field].length > 0;
}

/**
 * A self-hosted install gets connected to Ever Platform later (PLAN §2.8): the set a person made in the app is
 * merged into their Ever account. The account wins, field by field, wherever it already says something; the
 * app's own set fills in what the account leaves open. An account with no set takes the app's set whole.
 */
export function mergeOnConnect(own: LauncherPrefs | null, account: LauncherPrefs | null): PrefsMerge {
	const base: LauncherPrefs = account
		? { ...account, hidden: [...account.hidden], pinned: [...account.pinned], order: [...account.order] }
		: { ...EMPTY_PREFS, hidden: [], pinned: [], order: [] };
	const taken: PrefsField[] = [];
	if (own) {
		for (const field of FIELDS) {
			if (isSet(account, field) || !isSet(own, field)) {
				continue;
			}
			if (field === 'placement') {
				base.placement = own.placement;
			} else {
				base[field] = [...own[field]];
			}
			taken.push(field);
		}
	}
	return { prefs: base, taken };
}

/** `ever-launcher-connect:<userId>`: remembers that the person was asked, so they are asked once. */
export function connectOfferKey(userId: string): string {
	return `ever-launcher-connect:${userId}`;
}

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
export async function connectLater(options: ConnectLaterOptions): Promise<{ outcome: ConnectOutcome; prefs?: LauncherPrefs }> {
	const memory = tolerantStorage(options.memory);
	const key = connectOfferKey(options.userId);
	if (memory.getItem(key) !== null) {
		return { outcome: 'asked-before' };
	}
	let own: LauncherPrefs | null;
	let account: LauncherPrefs | null;
	try {
		[own, account] = await Promise.all([options.standalone.read(options.userId), options.account.read(options.userId)]);
	} catch {
		return { outcome: 'unreachable' };
	}
	let merge = mergeOnConnect(own, account);
	if (!hasPrefs(own) || merge.taken.length === 0) {
		memory.setItem(key, 'nothing');
		return { outcome: 'nothing-to-merge' };
	}
	const isWanted = await options.confirm(merge);
	if (!isWanted) {
		memory.setItem(key, 'declined');
		return { outcome: 'declined' };
	}
	for (let attempt = 0; attempt < 2; attempt += 1) {
		try {
			const stored = await options.account.write(options.userId, merge.prefs, merge.prefs.version);
			memory.setItem(key, 'merged');
			return { outcome: 'merged', prefs: stored };
		} catch (error) {
			if (!(error instanceof PrefsConflictError) || attempt > 0) {
				return { outcome: 'unreachable' };
			}
			// The account changed while the person was reading the question: merge again on what it holds now.
			try {
				merge = mergeOnConnect(own, error.stored ?? (await options.account.read(options.userId)));
			} catch {
				return { outcome: 'unreachable' };
			}
			if (merge.taken.length === 0) {
				memory.setItem(key, 'nothing');
				return { outcome: 'nothing-to-merge' };
			}
		}
	}
	return { outcome: 'unreachable' };
}
