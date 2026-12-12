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
var links_exports = {};
__export(links_exports, {
  DEFAULT_SETTINGS_PATH: () => DEFAULT_SETTINGS_PATH,
  PLATFORM_ADD_APP_PATH: () => PLATFORM_ADD_APP_PATH,
  PLATFORM_START_PATH: () => PLATFORM_START_PATH,
  SETTINGS_ADD_ANCHOR: () => SETTINGS_ADD_ANCHOR,
  normalizeLinks: () => normalizeLinks,
  parseAppLinks: () => parseAppLinks,
  resolveAddItem: () => resolveAddItem,
  resolveEntries: () => resolveEntries
});
module.exports = __toCommonJS(links_exports);
var import_strings = require("./strings.js");
function httpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : void 0;
  } catch {
    return void 0;
  }
}
function parseAppLinks(raw) {
  const links = {};
  for (const entry of (raw ?? "").split(/[,;\n]/)) {
    const separator = entry.indexOf("=");
    if (separator <= 0) {
      continue;
    }
    const id = entry.slice(0, separator).trim().toLowerCase();
    const url = httpUrl(entry.slice(separator + 1).trim());
    if (url && /^[a-z][a-z0-9-]*$/.test(id)) {
      links[id] = url;
    }
  }
  return links;
}
function normalizeLinks(links) {
  if (!links) {
    return {};
  }
  if (typeof links === "string") {
    return parseAppLinks(links);
  }
  const clean = {};
  for (const [id, value] of Object.entries(links)) {
    const url = value ? httpUrl(value) : void 0;
    if (url) {
      clean[id] = url;
    }
  }
  return clean;
}
function siteLink(app, environment) {
  if (app.status === "soon") {
    return void 0;
  }
  const ownHost = environment === "prod" ? void 0 : app.siteEnv?.[environment];
  return ownHost ?? app.site;
}
function appLink(app, environment) {
  if (app.status === "soon") {
    return void 0;
  }
  return app.app?.[environment] ?? siteLink(app, environment);
}
function resolveEntries(options) {
  const context = options.context ?? "site";
  const environment = options.environment ?? "prod";
  const overrides = normalizeLinks(options.links);
  const strings = { ...import_strings.SWITCHER_STRINGS_EN, ...options.strings };
  const entries = [];
  for (const app of options.apps) {
    if (options.exclude?.includes(app.id)) {
      continue;
    }
    const isCurrent = app.id === options.current;
    const link = overrides[app.id] ?? (context === "site" ? siteLink(app, environment) : appLink(app, environment));
    const isHidden = context === "app" && options.unlinked === "hide" && !link && !isCurrent;
    if (isHidden) {
      continue;
    }
    const line = options.lines?.[app.id] ?? app.line;
    const entry = {
      id: app.id,
      shortName: app.shortName,
      name: app.name,
      line,
      figure: app.figure,
      isCurrent,
      ariaLabel: `${app.name}: ${line}`
    };
    if (isCurrent) {
      entry.ariaLabel += `, ${strings.current}`;
    } else if (link) {
      entry.href = link;
      if (app.status === "beta") {
        entry.chip = "beta";
        entry.ariaLabel += `, ${strings.beta}`;
      }
    } else {
      entry.chip = "soon";
      entry.ariaLabel += `, ${strings.soon}`;
    }
    entries.push(entry);
  }
  return entries;
}
const PLATFORM_ADD_APP_PATH = "/apps?add=app";
const PLATFORM_START_PATH = "/start";
const SETTINGS_ADD_ANCHOR = "#add-an-app";
const DEFAULT_SETTINGS_PATH = "/settings/apps";
function platformAddUrl(platformUrl, organizationHandle) {
  const base = httpUrl(platformUrl);
  if (!base) {
    return void 0;
  }
  const path = organizationHandle ? `/o/${encodeURIComponent(organizationHandle)}${PLATFORM_ADD_APP_PATH}` : PLATFORM_ADD_APP_PATH;
  return new URL(path, base).href;
}
function resolveAddItem(options = {}) {
  const context = options.context ?? "site";
  const environment = options.environment ?? "prod";
  const strings = { ...import_strings.SWITCHER_STRINGS_EN, ...options.strings };
  let platformUrl = options.platformUrl ?? void 0;
  if (!platformUrl && context === "site") {
    const platform = options.apps?.find((app) => app.id === "platform");
    platformUrl = platform?.app?.[environment] ?? platform?.app?.prod;
  }
  const platformHref = platformUrl ? platformAddUrl(platformUrl, options.organizationHandle) : void 0;
  if (context === "site") {
    return {
      label: strings.createApp,
      ariaLabel: strings.createApp,
      href: platformHref ?? "#",
      target: "platform"
    };
  }
  if (platformHref) {
    return { label: strings.add, ariaLabel: strings.addInPlatform, href: platformHref, target: "platform" };
  }
  const settings = options.settingsHref || DEFAULT_SETTINGS_PATH;
  return { label: strings.add, ariaLabel: strings.addHere, href: `${settings}${SETTINGS_ADD_ANCHOR}`, target: "settings" };
}
