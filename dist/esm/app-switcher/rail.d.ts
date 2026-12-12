import { type CSSProperties } from 'react';
import { type NavigateDetail, type RailOptions } from './dom/rail.js';
export interface EverAppRailProps extends Omit<RailOptions, 'idPrefix' | 'onNavigate'> {
    className?: string;
    /** The place for `--ever-rail-bg`, `--ever-rail-width` and the `--ever-sw-*` properties. */
    style?: CSSProperties;
    /** Called before a link is followed. `event.preventDefault()` takes the navigation over (a client-side router). */
    onNavigate?: (detail: NavigateDetail, event: MouseEvent) => void;
}
/**
 * The Ever app rail (PLAN §2.5): a 56 px column for an app's left edge. On top the app the person is in and what
 * they pinned; in the middle the rest, scrolling; at the bottom, always in view, the add tile and the gear. Each
 * tile has a tooltip with the full name and the line.
 *
 * The server renders the same markup the browser draws, so nothing shifts when the page wakes up. Give the rail
 * the height of the app's shell. Needs `@ever-co/ui/app-switcher/rail.css` and `@ever-co/ui/mark/mark.css`
 * (both are in `@ever-co/ui/app.css`).
 */
export declare function EverAppRail({ className, style, onNavigate, ...options }: EverAppRailProps): import("react").JSX.Element;
export type { NavigateDetail, RailOptions } from './dom/rail.js';
export type { SwitcherApp, SwitcherEntry, SwitcherEnvironment, YourApp } from './links.js';
export type { LauncherPrefs } from './prefs.js';
