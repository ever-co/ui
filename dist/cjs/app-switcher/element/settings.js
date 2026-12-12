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
var settings_exports = {};
__export(settings_exports, {
  EVER_APPS_SETTINGS_TAG: () => EVER_APPS_SETTINGS_TAG,
  defineEverAppsSettings: () => defineEverAppsSettings
});
module.exports = __toCommonJS(settings_exports);
var import_settings = require("../dom/settings.js");
var import_prefs = require("../prefs.js");
var import_base = require("./base.js");
const EVER_APPS_SETTINGS_TAG = "ever-apps-settings";
const SETTINGS = [
  ...import_base.SHARED,
  (0, import_base.property)("settingsStrings"),
  (0, import_base.attribute)("status"),
  (0, import_base.attribute)("placements", import_base.list),
  (0, import_base.attribute)("defaultPlacement"),
  (0, import_base.attribute)("docsHref"),
  (0, import_base.property)("about"),
  (0, import_base.attribute)("parts", import_base.list),
  (0, import_base.attribute)("headingLevel", import_base.number)
];
function mountSettingsElement(host, read, emit) {
  const options = () => {
    const session = read().session ?? null;
    const base = (0, import_base.blockOptions)(read, emit);
    const shown = () => base.prefs ?? import_prefs.EMPTY_PREFS;
    return {
      ...base,
      ...session ? { status: session.snapshot().status } : {},
      // With a session the change is stored through it, and the session's own change is the event. Without one
      // the event carries the changed set: the host stores it and sets `prefs`.
      onChange: (change, what) => {
        if (session) {
          session.update(change).catch(() => {
          });
        } else {
          emit("ever-prefs-change", { prefs: change(shown()), what });
        }
      },
      onReset: () => {
        if (session) {
          session.reset().catch(() => {
          });
        } else {
          emit("ever-prefs-change", { prefs: { ...import_prefs.EMPTY_PREFS, version: shown().version }, what: { kind: "reset" } });
        }
      }
    };
  };
  const handle = (0, import_settings.mountSettings)(host, options());
  return { update: () => handle.update(options()), destroy: () => handle.destroy() };
}
function defineEverAppsSettings() {
  return (0, import_base.defineOnce)(EVER_APPS_SETTINGS_TAG, SETTINGS, mountSettingsElement);
}
