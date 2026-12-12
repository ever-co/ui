"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var app_switcher_exports = {};
__export(app_switcher_exports, {
  ANONYMOUS_USER: () => import_prefs.ANONYMOUS_USER,
  DEFAULT_SETTINGS_PATH: () => import_links.DEFAULT_SETTINGS_PATH,
  EMPTY_PREFS: () => import_prefs.EMPTY_PREFS,
  HOVER_CLOSE_DELAY_MS: () => import_open_controller.HOVER_CLOSE_DELAY_MS,
  HOVER_OPEN_DELAY_MS: () => import_open_controller.HOVER_OPEN_DELAY_MS,
  INTRO_DRIFT_PX: () => import_intro.INTRO_DRIFT_PX,
  INTRO_POINTER_START: () => import_intro.INTRO_POINTER_START,
  INTRO_RIPPLE_SIZE: () => import_intro.INTRO_RIPPLE_SIZE,
  INTRO_SCROLL_CANCEL_PX: () => import_intro.INTRO_SCROLL_CANCEL_PX,
  INTRO_STORAGE_KEY: () => import_intro.INTRO_STORAGE_KEY,
  INTRO_TIMING: () => import_intro.INTRO_TIMING,
  PANEL_GAP: () => import_position.PANEL_GAP,
  PANEL_MARGIN_X: () => import_position.PANEL_MARGIN_X,
  PANEL_PADDING: () => import_position.PANEL_PADDING,
  PLATFORM_ADD_APP_PATH: () => import_links.PLATFORM_ADD_APP_PATH,
  PLATFORM_START_PATH: () => import_links.PLATFORM_START_PATH,
  PrefsConflictError: () => import_prefs.PrefsConflictError,
  SETTINGS_ADD_ANCHOR: () => import_links.SETTINGS_ADD_ANCHOR,
  SWITCHER_STRINGS_EN: () => import_strings.SWITCHER_STRINGS_EN,
  browserIntroStorage: () => import_intro.browserIntroStorage,
  countColumns: () => import_keyboard.countColumns,
  createBrowserPrefsStore: () => import_prefs.createBrowserPrefsStore,
  createIntroGate: () => import_intro.createIntroGate,
  createIntroMachine: () => import_intro.createIntroMachine,
  createOpenController: () => import_open_controller.createOpenController,
  isGridKey: () => import_keyboard.isGridKey,
  isTypeaheadKey: () => import_keyboard.isTypeaheadKey,
  moveInGrid: () => import_keyboard.moveInGrid,
  normalizeLinks: () => import_links.normalizeLinks,
  pageIntroGate: () => import_intro.pageIntroGate,
  parseAppLinks: () => import_links.parseAppLinks,
  pickIntroVariant: () => import_intro.pickIntroVariant,
  placePanel: () => import_position.placePanel,
  prefsKey: () => import_prefs.prefsKey,
  resolveAddItem: () => import_links.resolveAddItem,
  resolveEntries: () => import_links.resolveEntries,
  sanitizePrefs: () => import_prefs.sanitizePrefs,
  startIntro: () => import_intro_dom.startIntro,
  systemTimers: () => import_timers.systemTimers,
  typeaheadIndex: () => import_keyboard.typeaheadIndex
});
module.exports = __toCommonJS(app_switcher_exports);
var import_intro = require("./intro.js");
var import_intro_dom = require("./intro-dom.js");
var import_keyboard = require("./keyboard.js");
var import_links = require("./links.js");
var import_open_controller = require("./open-controller.js");
var import_position = require("./position.js");
var import_prefs = require("./prefs.js");
var import_strings = require("./strings.js");
var import_timers = require("./timers.js");
