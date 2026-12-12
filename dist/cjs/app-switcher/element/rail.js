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
var rail_exports = {};
__export(rail_exports, {
  EVER_APP_RAIL_TAG: () => EVER_APP_RAIL_TAG,
  defineEverAppRail: () => defineEverAppRail
});
module.exports = __toCommonJS(rail_exports);
var import_rail = require("../dom/rail.js");
var import_base = require("./base.js");
const EVER_APP_RAIL_TAG = "ever-app-rail";
function mountRailElement(host, read, emit) {
  const options = () => (0, import_base.blockOptions)(read, emit);
  const handle = (0, import_rail.mountRail)(host, options());
  return { update: () => handle.update(options()), destroy: () => handle.destroy() };
}
function defineEverAppRail() {
  return (0, import_base.defineOnce)(EVER_APP_RAIL_TAG, import_base.SHARED, mountRailElement);
}
