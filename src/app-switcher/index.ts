/**
 * `@ever-co/ui/app-switcher`: the switcher's framework-free core. Link resolution, the open state, the keyboard
 * model, the popup's placement, the first-visit sequence and the preferences store. No Ever hostname lives in
 * here: the apps come from the host (`@ever-co/ui/catalog` on Ever's own sites, a deployment's config elsewhere).
 */
export {
	browserIntroStorage,
	createIntroGate,
	createIntroMachine,
	INTRO_DRIFT_PX,
	INTRO_POINTER_START,
	INTRO_RIPPLE_SIZE,
	INTRO_SCROLL_CANCEL_PX,
	INTRO_STORAGE_KEY,
	INTRO_TIMING,
	type IntroCancelReason,
	type IntroEffects,
	type IntroGate,
	type IntroMachine,
	type IntroPhase,
	type IntroStorage,
	type IntroVariant,
	pageIntroGate,
	pickIntroVariant
} from './intro.js';
export { type IntroHandle, type IntroHost, startIntro } from './intro-dom.js';
export { countColumns, type GridKey, isGridKey, isTypeaheadKey, moveInGrid, typeaheadIndex } from './keyboard.js';
export {
	type AddItem,
	DEFAULT_SETTINGS_PATH,
	type LinkOverrides,
	normalizeLinks,
	PLATFORM_ADD_APP_PATH,
	PLATFORM_START_PATH,
	parseAppLinks,
	type ResolveAddItemOptions,
	type ResolveEntriesOptions,
	resolveAddItem,
	resolveEntries,
	SETTINGS_ADD_ANCHOR,
	type SwitcherApp,
	type SwitcherContext,
	type SwitcherEntry,
	type SwitcherEnvironment
} from './links.js';
export {
	createOpenController,
	HOVER_CLOSE_DELAY_MS,
	HOVER_OPEN_DELAY_MS,
	type OpenController,
	type OpenReason,
	type OpenState
} from './open-controller.js';
export { PANEL_GAP, PANEL_MARGIN_X, PANEL_PADDING, type PanelPlacement, placePanel, type RectLike } from './position.js';
export {
	ANONYMOUS_USER,
	createBrowserPrefsStore,
	EMPTY_PREFS,
	type LauncherPrefs,
	type LauncherPrefsStore,
	PrefsConflictError,
	prefsKey,
	sanitizePrefs
} from './prefs.js';
export { SWITCHER_STRINGS_EN, type SwitcherStrings } from './strings.js';
export { systemTimers, type TimerApi } from './timers.js';
