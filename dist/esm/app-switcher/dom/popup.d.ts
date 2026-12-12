import { type MarkColorInput } from '../../mark/index.js';
import { type LinkOverrides, type SwitcherApp, type SwitcherContext, type SwitcherEnvironment, type YourApp } from '../links.js';
import { type OpenState } from '../open-controller.js';
import type { LauncherPrefs } from '../prefs.js';
import { type SwitcherStrings } from '../strings.js';
import type { NavigateDetail } from './rail.js';
export interface SwitcherOptions {
    /** The apps to list, in order: `EVER_APPS` on Ever's sites and apps, a deployment's own list elsewhere. */
    apps: ReadonlyArray<SwitcherApp>;
    /** The id of the site or app the person is in. */
    current?: string | undefined;
    /** `site` (default): a public website. `app`: inside an app. */
    context?: SwitcherContext | undefined;
    environment?: SwitcherEnvironment | undefined;
    links?: LinkOverrides;
    lines?: Readonly<Record<string, string | undefined>> | undefined;
    strings?: Partial<SwitcherStrings> | undefined;
    platformUrl?: string | null | undefined;
    organizationHandle?: string | null | undefined;
    settingsHref?: string | null | undefined;
    addHref?: string | undefined;
    /** On a site: where "Browse All Apps" leads (default: `/apps` on Ever's website). `false` leaves it out. */
    browseHref?: string | false | null | undefined;
    unlinked?: 'soon' | 'hide' | undefined;
    exclude?: ReadonlyArray<string> | undefined;
    /** In an app: the person's own apps, and what they hid, pinned and moved. */
    yourApps?: ReadonlyArray<YourApp> | null | undefined;
    prefs?: Pick<LauncherPrefs, 'hidden' | 'pinned' | 'order'> | null | undefined;
    /** The first-visit sequence. Default: on for `site`, and always off for `app`. */
    intro?: boolean | undefined;
    /** The area whose mouse movement ends it: an element or a selector. Default: the header the figure is in. */
    cancelZone?: Element | string | null | undefined;
    /** A selector for layers that may cover the list's place (a consent box): while one is there, it waits. */
    introDeferWhile?: string | null | undefined;
    theme?: 'light' | 'dark' | undefined;
    /** The header figure's size in pixels. Default 32. */
    markSize?: number | undefined;
    /** The header figure's colours, when the current app is not an Ever product. */
    mark?: MarkColorInput | undefined;
    /** A class on the figure button, and one on the popup. */
    className?: string | undefined;
    panelClassName?: string | undefined;
    /** Inline style for the popup: the place for `--ever-sw-*` properties when they are not on `:root`. */
    panelStyle?: string | undefined;
    /** Called before a link is followed. `event.preventDefault()` takes the navigation over. */
    onNavigate?: ((detail: NavigateDetail, event: MouseEvent) => void) | undefined;
    onOpenChange?: ((state: OpenState) => void) | undefined;
    idPrefix?: string | undefined;
}
/**
 * The figure button as a string, for a server that draws the first paint. Put it inside the host element;
 * `mountSwitcher` takes it over as it is.
 */
export declare function triggerHtml(options: SwitcherOptions): string;
export interface SwitcherHandle {
    update(options: SwitcherOptions): void;
    /** Opens and pins the list, as a press on the figure does; `close` is Escape. */
    open(): void;
    close(): void;
    destroy(): void;
}
/**
 * The Ever app switcher without a framework: the turning figure inside `host`, and the list it opens at the end
 * of <body>. The same behaviour as the React component: hover with a mouse, a press pins, Escape and a press
 * outside close, arrows move in the list, and on a public site the first-visit sequence runs once per visitor.
 *
 * Needs `@ever-co/ui/styles.css`.
 */
export declare function mountSwitcher(host: HTMLElement, initial: SwitcherOptions): SwitcherHandle;
