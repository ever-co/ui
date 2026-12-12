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
var gauzy_exports = {};
__export(gauzy_exports, {
  EVER_GAUZY: () => EVER_GAUZY
});
module.exports = __toCommonJS(gauzy_exports);
var import_freeze = require("../../freeze.js");
const EVER_GAUZY = /* @__PURE__ */ (0, import_freeze.deepFreeze)({
  "id": "gauzy",
  "shortName": "Gauzy",
  "name": "Ever Gauzy",
  "line": "ERP, CRM and HR in one app",
  "site": "https://gauzy.co",
  "siteEnv": {
    "stage": "https://website-stage.gauzy.co",
    "dev": "https://website-dev.gauzy.co"
  },
  "app": {
    "prod": "https://app.gauzy.co",
    "stage": "https://stage.gauzy.co",
    "dev": "https://demo.gauzy.co"
  },
  "status": "live",
  "group": "main",
  "figure": {
    "slot": "blue-1",
    "from": "#005DCA",
    "to": "#00367D",
    "onDark": {
      "from": "#6FADFF",
      "to": "#278AFF"
    }
  },
  "tile": {
    "bg": "#001F41",
    "border": "rgba(255,255,255,0.18)",
    "figure": "white"
  }
});
