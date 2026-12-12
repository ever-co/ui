import { type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react';
import type { MarkColorInput } from '../mark/index.js';
import { type LinkOverrides, type SwitcherApp, type SwitcherContext, type SwitcherEntry, type SwitcherEnvironment, type YourApp } from './links.js';
import type { LauncherPrefs } from './prefs.js';
import { type SwitcherStrings } from './strings.js';
export interface EverAppSwitcherProps {
    /** The apps to list, in order: `EVER_APPS` from `@ever-co/ui/catalog` on Ever's sites, a host's own list elsewhere. */
    apps: ReadonlyArray<SwitcherApp>;
    /** The id of the site or app the person is in: it gets the check and the header figure takes its colours. */
    current?: string;
    /** `site` (default): a public website. `app`: inside an app (the gear shows, the first-visit sequence never runs). */
    context?: SwitcherContext;
    /** Picks each website's host for the environment. Default `prod`. */
    environment?: SwitcherEnvironment;
    /** Links from the host: `id=url` pairs in one string, or a map. They win over the catalog's. */
    links?: LinkOverrides;
    /** Translated lines by app id. */
    lines?: Readonly<Record<string, string | undefined>>;
    /** Translated interface strings. */
    strings?: Partial<SwitcherStrings>;
    /** In an app: the Ever Platform this deployment is connected to. Absent = self-hosted, on its own. */
    platformUrl?: string | null;
    /** Inside Ever Platform with an organization open. */
    organizationHandle?: string | null;
    /** In an app: the Apps settings page. The gear leads there. */
    settingsHref?: string | null;
    /** Replaces where the add item leads. */
    addHref?: string;
    /**
     * On a site: where "Browse All Apps" leads. Default: `/apps` on Ever's website for the environment. A path on
     * this host (`/apps`) or an http(s) address replaces it; `false` leaves the link out.
     */
    browseHref?: string | false | null;
    /** In an app, an entry the deployment gives no link: listed as "Soon" (default) or left out. */
    unlinked?: 'soon' | 'hide';
    /** Ids this host never lists. */
    exclude?: ReadonlyArray<string>;
    /** In an app: the person's own apps, listed under "Your apps". */
    yourApps?: ReadonlyArray<YourApp>;
    /** In an app: what the person hid, pinned and moved (`createPrefsSession`, or the host's own state). */
    prefs?: Pick<LauncherPrefs, 'hidden' | 'pinned' | 'order'> | null;
    /** The first-visit sequence. Default: on for `site`, and always off for `app`. */
    intro?: boolean;
    /**
     * The area whose mouse movement ends the first-visit sequence: an element or a selector. Default: the header
     * the figure is in (`<header>` or `role="banner"`, else the closest `<nav>`).
     */
    cancelZone?: Element | string | null;
    /**
     * A selector for layers that may cover the place where the list opens (a consent box). While one is on screen
     * there, the first-visit sequence waits. Dialogs and anything marked `data-ever-sw-defer` count without it.
     */
    introDeferWhile?: string | null;
    /** Pins the light or dark look instead of following a `.dark` / `[data-theme="dark"]` ancestor. */
    theme?: 'light' | 'dark';
    /** The header figure's size in pixels. Default 32. */
    markSize?: number;
    /** The header figure's colours, when the current app is not an Ever product. */
    mark?: MarkColorInput;
    /** A class on the figure button. */
    className?: string;
    /** A class and a style on the popup: the place for the `--ever-sw-*` properties when they are not on `:root`. */
    panelClassName?: string;
    panelStyle?: CSSProperties;
    /** Called before a cell's link is followed. Call `event.preventDefault()` to take over (a desktop shell opening the system browser). */
    onNavigate?: (entry: SwitcherEntry, event: ReactMouseEvent<HTMLAnchorElement>) => void;
}
/**
 * The Ever app switcher: the turning figure in front of a site's or an app's name, and the list it opens. Every
 * Ever platform and app in two columns, the one the person is in checked, an add item under them, and inside
 * apps a gear. A pick replaces the page in the same tab.
 *
 * Opens on hover with a mouse (120 ms in, 200 ms out), pins on click or tap, closes on Escape or a click
 * outside. On a visitor's first page load of a public site it shows itself once: a drawn pointer presses the
 * figure, the list opens for a moment and closes. Safe to render on the server: nothing touches `window` until
 * the browser runs its effects, and the list itself is only rendered once it opens.
 *
 * Needs `@ever-co/ui/styles.css`.
 */
export declare function EverAppSwitcher({ apps, current, context, environment, links, lines, strings: stringOverrides, platformUrl, organizationHandle, settingsHref, addHref, browseHref, unlinked, exclude, yourApps, prefs, intro, cancelZone, introDeferWhile, theme, markSize, mark, className, panelClassName, panelStyle, onNavigate }: EverAppSwitcherProps): import("react").JSX.Element;
export type { SwitcherApp, SwitcherContext, SwitcherEntry, SwitcherEnvironment, YourApp } from './links.js';
export type { LauncherPrefs } from './prefs.js';
export type { SwitcherStrings } from './strings.js';
