/**
 * `@ever-co/ui/app-switcher/dom`: the switcher's parts drawn with plain DOM calls, for hosts without React. Each
 * `mount…` function draws into an element the host gives it and returns a handle with `update` and `destroy`.
 * The custom elements in `@ever-co/ui/app-switcher/element` and the React rail are thin wrappers around these.
 */
export { esc, firstLetter, ICON, SETTINGS_ICON, type TileContent, tileContent, tileHtml } from './html.js';
export { mountSwitcher, type SwitcherHandle, type SwitcherOptions, triggerHtml } from './popup.js';
export { mountRail, type NavigateDetail, RAIL_MARK_SIZE, type RailHandle, type RailOptions, railHtml } from './rail.js';
export {
	mountSettings,
	SETTINGS_PARTS,
	type SettingsChange,
	type SettingsHandle,
	type SettingsOptions,
	type SettingsPart,
	settingsHtml
} from './settings.js';
export {
	attachTooltips,
	placeTooltip,
	TOOLTIP_DELAY_MS,
	type TooltipPlacement,
	type TooltipsHandle,
	type TooltipsOptions
} from './tooltip.js';
