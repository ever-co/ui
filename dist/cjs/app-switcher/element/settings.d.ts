import { type SettingsOptions } from '../dom/settings.js';
import { type SharedSettings } from './base.js';
export declare const EVER_APPS_SETTINGS_TAG = "ever-apps-settings";
/** Registers `<ever-apps-settings>`: the Apps settings page's blocks. Does nothing on a server. */
export declare function defineEverAppsSettings(): boolean;
/** `<ever-apps-settings>` as TypeScript sees it. */
export interface EverAppsSettingsElement extends HTMLElement, Omit<SharedSettings, 'prefs'>, Pick<SettingsOptions, 'prefs' | 'settingsStrings' | 'status' | 'placements' | 'defaultPlacement' | 'docsHref' | 'about' | 'parts' | 'headingLevel'> {
}
