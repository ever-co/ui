import { type CSSProperties } from 'react';
import type { NavigateDetail } from './dom/rail.js';
import { type SettingsChange, type SettingsOptions } from './dom/settings.js';
import { type LauncherPrefs } from './prefs.js';
import type { PrefsSession, PrefsSnapshot, PrefsStatus } from './prefs-session.js';
/**
 * A person's switcher preferences from a session (`createPrefsSession`), kept current: the set, whether it has
 * been read, and where writes go. Reads the set once when nobody has yet. Change it with `session.update(…)`.
 *
 * The host creates the session (once per signed-in person) and disposes of it; several components can share it.
 */
export declare function useLauncherPrefs(session: PrefsSession | null | undefined): PrefsSnapshot;
export interface EverAppsSettingsProps extends Omit<SettingsOptions, 'idPrefix' | 'onChange' | 'onReset' | 'onNavigate' | 'prefs' | 'status'> {
    /** The person's preferences session: the blocks show its set and store every change through it. */
    session?: PrefsSession | null;
    /** Without a session: the set to show, and what to do with a changed one. */
    prefs?: LauncherPrefs | null;
    status?: PrefsStatus;
    onPrefsChange?: (next: LauncherPrefs, what: SettingsChange | {
        kind: 'reset';
    }) => void;
    /** Called before "Add an app" or "Open app" is followed. `event.preventDefault()` takes the navigation over. */
    onNavigate?: (detail: NavigateDetail, event: MouseEvent) => void;
    className?: string;
    /** The place for the `--ever-sw-*` properties. */
    style?: CSSProperties;
}
/**
 * The Apps settings page's blocks (PLAN §2.8): "Your switcher" (show, pin, reorder by drag, buttons and arrow
 * keys, details), "Where it shows", "Add an app" and "Reset to default". Put them under the page's own title.
 *
 * Give it a `session` and it stores every change itself; or pass `prefs` and `onPrefsChange` and store them
 * your way. Needs `@ever-co/ui/app-switcher/settings.css` and `@ever-co/ui/mark/mark.css` (both are in
 * `@ever-co/ui/app.css`).
 */
export declare function EverAppsSettings({ session, prefs, status, onPrefsChange, onNavigate, className, style, ...options }: EverAppsSettingsProps): import("react").JSX.Element;
/** One block on its own, for a page that lays them out itself. Each takes the props of `EverAppsSettings`. */
export declare const EverAppsList: (props: Omit<EverAppsSettingsProps, 'parts'>) => import("react").JSX.Element;
export declare const EverPlacementPicker: (props: Omit<EverAppsSettingsProps, 'parts'>) => import("react").JSX.Element;
export declare const EverAddApp: (props: Omit<EverAppsSettingsProps, 'parts'>) => import("react").JSX.Element;
export declare const EverAppsReset: (props: Omit<EverAppsSettingsProps, 'parts'>) => import("react").JSX.Element;
export type { NavigateDetail } from './dom/rail.js';
export type { SettingsChange, SettingsOptions, SettingsPart } from './dom/settings.js';
export type { SwitcherApp, SwitcherEntry, SwitcherEnvironment, YourApp } from './links.js';
export type { LauncherPlacement, LauncherPrefs } from './prefs.js';
export type { PrefsSession, PrefsSnapshot, PrefsStatus } from './prefs-session.js';
export type { SettingsStrings } from './settings-strings.js';
