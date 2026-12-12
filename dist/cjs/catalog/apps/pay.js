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
var pay_exports = {};
__export(pay_exports, {
  EVER_PAY: () => EVER_PAY
});
module.exports = __toCommonJS(pay_exports);
var import_freeze = require("../../freeze.js");
const EVER_PAY = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "pay",
  "shortName": "Pay",
  "name": "Ever Pay",
  "line": "Payments that stream by the second",
  "site": "https://pay.ever.co",
  "siteEnv": {
    "stage": "https://pay-stage.ever.co",
    "dev": "https://pay-dev.ever.co"
  },
  "app": {
    "prod": "https://pay-app.ever.co",
    "stage": "https://pay-app-stage.ever.co",
    "dev": "https://pay-app-dev.ever.co"
  },
  "status": "soon",
  "group": "main",
  "figure": {
    "slot": "magenta-3",
    "from": "#890094",
    "to": "#4D0054",
    "onDark": {
      "from": "#F89EFF",
      "to": "#EF2BFF"
    }
  },
  "tile": {
    "bg": "#00261E",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
