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
var demand_exports = {};
__export(demand_exports, {
  EVER_DEMAND: () => EVER_DEMAND
});
module.exports = __toCommonJS(demand_exports);
var import_freeze = require("../../freeze.js");
const EVER_DEMAND = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "demand",
  "shortName": "Demand",
  "name": "Ever Demand",
  "line": "Commerce and marketplaces",
  "site": "https://everdemand.co",
  "siteEnv": {
    "stage": "https://website-stage.everdemand.co",
    "dev": "https://website-dev.everdemand.co"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "magenta-1",
    "from": "#D700F1",
    "to": "#A700BC"
  },
  "tile": {
    "bg": "#1F1F21",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
