import { type LinkOverrides, type SwitcherApp, type SwitcherEntry, type SwitcherEnvironment, type YourApp } from '../links.js';
import type { LauncherPrefs } from '../prefs.js';
import { type SwitcherStrings } from '../strings.js';
/** The figure on a rail tile (PLAN §2.5: 40 px tiles, 24 px figure) and the line weight that suits that size. */
/** A rail tile, the line weight of the figure on it, and a person's own picture on its tile. */
export declare const RAIL_TILE_SIZE = 40;
export declare const RAIL_MARK_SIZE = 24;
/** What a pick in the rail, the popup or the settings blocks leads to. */
export interface NavigateDetail {
    /** `app`: an entry. `add`: the add item. `settings`: the gear. `browse`: "Browse All Apps" (sites). */
    kind: 'app' | 'add' | 'settings' | 'browse';
    href: string;
    /** The entry's id, for `app`. */
    id?: string;
    entry?: SwitcherEntry;
}
export interface RailOptions {
    /** The apps to list, in order. On Ever's own apps `EVER_APPS`; elsewhere the deployment's list. */
    apps: ReadonlyArray<SwitcherApp>;
    /** The id of the app the person is in: it sits on top with the active ring, and is not a link. */
    current?: string | undefined;
    environment?: SwitcherEnvironment | undefined;
    links?: LinkOverrides;
    lines?: Readonly<Record<string, string | undefined>> | undefined;
    strings?: Partial<SwitcherStrings> | undefined;
    /** The Ever Platform this deployment is connected to. Absent: self-hosted, on its own. */
    platformUrl?: string | null | undefined;
    organizationHandle?: string | null | undefined;
    /** The Apps settings page: the gear leads there. Without it the rail has no gear. */
    settingsHref?: string | null | undefined;
    /** Replaces where the add tile leads. */
    addHref?: string | undefined;
    unlinked?: 'soon' | 'hide' | undefined;
    exclude?: ReadonlyArray<string> | undefined;
    /** The person's own apps, after Ever's. */
    yourApps?: ReadonlyArray<YourApp> | null | undefined;
    /** What the person hid, pinned and moved. */
    prefs?: Pick<LauncherPrefs, 'hidden' | 'pinned' | 'order'> | null | undefined;
    theme?: 'light' | 'dark' | undefined;
    /** Called before a link is followed. `event.preventDefault()` takes the navigation over. */
    onNavigate?: ((detail: NavigateDetail, event: MouseEvent) => void) | undefined;
    /** A prefix for the ids inside, when the same markup is drawn on a server and in the browser. */
    idPrefix?: string | undefined;
}
/** The rail's markup as a string: what `mountRail` draws, for a server that renders the first paint. */
export declare function railHtml(options: RailOptions): string;
export interface RailHandle {
    /** Draws the rail again when something it shows changed. */
    update(options: RailOptions): void;
    destroy(): void;
}
/**
 * The vertical bar (PLAN §2.5) inside `host`: a 56 px column of tiles in three zones. On top the app the person
 * is in and what they pinned; in the middle the rest, which scrolls (wheel, touch, arrow keys) and fades at an
 * edge that has more behind it; at the bottom, always in view, the add tile and the gear. Every tile has a
 * tooltip with the full name and the line. The tiles are one tab stop: Up, Down, Home, End and letters move in it.
 *
 * Needs `@ever-co/ui/app-switcher/rail.css`. The host element decides the height (give it the full height of the
 * app's shell).
 */
export declare function mountRail(host: HTMLElement, initial: RailOptions): RailHandle;
