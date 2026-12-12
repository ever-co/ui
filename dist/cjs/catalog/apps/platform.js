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
var platform_exports = {};
__export(platform_exports, {
  EVER_PLATFORM: () => EVER_PLATFORM
});
module.exports = __toCommonJS(platform_exports);
var import_freeze = require("../../freeze.js");
const EVER_PLATFORM = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "platform",
  "shortName": "Platform",
  "name": "Ever Platform",
  "line": "One account for every Ever app",
  "site": "https://ever.co",
  "siteEnv": {
    "stage": "https://website-stage.ever.co",
    "dev": "https://website-dev.ever.co"
  },
  "app": {
    "prod": "https://app.ever.co",
    "stage": "https://app-stage.ever.co",
    "dev": "https://app-dev.ever.co"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "platform",
    "from": "#FF1CF7",
    "to": "#00F0FF"
  },
  "tile": {
    "bg": "#000000",
    "border": "rgba(255,255,255,0.18)",
    "figure": "gradient"
  }
});
