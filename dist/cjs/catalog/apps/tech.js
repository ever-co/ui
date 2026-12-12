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
var tech_exports = {};
__export(tech_exports, {
  EVER_TECH: () => EVER_TECH
});
module.exports = __toCommonJS(tech_exports);
var import_freeze = require("../../freeze.js");
const EVER_TECH = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "tech",
  "shortName": "Tech",
  "name": "Ever Tech",
  "line": "Engineers and agents for hire",
  "site": "https://ever.tech",
  "siteEnv": {
    "stage": "https://website-stage.ever.tech",
    "dev": "https://website-dev.ever.tech"
  },
  "app": {
    "prod": "https://app.ever.tech",
    "stage": "https://app-stage.ever.tech",
    "dev": "https://app-dev.ever.tech"
  },
  "status": "live",
  "group": "more",
  "figure": {
    "slot": "pink-2",
    "from": "#EB00AE",
    "to": "#AA007D"
  },
  "tile": {
    "bg": "#001308",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
