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
var pinler_exports = {};
__export(pinler_exports, {
  EVER_PINLER: () => EVER_PINLER
});
module.exports = __toCommonJS(pinler_exports);
var import_freeze = require("../../freeze.js");
const EVER_PINLER = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "pinler",
  "shortName": "Pinler",
  "name": "Ever Pinler",
  "line": "Search and AI visibility research",
  "site": "https://pinler.com",
  "app": {
    "prod": "https://app.pinler.com",
    "stage": "https://app-stage.pinler.com",
    "dev": "https://app-dev.pinler.com"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "magenta-2",
    "from": "#B300C2",
    "to": "#7B0086",
    "onDark": {
      "from": "#F26CFF",
      "to": "#E000F2"
    }
  },
  "tile": {
    "bg": "#011114",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
