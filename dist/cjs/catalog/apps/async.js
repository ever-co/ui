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
var async_exports = {};
__export(async_exports, {
  EVER_ASYNC: () => EVER_ASYNC
});
module.exports = __toCommonJS(async_exports);
var import_freeze = require("../../freeze.js");
const EVER_ASYNC = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "async",
  "shortName": "Async",
  "name": "Ever Async",
  "line": "Shared context for async work",
  "site": "https://async.ever.co",
  "siteEnv": {
    "stage": "https://async-stage.ever.co",
    "dev": "https://async-dev.ever.co"
  },
  "app": {
    "prod": "https://app-async.ever.co",
    "stage": "https://app-async-stage.ever.co",
    "dev": "https://app-async-dev.ever.co"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "pink-3",
    "from": "#B60083",
    "to": "#83005E",
    "onDark": {
      "from": "#FFA2D7",
      "to": "#FF1DBB"
    }
  },
  "tile": {
    "bg": "#1C1841",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
