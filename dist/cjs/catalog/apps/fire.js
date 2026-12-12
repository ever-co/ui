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
var fire_exports = {};
__export(fire_exports, {
  EVER_FIRE: () => EVER_FIRE
});
module.exports = __toCommonJS(fire_exports);
var import_freeze = require("../../freeze.js");
const EVER_FIRE = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "fire",
  "shortName": "Fire",
  "name": "Ever Fire",
  "line": "Local AI, tuned to your machine",
  "site": "https://fire.ever.co",
  "siteEnv": {
    "stage": "https://fire-stage.ever.co",
    "dev": "https://fire-dev.ever.co"
  },
  "status": "soon",
  "group": "main",
  "figure": {
    "slot": "rose-4",
    "from": "#63002B",
    "to": "#360014",
    "onDark": {
      "from": "#FFB1C3",
      "to": "#FF5F92"
    }
  },
  "tile": {
    "bg": "#00182B",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
