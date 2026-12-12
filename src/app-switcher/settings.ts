import type { SwitcherEntry } from './links.js';
import { EMPTY_PREFS, type LauncherPlacement, type LauncherPrefs } from './prefs.js';

/** The most entries a person can pin: the rail's top zone and the popup's first grid stay short. */
export const PIN_LIMIT = 6;

/** One row of "Your switcher" on the Apps settings page (PLAN §2.8). */
export interface SettingsRow {
	entry: SwitcherEntry;
	isHidden: boolean;
	isPinned: boolean;
	/** False for the app the person is in: it cannot be hidden. */
	canHide: boolean;
	/** False for a row that is not pinned when it is hidden or the pin limit is reached. A pinned row can always be unpinned. */
	canPin: boolean;
	canMoveUp: boolean;
	canMoveDown: boolean;
	/** Its place among the rows of its group, from 1, and how many rows the group has. */
	position: number;
	groupSize: number;
}

/**
 * Every entry in the person's order, hidden ones included: Ever's first, then the person's own. An id the
 * person's order does not name keeps its place after the ones it does.
 */
function arrangeAll(entries: ReadonlyArray<SwitcherEntry>, prefs: LauncherPrefs | null | undefined): SwitcherEntry[] {
	const rank = new Map((prefs?.order ?? []).map((id, index) => [id, index] as const));
	const place = new Map(entries.map((entry, index) => [entry.id, index] as const));
	const rankOf = (entry: SwitcherEntry) => rank.get(entry.id) ?? rank.size + (place.get(entry.id) ?? 0);
	const groupOf = (entry: SwitcherEntry) => (entry.group === 'ever' ? 0 : 1);
	return [...entries].sort((a, b) => groupOf(a) - groupOf(b) || rankOf(a) - rankOf(b));
}

/** The rows to draw: every entry (resolved without preferences), with what the person set on it. */
export function settingsRows(entries: ReadonlyArray<SwitcherEntry>, prefs: LauncherPrefs | null | undefined): SettingsRow[] {
	const hidden = new Set(prefs?.hidden ?? []);
	const pinned = new Set(prefs?.pinned ?? []);
	const arranged = arrangeAll(entries, prefs);
	const known = new Set(arranged.map((entry) => entry.id));
	const pinnedCount = [...pinned].filter((id) => known.has(id)).length;
	const sizes = { ever: 0, yours: 0 };
	for (const entry of arranged) {
		sizes[entry.group] += 1;
	}
	const seen = { ever: 0, yours: 0 };
	return arranged.map((entry) => {
		seen[entry.group] += 1;
		const position = seen[entry.group];
		const groupSize = sizes[entry.group];
		const isHidden = !entry.isCurrent && hidden.has(entry.id);
		const isPinned = pinned.has(entry.id);
		return {
			entry,
			isHidden,
			isPinned,
			canHide: !entry.isCurrent,
			canPin: isPinned || (!isHidden && pinnedCount < PIN_LIMIT),
			canMoveUp: position > 1,
			canMoveDown: position < groupSize,
			position,
			groupSize
		};
	});
}

// An account's set is shared by every Ever app, and another app may list entries this one does not know. So an
// id this app does not know is never dropped from a list: it keeps its place at the end.
function unknownIds(ids: ReadonlyArray<string>, known: ReadonlySet<string>): string[] {
	return ids.filter((id) => !known.has(id));
}

/** Shows or hides an entry. The app the person is in cannot be hidden. */
export function setHidden(prefs: LauncherPrefs, id: string, isHidden: boolean, entries: ReadonlyArray<SwitcherEntry>): LauncherPrefs {
	const entry = entries.find((candidate) => candidate.id === id);
	if (!entry || (isHidden && entry.isCurrent) || prefs.hidden.includes(id) === isHidden) {
		return prefs;
	}
	return { ...prefs, hidden: isHidden ? [...prefs.hidden, id] : prefs.hidden.filter((item) => item !== id) };
}

/** Pins or unpins an entry. Pinned entries follow the order of the list; no more than `PIN_LIMIT` can be pinned. */
export function setPinned(prefs: LauncherPrefs, id: string, isPinned: boolean, entries: ReadonlyArray<SwitcherEntry>): LauncherPrefs {
	const arranged = arrangeAll(entries, prefs).map((entry) => entry.id);
	const known = new Set(arranged);
	if (!known.has(id) || prefs.pinned.includes(id) === isPinned) {
		return prefs;
	}
	const wanted = new Set(prefs.pinned.filter((item) => known.has(item)));
	if (isPinned) {
		if (wanted.size >= PIN_LIMIT) {
			return prefs;
		}
		wanted.add(id);
	} else {
		wanted.delete(id);
	}
	return { ...prefs, pinned: [...arranged.filter((item) => wanted.has(item)), ...unknownIds(prefs.pinned, known)] };
}

/** Moves an entry to a place among the rows of its own group (from 1). Out-of-range places are clamped. */
export function moveEntry(prefs: LauncherPrefs, id: string, toPosition: number, entries: ReadonlyArray<SwitcherEntry>): LauncherPrefs {
	const arranged = arrangeAll(entries, prefs);
	const moving = arranged.find((entry) => entry.id === id);
	if (!moving) {
		return prefs;
	}
	const group = arranged.filter((entry) => entry.group === moving.group);
	const from = group.indexOf(moving);
	const to = Math.min(Math.max(Math.round(toPosition), 1), group.length) - 1;
	if (from === to) {
		return prefs;
	}
	group.splice(from, 1);
	group.splice(to, 0, moving);
	const ever = moving.group === 'ever' ? group : arranged.filter((entry) => entry.group === 'ever');
	const yours = moving.group === 'yours' ? group : arranged.filter((entry) => entry.group === 'yours');
	const order = [...ever, ...yours].map((entry) => entry.id);
	const known = new Set(order);
	const pinnedNow = new Set(prefs.pinned);
	return {
		...prefs,
		order: [...order, ...unknownIds(prefs.order, known)],
		pinned: [...order.filter((item) => pinnedNow.has(item)), ...unknownIds(prefs.pinned, known)]
	};
}

/** Moves an entry up (`-1`) or down (`+1`) among the rows of its group. */
export function moveEntryBy(prefs: LauncherPrefs, id: string, delta: number, entries: ReadonlyArray<SwitcherEntry>): LauncherPrefs {
	const row = settingsRows(entries, prefs).find((candidate) => candidate.entry.id === id);
	return row ? moveEntry(prefs, id, row.position + delta, entries) : prefs;
}

/** Where the switcher sits. `undefined` clears the choice: the app's own default applies. */
export function setPlacement(prefs: LauncherPrefs, placement: LauncherPlacement | undefined): LauncherPrefs {
	if (prefs.placement === placement) {
		return prefs;
	}
	const next: LauncherPrefs = { ...prefs };
	if (placement) {
		next.placement = placement;
	} else {
		delete next.placement;
	}
	return next;
}

/** "Reset to default": nothing hidden, pinned or moved, and no placement. The version stays: it is the base of the write. */
export function resetPrefs(prefs: LauncherPrefs): LauncherPrefs {
	return { ...EMPTY_PREFS, hidden: [], pinned: [], order: [], version: prefs.version };
}
