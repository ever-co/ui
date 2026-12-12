import type { SwitcherContext, SwitcherEntry } from './links.js';
import type { LauncherPrefs } from './prefs.js';
import { SWITCHER_STRINGS_EN, type SwitcherStrings } from './strings.js';

/**
 * One grid of the popup. Without a title the grid needs no heading. `more` is the second list of Ever products:
 * it is drawn under a divider, with no heading, and `label` is its accessible name.
 */
export interface SwitcherSection {
	id: 'all' | 'pinned' | 'ever' | 'more' | 'yours';
	title?: string;
	label?: string;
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

/** Which list an entry belongs to: Ever's main list, Ever's second list (under the divider), or the person's own. */
export function listOf(entry: SwitcherEntry): 'ever' | 'more' | 'yours' {
	return entry.group === 'yours' ? 'yours' : entry.more ? 'more' : 'ever';
}

/**
 * The popup's grids (PLAN §2.4). A site has the main list and, under a divider, the second one. An app has
 * Pinned, Ever apps (the main list, then the second one under its divider) and Your apps. An empty grid is not
 * drawn, and headings are only there when more than one of Pinned, Ever apps and Your apps is.
 */
export function resolveSections(options: ResolveSectionsOptions): SwitcherSection[] {
	const strings = { ...SWITCHER_STRINGS_EN, ...options.strings };
	const isSite = (options.context ?? 'site') === 'site';
	const arranged = isSite
		? { pinned: [], rest: [...options.entries] }
		: splitPinned(arrangeEntries(options.entries, options.prefs), options.prefs);
	const of = (list: ReturnType<typeof listOf>) => arranged.rest.filter((entry) => listOf(entry) === list);
	const titled: SwitcherSection[] = [
		{ id: 'pinned', title: strings.pinned, entries: arranged.pinned },
		{ id: 'ever', title: strings.everApps, entries: of('ever') },
		{ id: 'yours', title: strings.yourApps, entries: of('yours') }
	].filter((section) => section.entries.length > 0) as SwitcherSection[];
	const hasHeadings = titled.length > 1;
	const sections = titled.map((section) =>
		hasHeadings ? section : { id: isSite ? ('all' as const) : section.id, entries: section.entries }
	);
	const more = of('more');
	if (more.length > 0) {
		// After the main list; before the person's own apps.
		const at = sections.findIndex((section) => section.id === 'yours');
		sections.splice(at < 0 ? sections.length : at, 0, { id: 'more', label: strings.moreApps, entries: more });
	}
	return sections;
}

/** The rail's zones (PLAN §2.5): on top the app the person is in and what they pinned; under it, the rest. */
export interface RailZones {
	top: SwitcherEntry[];
	rest: SwitcherEntry[];
}

export function resolveRailZones(entries: ReadonlyArray<SwitcherEntry>, prefs?: PrefsLike): RailZones {
	const { pinned, rest } = splitPinned(arrangeEntries(entries, prefs), prefs);
	const current = rest.find((entry) => entry.isCurrent);
	const others = rest.filter((entry) => entry !== current);
	// Ever's main list, then its second list, then the person's own: the rail draws a divider where one ends.
	const of = (list: ReturnType<typeof listOf>) => others.filter((entry) => listOf(entry) === list);
	return {
		top: current ? [current, ...pinned] : pinned,
		rest: [...of('ever'), ...of('more'), ...of('yours')]
	};
}
