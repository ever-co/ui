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
var mark_exports = {};
__export(mark_exports, {
  MARK_BUMP_MS: () => MARK_BUMP_MS,
  MARK_BUMP_SCALE: () => MARK_BUMP_SCALE,
  MARK_DEFAULT_SIZE: () => MARK_DEFAULT_SIZE,
  MARK_GRADIENT: () => MARK_GRADIENT,
  MARK_PATH: () => MARK_PATH,
  MARK_SPIN_SECONDS: () => MARK_SPIN_SECONDS,
  MARK_VIEW_BOX: () => MARK_VIEW_BOX,
  TILE_CORNER_SHARE: () => TILE_CORNER_SHARE,
  TILE_FIGURE_SHARE: () => TILE_FIGURE_SHARE,
  bump: () => bump,
  markColors: () => markColors,
  markHtml: () => markHtml,
  markStyle: () => markStyle,
  markSvg: () => markSvg,
  nextMarkId: () => nextMarkId,
  tileBox: () => tileBox,
  tileSvg: () => tileSvg
});
module.exports = __toCommonJS(mark_exports);
var import_tokens = require("../tokens/index.js");
const MARK_PATH = "M0.301305 30.0417L0.581185 29.3889L4.20635 20.9338L4.20144 20.9242L0.334577 13.3102L0.0104603 12.6721L0.71239 12.4846L9.19627 10.2172L13.1922 1.54579L13.4927 0.893555L14.0859 1.31128L22.1152 6.96599L31.5808 4.42609L32.3695 4.21448L32.336 5.01473L31.9353 14.6145L39.3953 20.0675L40 20.5095L39.4223 20.9851L32.259 26.8807V26.8843L32.243 26.8973L31.9502 36.4851L31.9289 37.179L31.2344 37.0415L22.0143 35.2168L15.0316 40.6565L14.4535 41.1069L14.1245 40.4591L9.84483 32.0334L9.83811 32.0214L1.00836 30.1884L0.301305 30.0417ZM1.96323 29.1895L4.90946 22.3182L9.15843 30.6832L1.96323 29.1895ZM10.6516 30.9931L10.6745 31.0382L21.7022 33.9188L31.048 26.3458L30.7375 15.2001L30.7151 15.1837L30.7182 15.1073L21.8593 8.24458L10.05 11.2081L5.52582 20.9027L10.6516 30.9931ZM14.8657 39.2896L11.3843 32.4357L20.5803 34.8377L14.8657 39.2896ZM30.7765 35.7562L23.1683 34.2506L31.0167 27.8909L30.7765 35.7562ZM38.0756 20.5639L32.2172 25.3857L31.9583 16.0925L38.0756 20.5639ZM31.1081 5.7671L30.7787 13.6611L23.2948 7.86365L31.1081 5.7671ZM13.9812 2.67982L20.6111 7.34897L10.6813 9.84084L13.9812 2.67982ZM1.72897 13.4267L8.55107 11.6035L4.84103 19.5536L1.72897 13.4267ZM38.8031 18.0737L33.1326 6.90982L32.7945 7.07455L38.4651 18.2384L38.8031 18.0737ZM15.8809 1.53828L29.1717 4.18404L29.0965 4.54643L15.8057 1.90068L15.8809 1.53828ZM2.31222 10.6603L11.1714 2.64427L10.9153 2.37262L2.05606 10.3887L2.31222 10.6603ZM0.677161 15.1468L0.377393 27.2163L0 27.2072L0.29976 15.1379L0.677161 15.1468ZM12.6515 39.1303L2.54456 31.3383L2.3111 31.6289L12.4181 39.4208L12.6515 39.1303ZM29.3893 38.1013L17.4202 40.8246L17.3348 40.4644L29.3039 37.7409L29.3893 38.1013ZM32.8416 34.9313L38.7593 22.992L38.4196 22.8304L32.5019 34.7697L32.8416 34.9313Z";
const MARK_VIEW_BOX = "0 0 40 42";
const MARK_GRADIENT = { x1: 0.807175, y1: 7.04867, x2: 40.6148, y2: 7.78312 };
const MARK_SPIN_SECONDS = 9;
const MARK_BUMP_MS = 250;
const MARK_BUMP_SCALE = 1.18;
const MARK_DEFAULT_SIZE = 32;
function markColors(input = {}) {
  const base = (0, import_tokens.figureOfApp)(input.app);
  if (!input.from && !input.to) {
    return input.via ? { ...base, via: input.via } : base;
  }
  const figure = { slot: "custom", from: input.from ?? base.from, to: input.to ?? base.to };
  if (input.via) {
    figure.via = input.via;
  }
  if (input.onDark) {
    figure.onDark = input.onDark;
  }
  return figure;
}
let markCount = 0;
function nextMarkId() {
  markCount += 1;
  return `ever-mark-${markCount.toString(36)}`;
}
function escapeAttribute(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function gradientStops(from, to, via) {
  const middle = via ? `<stop offset="0.5" stop-color="${escapeAttribute(via)}"/>` : "";
  return `<stop class="ever-mark-from" stop-color="${escapeAttribute(from)}"/>${middle}<stop class="ever-mark-to" offset="1" stop-color="${escapeAttribute(to)}"/>`;
}
function markSvg(options = {}) {
  const figure = markColors(options);
  const size = options.size ?? MARK_DEFAULT_SIZE;
  const id = escapeAttribute(options.id ?? `ever-mark-${figure.slot}`);
  const dark = figure.onDark;
  const shown = options.theme === "dark" && dark ? dark : figure;
  const weight = options.weight ?? 0;
  const stroke = weight > 0 ? ` stroke="url(#${id})" stroke-width="${weight}" stroke-linejoin="round"` : "";
  const underStroke = weight > 0 ? ` stroke="#fff" stroke-width="${weight}" stroke-linejoin="round"` : "";
  const adaptive = options.adaptive && dark && !options.theme ? `<style>@media (prefers-color-scheme:dark){#${id} .ever-mark-from{stop-color:${escapeAttribute(dark.from)}}#${id} .ever-mark-to{stop-color:${escapeAttribute(dark.to)}}}</style>` : "";
  const name = options.title ? ` role="img" aria-label="${escapeAttribute(options.title)}"` : ' aria-hidden="true"';
  const { x1, y1, x2, y2 } = MARK_GRADIENT;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${MARK_VIEW_BOX}" fill="none"${name}>` + adaptive + `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse">${gradientStops(shown.from, shown.to, figure.via)}</linearGradient></defs><path fill="#fff" fill-rule="evenodd" clip-rule="evenodd"${underStroke} d="${MARK_PATH}"/><path fill="url(#${id})" fill-rule="evenodd" clip-rule="evenodd"${stroke} d="${MARK_PATH}"/></svg>`;
}
function markStyle(figure) {
  const style = { "--em-lf": figure.from, "--em-lt": figure.to };
  if (figure.onDark) {
    style["--em-df"] = figure.onDark.from;
    style["--em-dt"] = figure.onDark.to;
  }
  return style;
}
function markHtml(options = {}) {
  const figure = markColors(options);
  const size = options.size ?? MARK_DEFAULT_SIZE;
  const id = escapeAttribute(options.id ?? nextMarkId());
  const style = Object.entries(markStyle(figure)).map(([name2, value]) => `${name2}:${escapeAttribute(value)}`).join(";");
  const className = options.className ? `ever-mark ${escapeAttribute(options.className)}` : "ever-mark";
  const app = options.app ? ` data-app="${escapeAttribute(options.app)}"` : "";
  const theme = options.theme ? ` data-theme="${options.theme}"` : "";
  const name = options.title ? ` role="img" aria-label="${escapeAttribute(options.title)}"` : ' aria-hidden="true"';
  const middle = figure.via ? `<stop offset="0.5" stop-color="${escapeAttribute(figure.via)}"/>` : "";
  const weight = options.weight ?? 0;
  const stroke = weight > 0 ? ` stroke="url(#${id})" stroke-width="${weight}" stroke-linejoin="round"` : "";
  const underStroke = weight > 0 ? ` stroke="#fff" stroke-width="${weight}" stroke-linejoin="round"` : "";
  const { x1, y1, x2, y2 } = MARK_GRADIENT;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${className}" data-spin="${options.spin === false ? "false" : "true"}"${app}${theme} width="${size}" height="${size}" viewBox="${MARK_VIEW_BOX}" fill="none" style="${style}"${name}><defs><path id="${id}-p" fill-rule="evenodd" clip-rule="evenodd" d="${MARK_PATH}"/><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse"><stop style="stop-color:var(--ever-mark-from,${escapeAttribute(figure.from)})"/>${middle}<stop offset="1" style="stop-color:var(--ever-mark-to,${escapeAttribute(figure.to)})"/></linearGradient></defs><use href="#${id}-p" fill="#fff"${underStroke}/><use href="#${id}-p" fill="url(#${id})"${stroke}/></svg>`;
}
const TILE_FIGURE_SHARE = 0.68;
const TILE_CORNER_SHARE = 0.25;
function tileBox(size) {
  const round = (value) => Math.round(value * 100) / 100;
  const width = round(size * TILE_FIGURE_SHARE);
  const height = round(width * 1.05);
  return { corner: round(size * TILE_CORNER_SHARE), x: round((size - width) / 2), y: round((size - height) / 2), width, height };
}
function tileSvg(options) {
  const { tile } = options;
  const size = options.size ?? MARK_DEFAULT_SIZE;
  const box = tileBox(size);
  const id = escapeAttribute(options.id ?? nextMarkId());
  const isGradient = tile.figure === "gradient";
  const paint = isGradient ? `url(#${id})` : "#fff";
  const weight = options.weight ?? 0;
  const stroke = weight > 0 ? ` stroke="${paint}" stroke-width="${weight}" stroke-linejoin="round"` : "";
  const { x1, y1, x2, y2 } = MARK_GRADIENT;
  const platform = (0, import_tokens.figureOfApp)(void 0);
  const defs = isGradient ? `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse">${gradientStops(platform.from, platform.to, void 0)}</linearGradient></defs>` : "";
  const className = options.className ? `ever-tile ${escapeAttribute(options.className)}` : "ever-tile";
  const name = options.title ? ` role="img" aria-label="${escapeAttribute(options.title)}"` : ' aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${className}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none"${name}><rect x="0.5" y="0.5" width="${size - 1}" height="${size - 1}" rx="${box.corner - 0.5}" fill="${escapeAttribute(tile.bg)}" stroke="${escapeAttribute(tile.border)}"/><svg x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" viewBox="${MARK_VIEW_BOX}" overflow="visible">${defs}<path fill="${paint}" fill-rule="evenodd" clip-rule="evenodd"${stroke} d="${MARK_PATH}"/></svg></svg>`;
}
function prefersReducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;
}
function bump(element) {
  if (!element || prefersReducedMotion()) {
    return;
  }
  if (typeof element.animate === "function") {
    element.animate(
      [
        { scale: "1", offset: 0 },
        { scale: String(MARK_BUMP_SCALE), offset: 0.4 },
        { scale: "0.985", offset: 0.8 },
        { scale: "1", offset: 1 }
      ],
      { duration: MARK_BUMP_MS, easing: "cubic-bezier(0.3, 0.7, 0.4, 1)" }
    );
    return;
  }
  element.setAttribute("data-bumping", "true");
  setTimeout(() => element.removeAttribute("data-bumping"), MARK_BUMP_MS);
}
