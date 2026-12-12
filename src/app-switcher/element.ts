/**
 * `@ever-co/ui/app-switcher/element`: the switcher as custom elements, for hosts without React (Angular, SolidJS,
 * plain pages).
 *
 *   <ever-mark app="gauzy" size="32"></ever-mark>               the figure
 *   <ever-app-tile app="gauzy" size="48"></ever-app-tile>       a product's tile, as lists draw it
 *   <ever-app-switcher current="gauzy" context="app">           the figure that opens the list
 *   <ever-app-rail current="gauzy">                             the vertical bar
 *   <ever-apps-settings current="gauzy">                        the Apps settings page's blocks
 *
 * Call `defineEverElements()` once in the browser (and `defineEverAppsSettings()` on the Apps settings page,
 * `defineEverAppTile()` where tiles are shown outside the list). Text settings are attributes
 * (`platform-url="…"`) and properties (`element.platformUrl = …`); lists and objects (`apps`, `yourApps`, `prefs`, `links`, `strings`)
 * are properties. The elements draw into their own light DOM, so the package's stylesheets and the `--ever-sw-*`
 * properties style them as they style the React components.
 *
 * Events (all bubble):
 *   ever-navigate      a link is about to be followed; detail { kind, href, id?, entry? }. Cancel it to navigate
 *                      yourself (a client-side router).
 *   ever-open-change   the list opened or closed; detail { open, reason }.
 *   ever-prefs-change  the preferences the element shows changed (it was given a `session`); detail { prefs,
 *                      status, mode }.
 */
import type { NavigateDetail } from './dom/rail.js';
import { defineEverMark, type EverMarkElement } from './element/mark.js';
import { defineEverAppRail, type EverAppRailElement } from './element/rail.js';
import type { EverAppsSettingsElement } from './element/settings.js';
import { defineEverAppSwitcher, type EverAppSwitcherElement } from './element/switcher.js';
import type { EverAppTileElement } from './element/tile.js';
import type { OpenState } from './open-controller.js';
import type { PrefsSnapshot } from './prefs-session.js';

/**
 * Registers what an app's shell uses: `<ever-mark>`, `<ever-app-switcher>` and `<ever-app-rail>`. Safe to
 * import and to call anywhere: on a server (no `customElements`) it does nothing and answers false, and a second
 * call changes nothing.
 *
 * Two more, so that no page loads what it does not show:
 * - a public site needs the figure and the switcher only: call `defineEverMark()` and
 *   `defineEverAppSwitcher()` instead, and the rail's code stays out of the page;
 * - the Apps settings page calls `defineEverAppsSettings()` itself (from its own lazily loaded route), so the
 *   settings blocks stay out of every other page.
 */
export function defineEverElements(): boolean {
	const isMarkDefined = defineEverMark();
	const isSwitcherDefined = defineEverAppSwitcher();
	return defineEverAppRail() && isMarkDefined && isSwitcherDefined;
}

export interface EverElementEventMap {
	'ever-navigate': CustomEvent<NavigateDetail>;
	'ever-open-change': CustomEvent<OpenState>;
	'ever-prefs-change': CustomEvent<PrefsSnapshot>;
}

declare global {
	interface HTMLElementTagNameMap {
		'ever-mark': EverMarkElement;
		'ever-app-tile': EverAppTileElement;
		'ever-app-switcher': EverAppSwitcherElement;
		'ever-app-rail': EverAppRailElement;
		'ever-apps-settings': EverAppsSettingsElement;
	}
	interface HTMLElementEventMap extends EverElementEventMap {}
}

export type { SwitcherOptions } from './dom/popup.js';
export type { NavigateDetail, RailOptions } from './dom/rail.js';
export type { SettingsChange, SettingsOptions, SettingsPart } from './dom/settings.js';
export { defineEverMark, EVER_MARK_TAG, type EverMarkElement } from './element/mark.js';
export { defineEverAppRail, EVER_APP_RAIL_TAG, type EverAppRailElement } from './element/rail.js';
export { defineEverAppsSettings, EVER_APPS_SETTINGS_TAG, type EverAppsSettingsElement } from './element/settings.js';
export { defineEverAppSwitcher, EVER_APP_SWITCHER_TAG, type EverAppSwitcherElement } from './element/switcher.js';
export { defineEverAppTile, EVER_APP_TILE_TAG, type EverAppTileElement } from './element/tile.js';
export type { SwitcherApp, SwitcherEntry, YourApp } from './links.js';
export type { OpenState } from './open-controller.js';
export type { LauncherPrefs } from './prefs.js';
export type { PrefsSession, PrefsSnapshot } from './prefs-session.js';
