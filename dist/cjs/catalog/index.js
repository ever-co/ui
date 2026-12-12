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
var catalog_exports = {};
__export(catalog_exports, {
  EVER_APPS: () => import_apps_generated2.EVER_APPS,
  EVER_APP_DRAFTS: () => import_apps_generated2.EVER_APP_DRAFTS,
  EVER_APP_GROUPS: () => import_apps_generated2.EVER_APP_GROUPS,
  LINE_MAX_LENGTH: () => LINE_MAX_LENGTH,
  aboutKey: () => aboutKey,
  englishLines: () => englishLines,
  everAppLinks: () => everAppLinks,
  getEverApp: () => getEverApp,
  lineKey: () => lineKey
});
module.exports = __toCommonJS(catalog_exports);
var import_apps_generated = require("./apps.generated.js");
var import_apps_generated2 = require("./apps.generated.js");
const LINE_MAX_LENGTH = 42;
function getEverApp(id) {
  return import_apps_generated.EVER_APPS.find((app) => app.id === id);
}
function lineKey(id) {
  return `apps.${id}.line`;
}
function aboutKey(id) {
  return `apps.${id}.about`;
}
function englishLines() {
  const lines = {};
  for (const app of import_apps_generated.EVER_APPS) {
    lines[lineKey(app.id)] = app.line;
  }
  return lines;
}
function everAppLinks(environment = "prod") {
  const links = {};
  for (const app of import_apps_generated.EVER_APPS) {
    const site = environment === "prod" ? app.site : app.siteEnv?.[environment] ?? app.site;
    const link = app.app?.[environment] ?? site;
    if (link) {
      links[app.id] = link;
    }
  }
  return links;
}
