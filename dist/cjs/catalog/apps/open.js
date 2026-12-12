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
var open_exports = {};
__export(open_exports, {
  EVER_OPEN: () => EVER_OPEN
});
module.exports = __toCommonJS(open_exports);
var import_freeze = require("../../freeze.js");
const EVER_OPEN = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "open",
  "shortName": "Open",
  "name": "Ever Open",
  "line": "Ever's numbers, live and in the open",
  "site": "https://open.ever.co",
  "siteEnv": {
    "stage": "https://open-stage.ever.co",
    "dev": "https://open-dev.ever.co"
  },
  "status": "live",
  "group": "more",
  "figure": {
    "slot": "violet-5",
    "from": "#4F0094",
    "to": "#1F0041",
    "onDark": {
      "from": "#E0D4FF",
      "to": "#C8AFFF"
    }
  },
  "tile": {
    "bg": "#040A20",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
