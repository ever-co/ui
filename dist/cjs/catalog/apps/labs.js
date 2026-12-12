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
var labs_exports = {};
__export(labs_exports, {
  EVER_LABS: () => EVER_LABS
});
module.exports = __toCommonJS(labs_exports);
var import_freeze = require("../../freeze.js");
const EVER_LABS = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "labs",
  "shortName": "Labs",
  "name": "Ever Labs",
  "line": "Where new Ever products are built",
  "site": "https://labs.ever.co",
  "siteEnv": {
    "stage": "https://labs-stage.ever.co",
    "dev": "https://labs-dev.ever.co"
  },
  "status": "live",
  "group": "more",
  "figure": {
    "slot": "rose-5",
    "from": "#300011",
    "to": "#070000",
    "onDark": {
      "from": "#FFCFD9",
      "to": "#FFA0B8"
    }
  },
  "tile": {
    "bg": "#210A30",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
