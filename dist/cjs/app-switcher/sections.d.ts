import type { SwitcherContext, SwitcherEntry } from './links.js';
import type { LauncherPrefs } from './prefs.js';
import { type SwitcherStrings } from './strings.js';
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
export declare function arrangeEntries(entries: ReadonlyArray<SwitcherEntry>, prefs: PrefsLike): SwitcherEntry[];
/** The pinned entries in the order they were pinned, and the others. */
export declare function splitPinned(arranged: ReadonlyArray<SwitcherEntry>, prefs: PrefsLike): {
    pinned: SwitcherEntry[];
    rest: SwitcherEntry[];
};
export interface ResolveSectionsOptions {
    /** The Ever entries (`resolveEntries`) followed by the person's own (`resolveYourApps`). */
    entries: ReadonlyArray<SwitcherEntry>;
    context?: SwitcherContext;
    prefs?: PrefsLike;
    strings?: Partial<SwitcherStrings>;
}
/** Which list an entry belongs to: Ever's main list, Ever's second list (under the divider), or the person's own. */
export declare function listOf(entry: SwitcherEntry): 'ever' | 'more' | 'yours';
/**
 * The popup's grids (PLAN §2.4). A site has the main list and, under a divider, the second one. An app has
 * Pinned, Ever apps (the main list, then the second one under its divider) and Your apps. An empty grid is not
 * drawn, and headings are only there when more than one of Pinned, Ever apps and Your apps is.
 */
export declare function resolveSections(options: ResolveSectionsOptions): SwitcherSection[];
/** The rail's zones (PLAN §2.5): on top the app the person is in and what they pinned; under it, the rest. */
export interface RailZones {
    top: SwitcherEntry[];
    rest: SwitcherEntry[];
}
export declare function resolveRailZones(entries: ReadonlyArray<SwitcherEntry>, prefs?: PrefsLike): RailZones;
export {};
