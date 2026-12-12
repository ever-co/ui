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
var hust_exports = {};
__export(hust_exports, {
  EVER_HUST: () => EVER_HUST
});
module.exports = __toCommonJS(hust_exports);
var import_freeze = require("../../freeze.js");
const EVER_HUST = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "hust",
  "shortName": "Hust",
  "name": "Ever Hust",
  "line": "Job search, from first look to offer",
  "site": "https://hust.so",
  "siteEnv": {
    "stage": "https://stage.hust.so",
    "dev": "https://dev.hust.so"
  },
  "app": {
    "prod": "https://app.hust.so",
    "stage": "https://appstage.hust.so",
    "dev": "https://appdev.hust.so"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "violet-6",
    "from": "#2A0055",
    "to": "#08001B",
    "onDark": {
      "from": "#EDE7FF",
      "to": "#D4C2FF"
    }
  },
  "tile": {
    "bg": "#160317",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
