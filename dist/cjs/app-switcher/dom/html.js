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
var html_exports = {};
__export(html_exports, {
  ICON: () => ICON,
  SETTINGS_ICON: () => SETTINGS_ICON,
  attrs: () => attrs,
  esc: () => esc,
  firstLetter: () => firstLetter,
  nextBlockId: () => nextBlockId,
  tileContent: () => tileContent,
  tileHtml: () => tileHtml
});
module.exports = __toCommonJS(html_exports);
var import_mark = require("../../mark/index.js");
var import_palette_generated = require("../../tokens/palette.generated.js");
function esc(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function attrs(map) {
  let out = "";
  for (const [name, value] of Object.entries(map)) {
    if (value === false || value === null || value === void 0) {
      continue;
    }
    out += value === true ? ` ${name}` : ` ${name}="${esc(value)}"`;
  }
  return out;
}
const ICON = {
  plus: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3.25v9.5M3.25 8h9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg class="ever-sw-check" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  gear: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6.88 3.13l.25-1.77h1.74l.25 1.77 1.53 .63 1.43-1.08 1.24 1.24-1.08 1.43 .63 1.53 1.77 .25v1.74l-1.77 .25-.63 1.53 1.08 1.43-1.24 1.24-1.43-1.08-1.53 .63-.25 1.77h-1.74l-.25-1.77-1.53-.63-1.43 1.08-1.24-1.24 1.08-1.43-.63-1.53-1.77-.25v-1.74l1.77-.25 .63-1.53-1.08-1.43 1.24-1.24 1.43 1.08z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.3"/></svg>',
  more: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg class="ever-sw-icon" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m4.5 2.5 3.5 3.5-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const SETTINGS_ICON = {
  up: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 9.5 4-4 4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  down: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6.5 4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  grip: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="6" cy="4" r="1.1" fill="currentColor"/><circle cx="10" cy="4" r="1.1" fill="currentColor"/><circle cx="6" cy="8" r="1.1" fill="currentColor"/><circle cx="10" cy="8" r="1.1" fill="currentColor"/><circle cx="6" cy="12" r="1.1" fill="currentColor"/><circle cx="10" cy="12" r="1.1" fill="currentColor"/></svg>',
  pin: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M9.6 2.2 13.8 6.4 11.9 7 9.7 9.2 9.4 12 4 6.6 6.8 6.3 9 4.1Z M6.6 9.4 3 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  close: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
function firstLetter(name) {
  return Array.from(name.trim())[0]?.toLocaleUpperCase() ?? "";
}
function tileContent(entry, size, weight, pictureSize, id) {
  if (entry.tile || entry.figure) {
    return { html: (0, import_mark.tileSvg)({ tile: entry.tile ?? import_palette_generated.DEFAULT_TILE, size, weight, id }), kind: null };
  }
  if (entry.icon) {
    return {
      html: `<img class="ever-sw-picture" src="${esc(entry.icon)}" alt="" width="${pictureSize}" height="${pictureSize}" loading="lazy" decoding="async">`,
      kind: "picture"
    };
  }
  return {
    html: `<span class="ever-sw-letter" aria-hidden="true" data-letter="${esc(firstLetter(entry.shortName))}"></span>`,
    kind: "letter"
  };
}
function tileHtml(className, entry, size, weight, pictureSize, id) {
  const tile = tileContent(entry, size, weight, pictureSize, id);
  return `<span${attrs({ class: className, "data-tile": tile.kind })}>${tile.html}</span>`;
}
let counter = 0;
function nextBlockId(kind) {
  counter += 1;
  return `ever-${kind}-${counter}`;
}
