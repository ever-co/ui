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
var si_exports = {};
__export(si_exports, {
  EVER_SI: () => EVER_SI
});
module.exports = __toCommonJS(si_exports);
var import_freeze = require("../../freeze.js");
const EVER_SI = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "si",
  "shortName": "SI",
  "name": "Ever SI",
  "line": "Shared intelligence for every company",
  "site": "https://ever.si",
  "status": "soon",
  "group": "main",
  "figure": {
    "slot": "magenta-4",
    "from": "#640062",
    "to": "#240024",
    "onDark": {
      "from": "#FFC8FA",
      "to": "#FF75F9"
    }
  },
  "tile": {
    "bg": "#000B2F",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
