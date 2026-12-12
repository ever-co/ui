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
var rail_exports = {};
__export(rail_exports, {
  RAIL_MARK_SIZE: () => RAIL_MARK_SIZE,
  RAIL_TILE_SIZE: () => RAIL_TILE_SIZE,
  mountRail: () => mountRail,
  railHtml: () => railHtml
});
module.exports = __toCommonJS(rail_exports);
var import_keyboard = require("../keyboard.js");
var import_links = require("../links.js");
var import_sections = require("../sections.js");
var import_strings = require("../strings.js");
var import_html = require("./html.js");
var import_tooltip = require("./tooltip.js");
const RAIL_TILE_SIZE = 40;
const RAIL_MARK_WEIGHT = 0.5;
const RAIL_MARK_SIZE = 24;
function tile(entry, { index, isTabStop, isGroupStart, prefix, currentWord }) {
  const describedBy = entry.line ? `${prefix}-d-${entry.id}` : null;
  let label = entry.name;
  if (entry.chipLabel) {
    label += `, ${entry.chipLabel}`;
  }
  if (entry.isCurrent) {
    label += `, ${currentWord}`;
  }
  const tile2 = (0, import_html.tileContent)(entry, RAIL_TILE_SIZE, RAIL_MARK_WEIGHT, RAIL_MARK_SIZE, `${prefix}-m-${entry.id}`);
  const link = (0, import_html.attrs)({
    class: "ever-rail-tile",
    "data-tile": tile2.kind,
    href: entry.href,
    role: entry.href ? null : "link",
    "aria-disabled": entry.href ? null : "true",
    "aria-current": entry.isCurrent ? "page" : null,
    "aria-label": label,
    "aria-describedby": describedBy,
    "data-state": entry.href ? null : entry.isCurrent ? "current" : "soon",
    "data-ever-rail-item": index,
    "data-id": entry.id,
    tabindex: isTabStop ? 0 : -1,
    "data-tip-title": entry.name,
    "data-tip-line": entry.line || null,
    "data-tip-chip": entry.chipLabel ?? null
  });
  const description = describedBy ? `<span hidden id="${(0, import_html.esc)(describedBy)}">${(0, import_html.esc)(entry.line)}</span>` : "";
  return `<li class="ever-rail-item"${isGroupStart ? " data-group-start" : ""}><a${link}>${tile2.html}</a>${description}</li>`;
}
function build(options, prefix) {
  const strings = { ...import_strings.SWITCHER_STRINGS_EN, ...options.strings };
  const shared = { current: options.current, strings };
  const entries = [
    ...(0, import_links.resolveEntries)({
      apps: options.apps,
      context: "app",
      environment: options.environment,
      links: options.links,
      lines: options.lines,
      unlinked: options.unlinked,
      exclude: options.exclude,
      ...shared
    }),
    ...(0, import_links.resolveYourApps)(options.yourApps, shared)
  ];
  const { top, rest } = (0, import_sections.resolveRailZones)(entries, options.prefs);
  const add = (0, import_links.resolveAddItem)({
    apps: options.apps,
    context: "app",
    environment: options.environment,
    platformUrl: options.platformUrl,
    organizationHandle: options.organizationHandle,
    settingsHref: options.settingsHref,
    strings
  });
  const addHref = options.addHref || add.href;
  const startsList = (index) => index > 0 && (0, import_sections.listOf)(rest[index]) !== (0, import_sections.listOf)(rest[index - 1]);
  const place = (index, isGroupStart) => ({
    index,
    // One tab stop for each zone: its first tile, until the person moves in it.
    isTabStop: index === 0 || index === top.length,
    isGroupStart,
    prefix,
    currentWord: strings.current
  });
  const topHtml = top.length ? `<ul class="ever-rail-top">${top.map((entry, index) => tile(entry, place(index, false))).join("")}</ul>` : "";
  const restHtml = rest.map((entry, index) => tile(entry, place(top.length + index, startsList(index)))).join("");
  const gear = options.settingsHref ? `<a${(0, import_html.attrs)({ class: "ever-rail-tile ever-rail-gear", href: options.settingsHref, "aria-label": strings.settings, "data-tip-title": strings.settings, "data-ever-rail-kind": "settings" })}>${import_html.ICON.gear}</a>` : "";
  const html = `<nav class="ever-rail-nav" aria-label="${(0, import_html.esc)(strings.listLabel)}">` + topHtml + `<div class="ever-rail-scroll"><ul class="ever-rail-list">${restHtml}</ul><span class="ever-rail-thumb" aria-hidden="true"></span></div><div class="ever-rail-bottom"><a${(0, import_html.attrs)({ class: "ever-rail-tile ever-rail-add", href: addHref, "aria-label": add.ariaLabel, "data-tip-title": strings.addHere, "data-ever-rail-kind": "add" })}>${import_html.ICON.plus}</a>${gear}</div></nav>`;
  return { top, rest, html };
}
function railHtml(options) {
  return build(options, options.idPrefix ?? "ever-rail").html;
}
function mountRail(host, initial) {
  const prefix = initial.idPrefix ?? (0, import_html.nextBlockId)("rail");
  let options = initial;
  let model = build(options, prefix);
  let drawn = "";
  let tooltips = null;
  let observer = null;
  const items = () => Array.from(host.querySelectorAll("[data-ever-rail-item]"));
  const stops = {};
  const zoneOf = (item) => item.closest(".ever-rail-top, .ever-rail-list");
  const makeStop = (item) => {
    const zone = zoneOf(item);
    if (!zone) {
      return;
    }
    for (const other of zone.querySelectorAll("[data-ever-rail-item]")) {
      other.tabIndex = other === item ? 0 : -1;
    }
    stops[zone.classList.contains("ever-rail-top") ? "top" : "list"] = item.getAttribute("data-id") ?? "";
  };
  const scroller = () => host.querySelector(".ever-rail-list");
  const updateCue = () => {
    const list = scroller();
    const frame = list?.parentElement;
    const thumb = frame?.querySelector(".ever-rail-thumb");
    if (!list || !frame || !thumb) {
      return;
    }
    const overflow = list.scrollHeight - list.clientHeight;
    frame.toggleAttribute("data-more-above", list.scrollTop > 1);
    frame.toggleAttribute("data-more-below", list.scrollTop < overflow - 1);
    frame.toggleAttribute("data-scrolls", overflow > 1);
    if (overflow > 1) {
      const size = Math.max(24, list.clientHeight * list.clientHeight / list.scrollHeight);
      thumb.style.height = `${size}px`;
      thumb.style.transform = `translateY(${list.scrollTop / overflow * (list.clientHeight - size)}px)`;
    }
  };
  const draw = () => {
    if (model.html === drawn) {
      return;
    }
    const focused = host.contains(document.activeElement) ? document.activeElement : null;
    const focusedId = focused?.getAttribute("data-id");
    const focusedKind = focused?.getAttribute("data-ever-rail-kind");
    const scrollTop = scroller()?.scrollTop ?? 0;
    tooltips?.hide();
    host.innerHTML = model.html;
    drawn = model.html;
    const list = scroller();
    if (list) {
      list.scrollTop = scrollTop;
      list.addEventListener("scroll", updateCue, { passive: true });
      observer?.disconnect();
      if (typeof ResizeObserver === "function") {
        observer = new ResizeObserver(updateCue);
        observer.observe(list);
      }
    }
    for (const id of [stops.top, stops.list]) {
      const item = id ? host.querySelector(`[data-ever-rail-item][data-id="${CSS.escape(id)}"]`) : null;
      if (item) {
        makeStop(item);
      }
    }
    const again = focusedId ? host.querySelector(`[data-id="${CSS.escape(focusedId)}"]`) : focusedKind ? host.querySelector(`[data-ever-rail-kind="${focusedKind}"]`) : null;
    again?.focus({ preventScroll: true });
    updateCue();
  };
  const focusItem = (index) => {
    const list = items();
    const next = list[index];
    if (!next) {
      return;
    }
    makeStop(next);
    next.focus();
    next.scrollIntoView({ block: "nearest" });
  };
  const onKeyDown = (event) => {
    const active = event.target instanceof Element ? event.target.closest("[data-ever-rail-item]") : null;
    if (!active) {
      return;
    }
    const list = items();
    const index = list.indexOf(active);
    const last = list.length - 1;
    let next = index;
    if (event.key === "ArrowDown") {
      next = Math.min(index + 1, last);
    } else if (event.key === "ArrowUp") {
      next = Math.max(index - 1, 0);
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = last;
    } else if (event.key === " ") {
      event.preventDefault();
      if (active.hasAttribute("href")) {
        active.click();
      }
      return;
    } else if ((0, import_keyboard.isTypeaheadKey)(event)) {
      next = (0, import_keyboard.typeaheadIndex)(
        event.key,
        index,
        [...model.top, ...model.rest].map((entry) => entry.shortName)
      );
      if (next === index) {
        return;
      }
    } else {
      return;
    }
    event.preventDefault();
    focusItem(next);
  };
  const onFocusIn = (event) => {
    const active = event.target instanceof Element ? event.target.closest("[data-ever-rail-item]") : null;
    if (active) {
      makeStop(active);
    }
  };
  const onClick = (event) => {
    const link = event.target instanceof Element ? event.target.closest("a.ever-rail-tile") : null;
    if (!link || !host.contains(link)) {
      return;
    }
    const href = link.getAttribute("href");
    if (!href) {
      event.preventDefault();
      return;
    }
    tooltips?.hide();
    const kind = link.getAttribute("data-ever-rail-kind");
    if (kind === "add" || kind === "settings") {
      options.onNavigate?.({ kind, href }, event);
      return;
    }
    const id = link.getAttribute("data-id") ?? "";
    const entry = [...model.top, ...model.rest].find((candidate) => candidate.id === id);
    options.onNavigate?.({ kind: "app", href, id, ...entry ? { entry } : {} }, event);
  };
  const applyTheme = () => {
    host.classList.add("ever-rail");
    if (options.theme) {
      host.setAttribute("data-theme", options.theme);
    } else {
      host.removeAttribute("data-theme");
    }
    tooltips?.setTheme(options.theme);
  };
  host.addEventListener("keydown", onKeyDown);
  host.addEventListener("focusin", onFocusIn);
  host.addEventListener("click", onClick);
  window.addEventListener("resize", updateCue);
  tooltips = (0, import_tooltip.attachTooltips)(host, { theme: options.theme });
  applyTheme();
  draw();
  return {
    update(next) {
      options = next;
      model = build(options, prefix);
      applyTheme();
      draw();
    },
    destroy() {
      tooltips?.destroy();
      tooltips = null;
      observer?.disconnect();
      host.removeEventListener("keydown", onKeyDown);
      host.removeEventListener("focusin", onFocusIn);
      host.removeEventListener("click", onClick);
      window.removeEventListener("resize", updateCue);
    }
  };
}
