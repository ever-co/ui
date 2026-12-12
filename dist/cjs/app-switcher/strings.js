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
var strings_exports = {};
__export(strings_exports, {
  SWITCHER_STRINGS_EN: () => SWITCHER_STRINGS_EN
});
module.exports = __toCommonJS(strings_exports);
const SWITCHER_STRINGS_EN = {
  title: "Ever Platforms & Apps",
  listLabel: "Ever platforms and apps",
  triggerLabel: "Switch to another Ever platform or app",
  soon: "Soon",
  beta: "Beta",
  current: "current",
  createApp: "Create your App",
  browseAll: "Browse All Apps",
  add: "Add",
  addInPlatform: "Add your own apps in Ever Platform",
  addHere: "Add an app",
  settings: "Apps settings",
  pinned: "Pinned",
  everApps: "Ever apps",
  yourApps: "Your apps",
  moreApps: "More from Ever"
};
