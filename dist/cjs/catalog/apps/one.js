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
var one_exports = {};
__export(one_exports, {
  EVER_ONE: () => EVER_ONE
});
module.exports = __toCommonJS(one_exports);
var import_freeze = require("../../freeze.js");
const EVER_ONE = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "one",
  "shortName": "One",
  "name": "Ever One",
  "line": "The open platform under Ever apps",
  "site": "https://one.ever.co",
  "siteEnv": {
    "stage": "https://one-stage.ever.co",
    "dev": "https://one-dev.ever.co"
  },
  "app": {
    "prod": "https://one-app.ever.co",
    "stage": "https://one-app-stage.ever.co",
    "dev": "https://one-app-dev.ever.co"
  },
  "status": "soon",
  "group": "main",
  "figure": {
    "slot": "rose-3",
    "from": "#C1005B",
    "to": "#730034",
    "onDark": {
      "from": "#FF8CAA",
      "to": "#FF4186"
    }
  },
  "tile": {
    "bg": "#110F17",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
