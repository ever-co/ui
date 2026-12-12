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
var traduora_exports = {};
__export(traduora_exports, {
  EVER_TRADUORA: () => EVER_TRADUORA
});
module.exports = __toCommonJS(traduora_exports);
var import_freeze = require("../../freeze.js");
const EVER_TRADUORA = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "traduora",
  "shortName": "Traduora",
  "name": "Ever Traduora",
  "line": "Translation management for teams",
  "site": "https://traduora.co",
  "siteEnv": {
    "stage": "https://website-stage.traduora.co",
    "dev": "https://website-dev.traduora.co"
  },
  "app": {
    "stage": "https://app-stage.traduora.co",
    "dev": "https://app-dev.traduora.co"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "violet-2",
    "from": "#9F67FF",
    "to": "#8400F5"
  },
  "tile": {
    "bg": "#091E0B",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
