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
var element_exports = {};
__export(element_exports, {
  EVER_APPS_SETTINGS_TAG: () => import_settings.EVER_APPS_SETTINGS_TAG,
  EVER_APP_RAIL_TAG: () => import_rail2.EVER_APP_RAIL_TAG,
  EVER_APP_SWITCHER_TAG: () => import_switcher2.EVER_APP_SWITCHER_TAG,
  EVER_APP_TILE_TAG: () => import_tile.EVER_APP_TILE_TAG,
  EVER_MARK_TAG: () => import_mark2.EVER_MARK_TAG,
  defineEverAppRail: () => import_rail2.defineEverAppRail,
  defineEverAppSwitcher: () => import_switcher2.defineEverAppSwitcher,
  defineEverAppTile: () => import_tile.defineEverAppTile,
  defineEverAppsSettings: () => import_settings.defineEverAppsSettings,
  defineEverElements: () => defineEverElements,
  defineEverMark: () => import_mark2.defineEverMark
});
module.exports = __toCommonJS(element_exports);
var import_mark = require("./element/mark.js");
var import_rail = require("./element/rail.js");
var import_switcher = require("./element/switcher.js");
var import_mark2 = require("./element/mark.js");
var import_rail2 = require("./element/rail.js");
var import_settings = require("./element/settings.js");
var import_switcher2 = require("./element/switcher.js");
var import_tile = require("./element/tile.js");
function defineEverElements() {
  const isMarkDefined = (0, import_mark.defineEverMark)();
  const isSwitcherDefined = (0, import_switcher.defineEverAppSwitcher)();
  return (0, import_rail.defineEverAppRail)() && isMarkDefined && isSwitcherDefined;
}
