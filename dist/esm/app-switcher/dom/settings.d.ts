import { type LinkOverrides, type SwitcherApp, type SwitcherEnvironment, type YourApp } from '../links.js';
import { type LauncherPlacement, type LauncherPrefs } from '../prefs.js';
import type { PrefsChange, PrefsStatus } from '../prefs-session.js';
import { type SettingsStrings } from '../settings-strings.js';
import { type SwitcherStrings } from '../strings.js';
import type { NavigateDetail } from './rail.js';
/** The blocks of the Apps settings page (PLAN §2.8), in the order they are drawn. */
export type SettingsPart = 'list' | 'placement' | 'add' | 'reset';
export declare const SETTINGS_PARTS: ReadonlyArray<SettingsPart>;
/** What the person did, told with every change. */
export interface SettingsChange {
    kind: 'show' | 'pin' | 'move' | 'placement' | 'reset';
    id?: string;
}
export interface SettingsOptions {
    /** The apps to list, in order: `EVER_APPS` in Ever's apps, a deployment's own list elsewhere. */
    apps: ReadonlyArray<SwitcherApp>;
    /** The id of the app the person is in. It cannot be hidden. */
    current?: string | undefined;
    environment?: SwitcherEnvironment | undefined;
    links?: LinkOverrides;
    lines?: Readonly<Record<string, string | undefined>> | undefined;
    /** The switcher's own strings (chips, section names) and the settings page's. */
    strings?: Partial<SwitcherStrings> | undefined;
    settingsStrings?: Partial<SettingsStrings> | undefined;
    platformUrl?: string | null | undefined;
    organizationHandle?: string | null | undefined;
    /** Where "Add an app" leads. Default: Ever Platform's add page when `platformUrl` is set. */
    addHref?: string | undefined;
    unlinked?: 'soon' | 'hide' | undefined;
    exclude?: ReadonlyArray<string> | undefined;
    yourApps?: ReadonlyArray<YourApp> | null | undefined;
    /** The person's set, as the store gave it. */
    prefs?: LauncherPrefs | null | undefined;
    /** `offline` shows a note that changes stay in this browser for now. */
    status?: PrefsStatus | undefined;
    /** The places this app can show the switcher in. With fewer than two, "Where it shows" is not drawn. */
    placements?: ReadonlyArray<LauncherPlacement> | undefined;
    /** The place it has until the person chooses. Default: the first of `placements`. */
    defaultPlacement?: LauncherPlacement | undefined;
    /** The docs page on how apps are created. Without it the link is not drawn. */
    docsHref?: string | null | undefined;
    /** Translated `about` texts by app id. English from the catalog where one is missing. */
    about?: Readonly<Record<string, string | undefined>> | undefined;
    /** Which blocks to draw. Default: all four. */
    parts?: ReadonlyArray<SettingsPart> | undefined;
    /** The level of the blocks' headings. Default 2 (the page's own title is level 1). */
    headingLevel?: number | undefined;
    theme?: 'light' | 'dark' | undefined;
    /** The person changed something: store it (`session.update(change)`), then pass the new `prefs`. */
    onChange?: ((change: PrefsChange, what: SettingsChange) => void) | undefined;
    /** The person asked for the default and confirmed (`session.reset()`). */
    onReset?: (() => void) | undefined;
    /** Called before "Add an app" or "Open app" is followed. Without an add address it is the only thing that happens. */
    onNavigate?: ((detail: NavigateDetail, event: MouseEvent) => void) | undefined;
    idPrefix?: string | undefined;
}
/** The blocks as a string, for a server that draws the first paint. `mountSettings` takes it over as it is. */
export declare function settingsHtml(options: SettingsOptions): string;
export interface SettingsHandle {
    update(options: SettingsOptions): void;
    destroy(): void;
}
/**
 * The Apps settings blocks without a framework: "Your switcher" (show, pin, reorder by drag, by buttons and by
 * the arrow keys, details), "Where it shows", "Add an app" and "Reset to default". It draws what `prefs` says
 * and reports every change through `onChange`; the host stores it and passes the new `prefs` back with `update`.
 *
 * Needs `@ever-co/ui/app-switcher/settings.css` (or `@ever-co/ui/app.css`).
 */
export declare function mountSettings(host: HTMLElement, initial: SettingsOptions): SettingsHandle;
