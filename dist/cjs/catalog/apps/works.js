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
var works_exports = {};
__export(works_exports, {
  EVER_WORKS: () => EVER_WORKS
});
module.exports = __toCommonJS(works_exports);
var import_freeze = require("../../freeze.js");
const EVER_WORKS = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "works",
  "shortName": "Works",
  "name": "Ever Works",
  "line": "AI agents that run your business",
  "site": "https://ever.works",
  "siteEnv": {
    "stage": "https://website-stage.ever.works",
    "dev": "https://website-dev.ever.works"
  },
  "app": {
    "prod": "https://app.ever.works",
    "stage": "https://app-stage.ever.works",
    "dev": "https://app-dev.ever.works"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "pink-1",
    "from": "#FF4CC7",
    "to": "#D900A5"
  },
  "tile": {
    "bg": "#2A152B",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
