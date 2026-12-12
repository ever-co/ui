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
var dom_exports = {};
__export(dom_exports, {
  ICON: () => import_html.ICON,
  RAIL_MARK_SIZE: () => import_rail.RAIL_MARK_SIZE,
  SETTINGS_ICON: () => import_html.SETTINGS_ICON,
  SETTINGS_PARTS: () => import_settings.SETTINGS_PARTS,
  TOOLTIP_DELAY_MS: () => import_tooltip.TOOLTIP_DELAY_MS,
  attachTooltips: () => import_tooltip.attachTooltips,
  esc: () => import_html.esc,
  firstLetter: () => import_html.firstLetter,
  mountRail: () => import_rail.mountRail,
  mountSettings: () => import_settings.mountSettings,
  mountSwitcher: () => import_popup.mountSwitcher,
  placeTooltip: () => import_tooltip.placeTooltip,
  railHtml: () => import_rail.railHtml,
  settingsHtml: () => import_settings.settingsHtml,
  tileContent: () => import_html.tileContent,
  tileHtml: () => import_html.tileHtml,
  triggerHtml: () => import_popup.triggerHtml
});
module.exports = __toCommonJS(dom_exports);
var import_html = require("./html.js");
var import_popup = require("./popup.js");
var import_rail = require("./rail.js");
var import_settings = require("./settings.js");
var import_tooltip = require("./tooltip.js");
