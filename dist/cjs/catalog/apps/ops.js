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
var ops_exports = {};
__export(ops_exports, {
  EVER_OPS: () => EVER_OPS
});
module.exports = __toCommonJS(ops_exports);
var import_freeze = require("../../freeze.js");
const EVER_OPS = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "ops",
  "shortName": "Ops",
  "name": "Ever Ops",
  "line": "Run AI agents and teams",
  "site": "https://ops.ever.co",
  "siteEnv": {
    "stage": "https://ops-stage.ever.co",
    "dev": "https://ops-dev.ever.co"
  },
  "app": {
    "prod": "https://ops-app.ever.co",
    "stage": "https://ops-app-stage.ever.co",
    "dev": "https://ops-app-dev.ever.co"
  },
  "status": "soon",
  "group": "main",
  "figure": {
    "slot": "violet-4",
    "from": "#6A00C8",
    "to": "#460088",
    "onDark": {
      "from": "#C0A5FF",
      "to": "#A97CFF"
    }
  },
  "tile": {
    "bg": "#100223",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
