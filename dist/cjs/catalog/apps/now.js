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
var now_exports = {};
__export(now_exports, {
  EVER_NOW: () => EVER_NOW
});
module.exports = __toCommonJS(now_exports);
var import_freeze = require("../../freeze.js");
const EVER_NOW = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "now",
  "shortName": "Now",
  "name": "Ever Now",
  "line": "The open market for time",
  "site": "https://now.ever.co",
  "siteEnv": {
    "stage": "https://now-stage.ever.co",
    "dev": "https://now-dev.ever.co"
  },
  "app": {
    "prod": "https://now.ever.co",
    "stage": "https://now-stage.ever.co",
    "dev": "https://now-dev.ever.co"
  },
  "status": "soon",
  "group": "more",
  "figure": {
    "slot": "pink-4",
    "from": "#8F005D",
    "to": "#4D0030",
    "onDark": {
      "from": "#FFC0DD",
      "to": "#FF7EC1"
    }
  },
  "tile": {
    "bg": "#15212A",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
