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
var tokens_exports = {};
__export(tokens_exports, {
  APP_FIGURES: () => import_palette_generated2.APP_FIGURES,
  APP_TILES: () => import_palette_generated2.APP_TILES,
  DEFAULT_TILE: () => import_palette_generated2.DEFAULT_TILE,
  FIGURE_SLOTS: () => import_palette_generated2.FIGURE_SLOTS,
  PLATFORM_FIGURE: () => import_palette_generated2.PLATFORM_FIGURE,
  PLATFORM_TILE: () => import_palette_generated2.PLATFORM_TILE,
  TILE_BORDER: () => import_palette_generated2.TILE_BORDER,
  TILE_TINTS: () => import_palette_generated2.TILE_TINTS,
  contrast: () => import_color.contrast,
  deltaE2000: () => import_color.deltaE2000,
  figureOfApp: () => figureOfApp,
  figureOfSlot: () => figureOfSlot,
  hexToOklch: () => import_color.hexToOklch,
  luminance: () => import_color.luminance,
  mixHex: () => import_color.mixHex,
  oklchToHex: () => import_color.oklchToHex,
  tileOfApp: () => tileOfApp
});
module.exports = __toCommonJS(tokens_exports);
var import_palette_generated = require("./palette.generated.js");
var import_color = require("./color.js");
var import_palette_generated2 = require("./palette.generated.js");
function tileOfApp(appId) {
  const tile = appId ? import_palette_generated.APP_TILES[appId] : void 0;
  return tile ?? import_palette_generated.DEFAULT_TILE;
}
function figureOfApp(appId) {
  const figure = appId ? import_palette_generated.APP_FIGURES[appId] : void 0;
  return figure ?? import_palette_generated.PLATFORM_FIGURE;
}
function figureOfSlot(slot) {
  if (slot === import_palette_generated.PLATFORM_FIGURE.slot) {
    return import_palette_generated.PLATFORM_FIGURE;
  }
  const found = import_palette_generated.FIGURE_SLOTS[slot];
  if (!found) {
    return void 0;
  }
  return { slot, from: found.from, to: found.to, ...found.onDark ? { onDark: found.onDark } : {} };
}
