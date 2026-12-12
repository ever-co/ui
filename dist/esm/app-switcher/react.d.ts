import { type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react';
import type { MarkColorInput } from '../mark/index.js';
import { type LinkOverrides, type SwitcherApp, type SwitcherContext, type SwitcherEntry, type SwitcherEnvironment } from './links.js';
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
    /** In an app, an entry the deployment gives no link: listed as "Soon" (default) or left out. */
    unlinked?: 'soon' | 'hide';
    /** Ids this host never lists. */
    exclude?: ReadonlyArray<string>;
    /** The first-visit sequence. Default: on for `site`, and always off for `app`. */
    intro?: boolean;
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
export declare function EverAppSwitcher({ apps, current, context, environment, links, lines, strings: stringOverrides, platformUrl, organizationHandle, settingsHref, addHref, unlinked, exclude, intro, theme, markSize, mark, className, panelClassName, panelStyle, onNavigate }: EverAppSwitcherProps): import("react").JSX.Element;
export type { SwitcherApp, SwitcherContext, SwitcherEntry, SwitcherEnvironment } from './links.js';
export type { SwitcherStrings } from './strings.js';
