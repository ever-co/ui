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
var rec_exports = {};
__export(rec_exports, {
  EVER_REC: () => EVER_REC
});
module.exports = __toCommonJS(rec_exports);
var import_freeze = require("../../freeze.js");
const EVER_REC = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "rec",
  "shortName": "Rec",
  "name": "Ever Rec",
  "line": "Screen capture and recording",
  "site": "https://rec.so",
  "siteEnv": {
    "stage": "https://website-stage.rec.so",
    "dev": "https://website-dev.rec.so"
  },
  "app": {
    "prod": "https://app.rec.so"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "rose-2",
    "from": "#FF007D",
    "to": "#AE0053"
  },
  "tile": {
    "bg": "#00232D",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
