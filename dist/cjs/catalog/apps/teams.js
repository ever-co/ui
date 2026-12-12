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
var teams_exports = {};
__export(teams_exports, {
  EVER_TEAMS: () => EVER_TEAMS
});
module.exports = __toCommonJS(teams_exports);
var import_freeze = require("../../freeze.js");
const EVER_TEAMS = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "teams",
  "shortName": "Teams",
  "name": "Ever Teams",
  "line": "Work and project management",
  "site": "https://ever.team",
  "siteEnv": {
    "stage": "https://website-stage.ever.team",
    "dev": "https://website-dev.ever.team"
  },
  "app": {
    "prod": "https://app.ever.team",
    "stage": "https://stage.ever.team",
    "dev": "https://demo.ever.team"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "violet-1",
    "from": "#AF86FF",
    "to": "#994FFF"
  },
  "tile": {
    "bg": "#001C1C",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
