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
var tile_exports = {};
__export(tile_exports, {
  EVER_APP_TILE_TAG: () => EVER_APP_TILE_TAG,
  defineEverAppTile: () => defineEverAppTile
});
module.exports = __toCommonJS(tile_exports);
var import_mark = require("../../mark/index.js");
var import_tokens = require("../../tokens/index.js");
var import_base = require("./base.js");
const EVER_APP_TILE_TAG = "ever-app-tile";
const TILE = [
  (0, import_base.attribute)("app"),
  (0, import_base.property)("tile"),
  (0, import_base.attribute)("size", import_base.number),
  (0, import_base.attribute)("weight", import_base.number),
  (0, import_base.attribute)("label")
];
function mountTileElement(host, read) {
  let drawn = "";
  const draw = () => {
    const { app, tile, size, weight, label } = read();
    const asked = JSON.stringify(read());
    if (asked === drawn) {
      return;
    }
    drawn = asked;
    host.innerHTML = (0, import_mark.tileSvg)({
      tile: tile && typeof tile === "object" ? tile : (0, import_tokens.tileOfApp)(typeof app === "string" ? app : void 0),
      ...typeof size === "number" ? { size } : {},
      ...typeof weight === "number" ? { weight } : {},
      ...label ? { title: String(label) } : {}
    });
  };
  draw();
  return {
    update: draw,
    destroy() {
      host.innerHTML = "";
      drawn = "";
    }
  };
}
function defineEverAppTile() {
  return (0, import_base.defineOnce)(EVER_APP_TILE_TAG, TILE, mountTileElement);
}
