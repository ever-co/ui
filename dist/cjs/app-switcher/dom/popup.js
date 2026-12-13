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
var popup_exports = {};
__export(popup_exports, {
  mountSwitcher: () => mountSwitcher,
  triggerHtml: () => triggerHtml
});
module.exports = __toCommonJS(popup_exports);
var import_mark = require("../../mark/index.js");
var import_intro_dom = require("../intro-dom.js");
var import_keyboard = require("../keyboard.js");
var import_links = require("../links.js");
var import_open_controller = require("../open-controller.js");
var import_position = require("../position.js");
var import_sections = require("../sections.js");
var import_strings = require("../strings.js");
var import_html = require("./html.js");
const CLOSE_ANIMATION_MS = 160;
const TILE_SIZE = 32;
const TILE_MARK_WEIGHT = 0.8;
const TILE_PICTURE_SIZE = 22;
function resolve(options) {
  const strings = { ...import_strings.SWITCHER_STRINGS_EN, ...options.strings };
  const context = options.context ?? "site";
  const shared = { current: options.current, strings };
  const ever = (0, import_links.resolveEntries)({
    apps: options.apps,
    context,
    environment: options.environment,
    links: options.links,
    lines: options.lines,
    unlinked: options.unlinked,
    exclude: options.exclude,
    ...shared
  });
  const own = context === "app" ? (0, import_links.resolveYourApps)(options.yourApps, shared) : [];
  const sections = (0, import_sections.resolveSections)({ entries: [...ever, ...own], context, prefs: options.prefs, strings });
  const add = (0, import_links.resolveAddItem)({
    apps: options.apps,
    context,
    environment: options.environment,
    platformUrl: options.platformUrl,
    organizationHandle: options.organizationHandle,
    settingsHref: options.settingsHref,
    strings
  });
  return {
    strings,
    context,
    sections,
    entries: sections.flatMap((section) => section.entries),
    add: { label: add.label, ariaLabel: add.ariaLabel, href: options.addHref || add.href },
    browse: (0, import_links.resolveBrowseItem)({ apps: options.apps, context, environment: options.environment, browseHref: options.browseHref, strings })
  };
}
function markOf(options, id) {
  return (0, import_mark.markHtml)({ app: options.current, ...options.mark, size: options.markSize ?? 32, theme: options.theme, id });
}
function triggerHtml(options) {
  const strings = { ...import_strings.SWITCHER_STRINGS_EN, ...options.strings };
  const prefix = options.idPrefix ?? "ever-sw";
  const button = (0, import_html.attrs)({
    type: "button",
    class: options.className ? `ever-sw-trigger ${options.className}` : "ever-sw-trigger",
    "aria-label": strings.triggerLabel,
    "aria-haspopup": "dialog",
    "aria-expanded": "false",
    "data-state": "closed"
  });
  return `<button${button}>${markOf(options, `${prefix}-mark`)}</button>`;
}
function cellHtml(entry, index, isActive, prefix) {
  const link = (0, import_html.attrs)({
    class: "ever-sw-cell",
    href: entry.href,
    role: entry.href ? null : "link",
    "aria-disabled": entry.href ? null : "true",
    "aria-current": entry.isCurrent ? "page" : null,
    "aria-label": entry.ariaLabel,
    "data-state": entry.href ? null : entry.isCurrent ? "current" : "soon",
    "data-ever-sw-cell": index,
    "data-id": entry.id,
    tabindex: isActive ? 0 : -1
  });
  return `<li class="ever-sw-item"><a${link}>` + (0, import_html.tileHtml)("ever-sw-tile", entry, TILE_SIZE, TILE_MARK_WEIGHT, TILE_PICTURE_SIZE, `${prefix}-m-${entry.id}`) + // One line, whatever its length: every row is the same height. The whole line is in the title.
  `<span class="ever-sw-text"><span class="ever-sw-name">${(0, import_html.esc)(entry.shortName)}</span> <span${(0, import_html.attrs)({ class: "ever-sw-line", title: entry.line || null })}>${(0, import_html.esc)(entry.line)}</span> ${entry.chipLabel ? `<span class="ever-sw-chip">${(0, import_html.esc)(entry.chipLabel)}</span>` : ""}${entry.isCurrent ? import_html.ICON.check : ""}</span></a></li>`;
}
function panelHtml(model, options, prefix, activeIndex) {
  const { strings } = model;
  let index = 0;
  const grids = model.sections.map((section) => {
    const headingId = section.title ? `${prefix}-${section.id}` : null;
    const heading = section.title ? `<div class="ever-sw-heading" id="${headingId}">${(0, import_html.esc)(section.title)}</div>` : "";
    const cells = section.entries.map((entry) => {
      const html = cellHtml(entry, index, index === activeIndex, prefix);
      index += 1;
      return html;
    }).join("");
    return `<div class="ever-sw-section" data-section="${section.id}">${heading}<ul${(0, import_html.attrs)({ class: "ever-sw-grid", "aria-labelledby": headingId, "aria-label": headingId ? null : section.label })}>${cells}</ul></div>`;
  }).join("");
  const browse = model.browse ? `<a class="ever-sw-browse" href="${(0, import_html.esc)(model.browse.href)}"><span>${(0, import_html.esc)(model.browse.label)}</span>${import_html.ICON.next}</a>` : "";
  const gear = model.context === "app" && options.settingsHref ? `<a${(0, import_html.attrs)({ class: "ever-sw-gear", href: options.settingsHref, "aria-label": strings.settings, title: strings.settings })}>${import_html.ICON.gear}</a>` : "";
  return `<div class="ever-sw-title" aria-hidden="true">${(0, import_html.esc)(strings.title)}</div><div class="ever-sw-scroll"><nav class="ever-sw-body" aria-label="${(0, import_html.esc)(strings.listLabel)}">${grids}</nav><span class="ever-sw-cue ever-sw-cue-top" aria-hidden="true"></span><span class="ever-sw-cue ever-sw-cue-bottom" aria-hidden="true">${import_html.ICON.more}</span></div><div class="ever-sw-footer"><a${(0, import_html.attrs)({ class: "ever-sw-add", href: model.add.href, "aria-label": model.add.ariaLabel === model.add.label ? null : model.add.ariaLabel })}>${import_html.ICON.plus}<span>${(0, import_html.esc)(model.add.label)}</span></a>${browse}${gear}</div>`;
}
function prefersReducedMotion() {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function mountSwitcher(host, initial) {
  const prefix = initial.idPrefix ?? (0, import_html.nextBlockId)("sw");
  const panelId = `${prefix}-panel`;
  let options = initial;
  let model = resolve(options);
  let state = { open: false, reason: "press" };
  let panel = null;
  let activeIndex = Math.max(
    model.entries.findIndex((entry) => entry.isCurrent),
    0
  );
  let closeTimer;
  let frame = 0;
  let intro = null;
  let drawnMark = "";
  const adopted = host.querySelector(":scope > button.ever-sw-trigger");
  const trigger = adopted ?? document.createElement("button");
  if (!adopted) {
    trigger.type = "button";
    host.append(trigger);
  }
  const controller = (0, import_open_controller.createOpenController)((next) => onState(next));
  const cells = () => Array.from(panel?.querySelectorAll("[data-ever-sw-cell]") ?? []);
  const body = () => panel?.querySelector(".ever-sw-body") ?? null;
  const drawTrigger = () => {
    trigger.className = options.className ? `ever-sw-trigger ${options.className}` : "ever-sw-trigger";
    trigger.setAttribute("aria-label", model.strings.triggerLabel);
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", String(state.open));
    trigger.setAttribute("data-state", state.open ? "open" : "closed");
    const mark = markOf(options, `${prefix}-mark`);
    if (mark !== drawnMark && !(adopted && drawnMark === "" && trigger.querySelector("svg.ever-mark") && sameFigure(trigger, options))) {
      trigger.innerHTML = mark;
    }
    drawnMark = mark;
  };
  const updateCue = () => {
    const list = body();
    const scroll = list?.parentElement;
    if (!list || !scroll) {
      return;
    }
    scroll.toggleAttribute("data-more-above", list.scrollTop > 1);
    scroll.toggleAttribute("data-more-below", list.scrollTop + list.clientHeight < list.scrollHeight - 1);
  };
  const place = () => {
    if (!panel) {
      return;
    }
    const placement = (0, import_position.placePanel)(
      trigger.getBoundingClientRect(),
      { width: document.documentElement.clientWidth, height: window.innerHeight },
      { width: panel.offsetWidth, height: panel.offsetHeight }
    );
    panel.style.left = `${placement.left}px`;
    panel.style.top = `${placement.top}px`;
    panel.style.maxHeight = `${placement.maxHeight}px`;
    panel.style.transformOrigin = `${placement.originX}px ${placement.originY}px`;
    panel.style.visibility = placement.anchored ? "" : "hidden";
    panel.setAttribute("data-side", placement.side);
    updateCue();
  };
  const schedulePlace = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(place);
  };
  const focusCell = (index) => {
    const list = cells();
    const next = list[index];
    if (!next) {
      return;
    }
    activeIndex = index;
    for (const cell of list) {
      cell.tabIndex = cell === next ? 0 : -1;
    }
    next.focus();
  };
  const close = (returnFocus) => {
    if (returnFocus) {
      trigger.focus({ preventScroll: true });
    }
    controller.dismiss();
  };
  const isInside = (node) => node instanceof Node && (panel?.contains(node) || trigger.contains(node));
  const onDocumentPointerDown = (event) => {
    if (isInside(event.target)) {
      return;
    }
    const hadFocus = panel?.contains(document.activeElement) ?? false;
    controller.dismiss();
    if (hadFocus) {
      setTimeout(() => {
        if (!document.activeElement || document.activeElement === document.body) {
          trigger.focus({ preventScroll: true });
        }
      }, 0);
    }
  };
  const onDocumentKeyDown = (event) => {
    if (event.key === "Escape") {
      close(isInside(document.activeElement) === true);
    }
  };
  const onPanelKeyDown = (event) => {
    const list = cells();
    const inGrid = event.target instanceof Element && event.target.closest(".ever-sw-body") !== null;
    if (inGrid && (0, import_keyboard.isGridKey)(event.key)) {
      event.preventDefault();
      const grid = panel?.querySelector(".ever-sw-grid");
      const columns = grid ? getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length : 1;
      focusCell(
        (0, import_keyboard.moveInSections)(
          event.key,
          Math.min(activeIndex, list.length - 1),
          model.sections.map((section) => section.entries.length),
          columns
        )
      );
      return;
    }
    if (inGrid && event.key === " ") {
      event.preventDefault();
      const cell = list[activeIndex];
      if (cell instanceof HTMLAnchorElement && cell.hasAttribute("href")) {
        cell.click();
      }
      return;
    }
    if (inGrid && (0, import_keyboard.isTypeaheadKey)(event)) {
      const next = (0, import_keyboard.typeaheadIndex)(
        event.key,
        activeIndex,
        model.entries.map((entry) => entry.shortName)
      );
      if (next !== activeIndex) {
        event.preventDefault();
        focusCell(next);
      }
      return;
    }
    if (event.key !== "Tab" || !panel) {
      return;
    }
    const stops = Array.from(panel.querySelectorAll('a[href], [tabindex="0"]')).filter((element) => element.tabIndex === 0);
    const position = stops.indexOf(document.activeElement);
    if (event.shiftKey && position <= 0) {
      event.preventDefault();
      trigger.focus();
      return;
    }
    if (!event.shiftKey && position === stops.length - 1) {
      trigger.focus();
      close(false);
    }
  };
  const onPanelFocusIn = (event) => {
    const cell = event.target instanceof Element ? event.target.closest("[data-ever-sw-cell]") : null;
    if (cell) {
      activeIndex = Number(cell.getAttribute("data-ever-sw-cell"));
    }
  };
  const onPanelClick = (event) => {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (!link || !panel?.contains(link)) {
      return;
    }
    const href = link.getAttribute("href");
    if (!href) {
      event.preventDefault();
      return;
    }
    if (link.classList.contains("ever-sw-cell")) {
      const id = link.getAttribute("data-id") ?? "";
      const entry = model.entries.find((candidate) => candidate.id === id);
      options.onNavigate?.({ kind: "app", href, id, ...entry ? { entry } : {} }, event);
    } else {
      const kind = link.classList.contains("ever-sw-gear") ? "settings" : link.classList.contains("ever-sw-browse") ? "browse" : "add";
      options.onNavigate?.({ kind, href }, event);
    }
    controller.dismiss();
  };
  const drawPanel = () => {
    if (!panel) {
      return;
    }
    const scrollTop = body()?.scrollTop ?? 0;
    const hadFocus = panel.contains(document.activeElement);
    panel.className = options.panelClassName ? `ever-sw-panel ${options.panelClassName}` : "ever-sw-panel";
    panel.setAttribute("aria-label", model.strings.title);
    panel.setAttribute("data-context", model.context);
    if (options.theme) {
      panel.setAttribute("data-theme", options.theme);
    } else {
      panel.removeAttribute("data-theme");
    }
    activeIndex = Math.min(activeIndex, Math.max(model.entries.length - 1, 0));
    panel.innerHTML = panelHtml(model, options, prefix, activeIndex);
    const list = body();
    if (list) {
      list.scrollTop = scrollTop;
      list.addEventListener("scroll", updateCue, { passive: true });
    }
    if (hadFocus) {
      cells()[activeIndex]?.focus();
    }
  };
  const removePanel = () => {
    clearTimeout(closeTimer);
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", schedulePlace);
    window.removeEventListener("scroll", schedulePlace, true);
    panel?.remove();
    panel = null;
    trigger.removeAttribute("aria-controls");
  };
  const createPanel = () => {
    const element = document.createElement("div");
    element.id = panelId;
    element.setAttribute("role", "dialog");
    if (options.panelStyle) {
      element.style.cssText = options.panelStyle;
    }
    element.style.left = "0px";
    element.style.top = "0px";
    element.style.visibility = "hidden";
    element.addEventListener("pointerenter", (event) => controller.pointerEnter(event.pointerType));
    element.addEventListener("pointerleave", (event) => controller.pointerLeave(event.pointerType));
    element.addEventListener("keydown", onPanelKeyDown);
    element.addEventListener("focusin", onPanelFocusIn);
    element.addEventListener("click", onPanelClick);
    panel = element;
    activeIndex = Math.max(
      model.entries.findIndex((entry) => entry.isCurrent),
      0
    );
    drawPanel();
    document.body.append(element);
    window.addEventListener("resize", schedulePlace);
    window.addEventListener("scroll", schedulePlace, { capture: true, passive: true });
  };
  function onState(next) {
    state = next;
    trigger.setAttribute("aria-expanded", String(next.open));
    trigger.setAttribute("data-state", next.open ? "open" : "closed");
    if (next.open) {
      clearTimeout(closeTimer);
      if (!panel) {
        createPanel();
      }
      if (panel) {
        panel.setAttribute("data-state", "open");
        trigger.setAttribute("aria-controls", panelId);
        place();
        document.addEventListener("pointerdown", onDocumentPointerDown, true);
        document.addEventListener("keydown", onDocumentKeyDown);
        if (next.reason !== "intro") {
          intro?.taken();
        }
        if (next.reason === "press" && !panel.contains(document.activeElement)) {
          cells()[activeIndex]?.focus();
        }
      }
    } else {
      document.removeEventListener("pointerdown", onDocumentPointerDown, true);
      document.removeEventListener("keydown", onDocumentKeyDown);
      if (panel) {
        panel.setAttribute("data-state", "closed");
        if (prefersReducedMotion()) {
          removePanel();
        } else {
          clearTimeout(closeTimer);
          closeTimer = setTimeout(removePanel, CLOSE_ANIMATION_MS);
        }
      }
    }
    options.onOpenChange?.(next);
  }
  const onTriggerClick = () => {
    const wasPinned = state.open && state.reason === "press";
    controller.triggerClick();
    if (wasPinned) {
      trigger.focus({ preventScroll: true });
    }
  };
  const onTriggerKeyDown = (event) => {
    if (event.key === "ArrowDown" && !(state.open && state.reason === "press")) {
      event.preventDefault();
      controller.triggerClick();
      return;
    }
    if (event.key === "Tab" && !event.shiftKey && state.open) {
      const active = panel?.querySelector('[data-ever-sw-cell][tabindex="0"]');
      if (active) {
        event.preventDefault();
        active.focus();
      }
    }
  };
  const onTriggerEnter = (event) => controller.pointerEnter(event.pointerType);
  const onTriggerLeave = (event) => controller.pointerLeave(event.pointerType);
  const syncIntro = () => {
    const isOn = model.context === "site" && options.intro !== false;
    if (isOn && !intro) {
      intro = (0, import_intro_dom.startIntro)({
        trigger,
        mark: () => trigger.querySelector("svg"),
        panel: () => panel,
        open: () => controller.showIntro(),
        close: () => controller.endIntro(),
        hasShown: () => controller.hasVisitorShown(),
        get cancelZone() {
          return options.cancelZone;
        },
        get deferWhile() {
          return options.introDeferWhile;
        }
      });
    } else if (!isOn && intro) {
      intro.dispose();
      intro = null;
    }
  };
  trigger.addEventListener("click", onTriggerClick);
  trigger.addEventListener("keydown", onTriggerKeyDown);
  trigger.addEventListener("pointerenter", onTriggerEnter);
  trigger.addEventListener("pointerleave", onTriggerLeave);
  drawTrigger();
  syncIntro();
  return {
    update(next) {
      options = next;
      model = resolve(options);
      drawTrigger();
      syncIntro();
      if (panel) {
        drawPanel();
        place();
      }
    },
    open() {
      if (!(state.open && state.reason === "press")) {
        controller.triggerClick();
      }
    },
    close() {
      close(false);
    },
    destroy() {
      intro?.dispose();
      intro = null;
      controller.dispose();
      document.removeEventListener("pointerdown", onDocumentPointerDown, true);
      document.removeEventListener("keydown", onDocumentKeyDown);
      removePanel();
      trigger.removeEventListener("click", onTriggerClick);
      trigger.removeEventListener("keydown", onTriggerKeyDown);
      trigger.removeEventListener("pointerenter", onTriggerEnter);
      trigger.removeEventListener("pointerleave", onTriggerLeave);
      if (!adopted) {
        trigger.remove();
      }
    }
  };
}
function sameFigure(trigger, options) {
  const mark = trigger.querySelector("svg.ever-mark");
  return (mark?.getAttribute("data-app") ?? void 0) === options.current && Number(mark?.getAttribute("width")) === (options.markSize ?? 32);
}
