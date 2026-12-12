import type { SwitcherContext, SwitcherEntry } from './links.js';
import type { LauncherPrefs } from './prefs.js';
import { SWITCHER_STRINGS_EN, type SwitcherStrings } from './strings.js';

/** One grid of the popup. Without a title the grid stands alone and needs no heading. */
export interface SwitcherSection {
	id: 'all' | 'pinned' | 'ever' | 'yours';
	title?: string;
	entries: SwitcherEntry[];
}

type PrefsLike = Pick<LauncherPrefs, 'hidden' | 'pinned' | 'order'> | null | undefined;

/**
 * The entries a person sees, in their order: what they hid is left out (never the app they are in), what they
 * moved comes first in the order they gave, the rest keeps the catalog's order.
 */
export function arrangeEntries(entries: ReadonlyArray<SwitcherEntry>, prefs: PrefsLike): SwitcherEntry[] {
	const hidden = new Set(prefs?.hidden ?? []);
	const visible = entries.filter((entry) => entry.isCurrent || !hidden.has(entry.id));
	const rank = new Map((prefs?.order ?? []).map((id, index) => [id, index] as const));
	if (rank.size === 0) {
		return visible;
	}
	const position = new Map(visible.map((entry, index) => [entry.id, index] as const));
	const rankOf = (entry: SwitcherEntry) => rank.get(entry.id) ?? rank.size + (position.get(entry.id) ?? 0);
	return [...visible].sort((a, b) => rankOf(a) - rankOf(b));
}

/** The pinned entries in the order they were pinned, and the others. */
export function splitPinned(arranged: ReadonlyArray<SwitcherEntry>, prefs: PrefsLike): { pinned: SwitcherEntry[]; rest: SwitcherEntry[] } {
	const byId = new Map(arranged.map((entry) => [entry.id, entry] as const));
	const pinned: SwitcherEntry[] = [];
	for (const id of prefs?.pinned ?? []) {
		const entry = byId.get(id);
		if (entry && !pinned.includes(entry)) {
			pinned.push(entry);
		}
	}
	const pinnedIds = new Set(pinned.map((entry) => entry.id));
	return { pinned, rest: arranged.filter((entry) => !pinnedIds.has(entry.id)) };
}

export interface ResolveSectionsOptions {
	/** The Ever entries (`resolveEntries`) followed by the person's own (`resolveYourApps`). */
	entries: ReadonlyArray<SwitcherEntry>;
	context?: SwitcherContext;
	prefs?: PrefsLike;
	strings?: Partial<SwitcherStrings>;
}

/**
 * The popup's grids (PLAN §2.4). A site has one grid. An app has up to three: Pinned, Ever apps, Your apps;
 * an empty one is not drawn, and a grid that is the only one carries no heading.
 */
export function resolveSections(options: ResolveSectionsOptions): SwitcherSection[] {
	if ((options.context ?? 'site') === 'site') {
		return [{ id: 'all', entries: [...options.entries] }];
	}
	const strings = { ...SWITCHER_STRINGS_EN, ...options.strings };
	const { pinned, rest } = splitPinned(arrangeEntries(options.entries, options.prefs), options.prefs);
	const sections: SwitcherSection[] = [
		{ id: 'pinned', title: strings.pinned, entries: pinned },
		{ id: 'ever', title: strings.everApps, entries: rest.filter((entry) => entry.group === 'ever') },
		{ id: 'yours', title: strings.yourApps, entries: rest.filter((entry) => entry.group === 'yours') }
	];
	const filled = sections.filter((section) => section.entries.length > 0);
	const only = filled.length === 1 ? filled[0] : undefined;
	if (only) {
		return [{ id: only.id, entries: only.entries }];
	}
	return filled;
}

/** The rail's zones (PLAN §2.5): on top the app the person is in and what they pinned; under it, the rest. */
export interface RailZones {
	top: SwitcherEntry[];
	rest: SwitcherEntry[];
}

export function resolveRailZones(entries: ReadonlyArray<SwitcherEntry>, prefs?: PrefsLike): RailZones {
	const { pinned, rest } = splitPinned(arrangeEntries(entries, prefs), prefs);
	const current = rest.find((entry) => entry.isCurrent);
	return {
		top: current ? [current, ...pinned] : pinned,
		rest: rest.filter((entry) => entry !== current)
	};
}
