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
var settings_exports = {};
__export(settings_exports, {
  SETTINGS_PARTS: () => SETTINGS_PARTS,
  mountSettings: () => mountSettings,
  settingsHtml: () => settingsHtml
});
module.exports = __toCommonJS(settings_exports);
var import_links = require("../links.js");
var import_prefs = require("../prefs.js");
var import_settings = require("../settings.js");
var import_settings_strings = require("../settings-strings.js");
var import_strings = require("../strings.js");
var import_html = require("./html.js");
const ROW_TILE_SIZE = 32;
const DRAWER_TILE_SIZE = 40;
const MARK_WEIGHT = 0.8;
const EDGE_SCROLL_ZONE = 48;
const EDGE_SCROLL_STEP = 12;
const SETTINGS_PARTS = ["list", "placement", "add", "reset"];
function resolve(options) {
  const strings = { ...import_strings.SWITCHER_STRINGS_EN, ...options.strings };
  const text = { ...import_settings_strings.SETTINGS_STRINGS_EN, ...options.settingsStrings };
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
  const prefs = options.prefs ?? import_prefs.EMPTY_PREFS;
  const placements = [...new Set(options.placements ?? [])];
  const add = (0, import_links.resolveAddItem)({
    apps: options.apps,
    context: "app",
    environment: options.environment,
    platformUrl: options.platformUrl,
    organizationHandle: options.organizationHandle,
    strings
  });
  const addHref = (0, import_links.safeAddress)(options.addHref) ?? (add.target === "platform" ? add.href : void 0);
  return {
    strings,
    text,
    entries,
    rows: (0, import_settings.settingsRows)(entries, prefs),
    prefs,
    placements,
    placement: placements.length > 1 ? prefs.placement && placements.includes(prefs.placement) ? prefs.placement : options.defaultPlacement ?? placements[0] : void 0,
    add: { href: addHref, isPlatform: add.target === "platform" },
    parts: options.parts ?? SETTINGS_PARTS,
    level: Math.min(Math.max(Math.round(options.headingLevel ?? 2), 1), 5)
  };
}
const heading = (level, id, className, title) => `<h${level} class="${className}" id="${id}">${(0, import_html.esc)(title)}</h${level}>`;
function rowHtml(row, model, prefix) {
  const { entry } = row;
  const { text } = model;
  const named = (template) => (0, import_settings_strings.fillString)(template, { name: entry.name, count: import_settings.PIN_LIMIT });
  const pinReason = row.isHidden ? `${prefix}-pin-hidden` : `${prefix}-pin-limit`;
  const grip = (0, import_html.attrs)({
    type: "button",
    class: "ever-set-grip",
    "data-act": "grip",
    "data-key": `grip:${entry.id}`,
    "aria-label": named(text.reorderName),
    "aria-describedby": `${prefix}-grip-hint`
  });
  const pin = (0, import_html.attrs)({
    type: "button",
    class: "ever-set-pin",
    "data-act": "pin",
    "data-key": `pin:${entry.id}`,
    "aria-pressed": String(row.isPinned),
    "aria-label": named(text.pinName),
    "aria-disabled": row.canPin ? null : "true",
    "aria-describedby": row.canPin ? null : pinReason
  });
  const show = (0, import_html.attrs)({
    type: "button",
    role: "switch",
    class: "ever-set-switch",
    "data-act": "show",
    "data-key": `show:${entry.id}`,
    "aria-checked": String(!row.isHidden),
    "aria-label": named(text.showName),
    "aria-disabled": row.canHide ? null : "true",
    "aria-describedby": row.canHide ? null : `${prefix}-show-current`
  });
  const move = (direction, isPossible) => `<button${(0, import_html.attrs)({
    type: "button",
    class: "ever-set-move",
    "data-act": direction,
    "data-key": `${direction}:${entry.id}`,
    "aria-label": named(direction === "up" ? text.moveUpName : text.moveDownName),
    "aria-disabled": isPossible ? null : "true"
  })}>${import_html.SETTINGS_ICON[direction]}</button>`;
  const details = (0, import_html.attrs)({
    type: "button",
    class: "ever-set-details",
    "data-act": "details",
    "data-key": `details:${entry.id}`,
    "aria-label": named(text.detailsName),
    "aria-haspopup": "dialog"
  });
  const note = entry.isCurrent ? `<span class="ever-set-here">${(0, import_html.esc)(text.youAreHere)}</span>` : entry.chipLabel ? `<span class="ever-set-chip">${(0, import_html.esc)(entry.chipLabel)}</span>` : "";
  return `<li${(0, import_html.attrs)({ class: "ever-set-row", "data-id": entry.id, "data-hidden": row.isHidden })}><button${grip}>${import_html.SETTINGS_ICON.grip}</button>` + (0, import_html.tileHtml)("ever-set-tile", entry, ROW_TILE_SIZE, MARK_WEIGHT, ROW_TILE_SIZE, `${prefix}-m-${entry.id}`) + `<span class="ever-set-text"><span class="ever-set-name">${(0, import_html.esc)(entry.name)}</span> ${note} <span class="ever-set-line">${(0, import_html.esc)(entry.line)}</span></span><span class="ever-set-controls"><button${pin}>${import_html.SETTINGS_ICON.pin}<span>${(0, import_html.esc)(text.pin)}</span></button><button${show}><span class="ever-set-track" aria-hidden="true"><span class="ever-set-knob"></span></span><span>${(0, import_html.esc)(text.show)}</span></button>${move("up", row.canMoveUp)}${move("down", row.canMoveDown)}<button${details}>${(0, import_html.esc)(text.details)}</button></span></li>`;
}
function listHtml(model, options, prefix) {
  const { text, strings, level } = model;
  const groups = ["ever", "more", "yours"].map((group) => ({ group, rows: model.rows.filter((row) => row.list === group) })).filter(({ rows }) => rows.length > 0);
  const titled = groups.filter(({ group }) => group !== "more");
  const lists = groups.map(({ group, rows }) => {
    const titleId = `${prefix}-g-${group}`;
    if (group === "more") {
      return `<ul${(0, import_html.attrs)({ class: "ever-set-list", "data-group": group, "aria-label": strings.moreApps })}>${rows.map((row) => rowHtml(row, model, prefix)).join("")}</ul>`;
    }
    const title = titled.length > 1 ? heading(level + 1, titleId, "ever-set-group", group === "ever" ? strings.everApps : strings.yourApps) : "";
    const label = titled.length > 1 ? titleId : `${prefix}-list-title`;
    return `${title}<ul${(0, import_html.attrs)({ class: "ever-set-list", "data-group": group, "aria-labelledby": label })}>${rows.map((row) => rowHtml(row, model, prefix)).join("")}</ul>`;
  }).join("");
  const hints = `<p hidden id="${prefix}-grip-hint">${(0, import_html.esc)(text.reorderHint)}</p><p hidden id="${prefix}-show-current">${(0, import_html.esc)(text.showCurrent)}</p><p hidden id="${prefix}-pin-hidden">${(0, import_html.esc)(text.pinHidden)}</p><p hidden id="${prefix}-pin-limit">${(0, import_html.esc)((0, import_settings_strings.fillString)(text.pinLimit, { count: import_settings.PIN_LIMIT }))}</p>`;
  const offline = options.status === "offline" ? `<p class="ever-set-note">${(0, import_html.esc)(text.offline)}</p>` : "";
  return `<section class="ever-set-section" data-part="list" aria-labelledby="${prefix}-list-title">${heading(level, `${prefix}-list-title`, "ever-set-title", text.listTitle)}<p class="ever-set-help">${(0, import_html.esc)(text.listHelp)}</p>${offline}${lists}${hints}</section>`;
}
const PLACE_TEXT = {
  sidebar: ["placementSidebar", "placementSidebarLine"],
  header: ["placementHeader", "placementHeaderLine"],
  rail: ["placementRail", "placementRailLine"]
};
function placementHtml(model, prefix) {
  if (model.placements.length < 2) {
    return "";
  }
  const { text, level } = model;
  const choices = model.placements.map((placement) => {
    const [name, line] = PLACE_TEXT[placement];
    const input = (0, import_html.attrs)({
      type: "radio",
      class: "ever-set-radio",
      name: `${prefix}-place`,
      value: placement,
      checked: placement === model.placement,
      "data-key": `place:${placement}`
    });
    return `<label class="ever-set-place"><input${input}><span class="ever-set-place-text"><span class="ever-set-place-name">${(0, import_html.esc)(text[name])}</span> <span class="ever-set-place-line">${(0, import_html.esc)(text[line])}</span></span></label>`;
  }).join("");
  return `<section class="ever-set-section" data-part="placement" aria-labelledby="${prefix}-place-title">${heading(level, `${prefix}-place-title`, "ever-set-title", text.placementTitle)}<p class="ever-set-help" id="${prefix}-place-help">${(0, import_html.esc)(text.placementHelp)}</p><div class="ever-set-places" role="radiogroup" aria-labelledby="${prefix}-place-title" aria-describedby="${prefix}-place-help">${choices}</div></section>`;
}
function addHtml(model, options, prefix) {
  const { text, level } = model;
  const label = `${import_html.ICON.plus}<span>${(0, import_html.esc)(text.addButton)}</span>`;
  const add = model.add.href ? `<a${(0, import_html.attrs)({ class: "ever-set-button", href: model.add.href, "data-act": "add", "data-key": "add" })}>${label}</a>` : `<button${(0, import_html.attrs)({ type: "button", class: "ever-set-button", "data-act": "add", "data-key": "add" })}>${label}</button>`;
  const docsHref = (0, import_links.safeAddress)(options.docsHref);
  const docs = docsHref ? `<a${(0, import_html.attrs)({ class: "ever-set-link", href: docsHref, "data-key": "docs" })}>${(0, import_html.esc)(text.docsLink)}</a>` : "";
  return `<section class="ever-set-section" data-part="add" id="${import_links.SETTINGS_ADD_ANCHOR.slice(1)}" aria-labelledby="${prefix}-add-title">${heading(level, `${prefix}-add-title`, "ever-set-title", text.addTitle)}<p class="ever-set-help">${(0, import_html.esc)(model.add.isPlatform ? text.addTextPlatform : text.addTextHere)}</p><p class="ever-set-actions">${add}${docs}</p></section>`;
}
function resetHtml(model, prefix, isConfirming) {
  const { text, level } = model;
  const canReset = (0, import_prefs.hasPrefs)(model.prefs);
  const actions = isConfirming ? `<span class="ever-set-confirm" id="${prefix}-reset-ask">${(0, import_html.esc)(text.resetConfirm)}</span><button${(0, import_html.attrs)({ type: "button", class: "ever-set-button", "data-act": "reset-yes", "data-key": "reset-yes", "aria-describedby": `${prefix}-reset-ask` })}>${(0, import_html.esc)(text.resetYes)}</button><button${(0, import_html.attrs)({ type: "button", class: "ever-set-button ever-set-quiet", "data-act": "reset-no", "data-key": "reset-no" })}>${(0, import_html.esc)(text.resetNo)}</button>` : `<button${(0, import_html.attrs)({ type: "button", class: "ever-set-button", "data-act": "reset", "data-key": "reset", "aria-disabled": canReset ? null : "true" })}>${(0, import_html.esc)(text.resetButton)}</button>`;
  return `<section class="ever-set-section" data-part="reset" aria-labelledby="${prefix}-reset-title">${heading(level, `${prefix}-reset-title`, "ever-set-title", text.resetTitle)}<p class="ever-set-help">${(0, import_html.esc)(text.resetHelp)}</p><p class="ever-set-actions">${actions}</p></section>`;
}
function bodyHtml(model, options, prefix, isConfirming) {
  return model.parts.map(
    (part) => part === "list" ? listHtml(model, options, prefix) : part === "placement" ? placementHtml(model, prefix) : part === "add" ? addHtml(model, options, prefix) : resetHtml(model, prefix, isConfirming)
  ).join("");
}
function drawerHtml(entry, model, options, prefix) {
  const { text } = model;
  const app = entry.group === "ever" ? options.apps.find((candidate) => candidate.id === entry.id) : void 0;
  const own = entry.group === "yours" ? options.yourApps?.find((candidate) => candidate.id === entry.id) : void 0;
  const about = options.about?.[entry.id] ?? app?.about ?? own?.about ?? "";
  const status = entry.isCurrent ? text.youAreHere : entry.chipLabel ?? (app ? app.status === "beta" ? text.statusBeta : app.status === "soon" ? text.statusSoon : text.statusLive : "");
  const site = app ? (0, import_links.siteLink)(app, options.environment ?? "prod") : void 0;
  const open = entry.href ? `<a${(0, import_html.attrs)({ class: "ever-set-button", href: entry.href, "data-act": "open", "data-id": entry.id })}>${(0, import_html.esc)(text.openApp)}</a>` : "";
  const website = site && site !== entry.href ? `<a${(0, import_html.attrs)({ class: "ever-set-link", href: site })}>${(0, import_html.esc)(text.website)}</a>` : "";
  return '<div class="ever-set-drawer-head">' + (0, import_html.tileHtml)("ever-set-tile", entry, DRAWER_TILE_SIZE, 0.5, DRAWER_TILE_SIZE, `${prefix}-d-${entry.id}`) + `<div class="ever-set-drawer-names"><h2 class="ever-set-drawer-title" id="${prefix}-drawer-title">${(0, import_html.esc)(entry.name)}</h2><p class="ever-set-line">${(0, import_html.esc)(entry.line)}</p></div><button${(0, import_html.attrs)({ type: "button", class: "ever-set-close", "data-act": "close", "aria-label": text.close })}>${import_html.SETTINGS_ICON.close}</button></div>${about ? `<p class="ever-set-about">${(0, import_html.esc)(about)}</p>` : ""}${status ? `<p class="ever-set-status"><span class="ever-set-status-name">${(0, import_html.esc)(text.status)}</span> <span class="ever-set-chip">${(0, import_html.esc)(status)}</span></p>` : ""}${open || website ? `<p class="ever-set-actions">${open}${website}</p>` : ""}`;
}
function shellHtml(body, prefix) {
  return `<div class="ever-set-body">${body}</div><dialog class="ever-set-drawer" aria-labelledby="${prefix}-drawer-title"></dialog><div class="ever-set-live" role="status" aria-live="polite"></div>`;
}
function settingsHtml(options) {
  const prefix = options.idPrefix ?? "ever-set";
  return shellHtml(bodyHtml(resolve(options), options, prefix, false), prefix);
}
function scrollParent(element) {
  for (let node = element.parentElement; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
    const overflow = getComputedStyle(node).overflowY;
    if ((overflow === "auto" || overflow === "scroll") && node.scrollHeight > node.clientHeight) {
      return node;
    }
  }
  return null;
}
function mountSettings(host, initial) {
  const prefix = initial.idPrefix ?? (0, import_html.nextBlockId)("set");
  let options = initial;
  let model = resolve(options);
  let isConfirming = false;
  let drawn = "";
  let isDragging = false;
  let isStale = false;
  let endDrag = null;
  host.classList.add("ever-set");
  if (!host.querySelector(":scope > .ever-set-body")) {
    host.innerHTML = shellHtml("", prefix);
  } else {
    drawn = host.querySelector(":scope > .ever-set-body")?.innerHTML ?? "";
  }
  const body = host.querySelector(":scope > .ever-set-body");
  const drawer = host.querySelector(":scope > .ever-set-drawer");
  const live = host.querySelector(":scope > .ever-set-live");
  const announce = (message) => {
    live.textContent = "";
    requestAnimationFrame(() => {
      live.textContent = message;
    });
  };
  const draw = (focusKey) => {
    if (isDragging) {
      isStale = true;
      return;
    }
    if (options.theme) {
      host.setAttribute("data-theme", options.theme);
    } else {
      host.removeAttribute("data-theme");
    }
    const html = bodyHtml(model, options, prefix, isConfirming);
    if (html !== drawn) {
      const active = document.activeElement;
      const key = focusKey ?? (active instanceof HTMLElement && body.contains(active) ? active.getAttribute("data-key") : null);
      body.innerHTML = html;
      drawn = html;
      if (key) {
        body.querySelector(`[data-key="${key.replace(/["\\]/g, "\\$&")}"]`)?.focus({ preventScroll: true });
      }
    } else if (focusKey) {
      body.querySelector(`[data-key="${focusKey}"]`)?.focus({ preventScroll: true });
    }
  };
  const change = (make, what) => options.onChange?.(make, what);
  const rowOf = (id) => model.rows.find((row) => row.entry.id === id);
  const announceMove = (id, position) => {
    const row = rowOf(id);
    if (row) {
      announce((0, import_settings_strings.fillString)(model.text.moved, { name: row.entry.name, position, count: row.groupSize }));
    }
  };
  const moveBy = (id, delta) => {
    const row = rowOf(id);
    if (!row || (delta < 0 ? !row.canMoveUp : !row.canMoveDown)) {
      return;
    }
    const { entries } = model;
    announceMove(id, row.position + delta);
    change((prefs) => (0, import_settings.moveEntryBy)(prefs, id, delta, entries), { kind: "move", id });
  };
  const openDrawer = (id) => {
    const entry = model.entries.find((candidate) => candidate.id === id);
    if (!entry) {
      return;
    }
    drawer.innerHTML = drawerHtml(entry, model, options, prefix);
    if (typeof drawer.showModal === "function" && !drawer.open) {
      drawer.showModal();
    }
  };
  const onClick = (event) => {
    const control = event.target instanceof Element ? event.target.closest("[data-act]") : null;
    if (!control || !host.contains(control)) {
      return;
    }
    const act = control.getAttribute("data-act");
    const id = control.closest("[data-id]")?.getAttribute("data-id") ?? "";
    const row = rowOf(id);
    const { entries, text } = model;
    if (act === "add" || act === "open") {
      const href = control.getAttribute("href") ?? "";
      const entry = act === "open" ? model.entries.find((candidate) => candidate.id === id) : void 0;
      options.onNavigate?.(act === "add" ? { kind: "add", href } : { kind: "app", href, id, ...entry ? { entry } : {} }, event);
      return;
    }
    if (act === "close") {
      drawer.close();
      return;
    }
    if (act === "reset") {
      if ((0, import_prefs.hasPrefs)(model.prefs)) {
        isConfirming = true;
        draw("reset-no");
      }
      return;
    }
    if (act === "reset-no" || act === "reset-yes") {
      isConfirming = false;
      if (act === "reset-yes") {
        announce(text.resetDone);
        if (options.onReset) {
          options.onReset();
        } else {
          change(import_settings.resetPrefs, { kind: "reset" });
        }
      }
      draw("reset");
      return;
    }
    if (!row) {
      return;
    }
    if (act === "show") {
      if (row.canHide) {
        change((prefs) => (0, import_settings.setHidden)(prefs, id, !row.isHidden, entries), { kind: "show", id });
      } else {
        announce(text.showCurrent);
      }
    } else if (act === "pin") {
      if (row.canPin) {
        change((prefs) => (0, import_settings.setPinned)(prefs, id, !row.isPinned, entries), { kind: "pin", id });
      } else {
        announce(row.isHidden ? text.pinHidden : (0, import_settings_strings.fillString)(text.pinLimit, { count: import_settings.PIN_LIMIT }));
      }
    } else if (act === "up" || act === "down") {
      moveBy(id, act === "up" ? -1 : 1);
    } else if (act === "details") {
      openDrawer(id);
    }
  };
  const onKeyDown = (event) => {
    const grip = event.target instanceof Element ? event.target.closest('[data-act="grip"]') : null;
    if (!grip) {
      return;
    }
    if (event.key === "Escape" && isDragging) {
      endDrag?.(false);
      return;
    }
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      moveBy(grip.closest("[data-id]")?.getAttribute("data-id") ?? "", event.key === "ArrowUp" ? -1 : 1);
    }
  };
  const onInput = (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== "radio" || !input.checked) {
      return;
    }
    const placement = model.placements.find((candidate) => candidate === input.value);
    if (placement) {
      change((prefs) => (0, import_settings.setPlacement)(prefs, placement), { kind: "placement" });
    }
  };
  const onPointerDown = (event) => {
    const grip = event.target instanceof Element ? event.target.closest('[data-act="grip"]') : null;
    const row = grip?.closest(".ever-set-row");
    const list = row?.parentElement;
    if (!grip || !row || !list || isDragging || event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    const rows = Array.from(list.children);
    const from = rows.indexOf(row);
    const tops = rows.map((item) => item.offsetTop);
    const heights = rows.map((item) => item.offsetHeight);
    const last = rows.length - 1;
    const gap = last > 0 ? (tops[1] ?? 0) - (tops[0] ?? 0) - (heights[0] ?? 0) : 0;
    const span = (heights[from] ?? 0) + gap;
    const id = row.getAttribute("data-id") ?? "";
    const scroller = scrollParent(list);
    const startInList = event.clientY - list.getBoundingClientRect().top;
    let pointerY = event.clientY;
    let to = from;
    let frame = 0;
    event.preventDefault();
    grip.focus({ preventScroll: true });
    grip.setPointerCapture?.(event.pointerId);
    isDragging = true;
    row.setAttribute("data-dragging", "");
    list.setAttribute("data-sorting", "");
    const apply = () => {
      const wanted = pointerY - list.getBoundingClientRect().top - startInList;
      const lowest = (tops[0] ?? 0) - (tops[from] ?? 0);
      const highest = (tops[last] ?? 0) + (heights[last] ?? 0) - (heights[from] ?? 0) - (tops[from] ?? 0);
      const offset = Math.min(Math.max(wanted, lowest), highest);
      const middle = (tops[from] ?? 0) + offset + (heights[from] ?? 0) / 2;
      to = from;
      rows.forEach((_, index) => {
        const itsMiddle = (tops[index] ?? 0) + (heights[index] ?? 0) / 2;
        if (index > from && middle >= itsMiddle) {
          to = Math.max(to, index);
        } else if (index < from && middle <= itsMiddle) {
          to = Math.min(to, index);
        }
      });
      if (wanted <= lowest) {
        to = 0;
      } else if (wanted >= highest) {
        to = last;
      }
      rows.forEach((item, index) => {
        if (index === from) {
          item.style.transform = `translateY(${offset}px)`;
        } else if (index > from && index <= to) {
          item.style.transform = `translateY(${-span}px)`;
        } else if (index < from && index >= to) {
          item.style.transform = `translateY(${span}px)`;
        } else {
          item.style.transform = "";
        }
      });
    };
    const tick = () => {
      const bounds = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
      const step = pointerY < bounds.top + EDGE_SCROLL_ZONE ? -EDGE_SCROLL_STEP : pointerY > bounds.bottom - EDGE_SCROLL_ZONE ? EDGE_SCROLL_STEP : 0;
      if (step !== 0) {
        (scroller ?? window).scrollBy(0, step);
        apply();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const onMove = (moveEvent) => {
      pointerY = moveEvent.clientY;
      apply();
    };
    const finish = (isCommitted) => {
      cancelAnimationFrame(frame);
      grip.removeEventListener("pointermove", onMove);
      grip.removeEventListener("pointerup", onUp);
      grip.removeEventListener("pointercancel", onCancel);
      grip.releasePointerCapture?.(event.pointerId);
      for (const item of rows) {
        item.style.transform = "";
      }
      row.removeAttribute("data-dragging");
      list.removeAttribute("data-sorting");
      isDragging = false;
      endDrag = null;
      if (isCommitted && to !== from) {
        const { entries } = model;
        announceMove(id, to + 1);
        change((prefs) => (0, import_settings.moveEntry)(prefs, id, to + 1, entries), { kind: "move", id });
      }
      if (isStale) {
        isStale = false;
        draw();
      }
    };
    const onUp = () => finish(true);
    const onCancel = () => finish(false);
    endDrag = finish;
    grip.addEventListener("pointermove", onMove);
    grip.addEventListener("pointerup", onUp);
    grip.addEventListener("pointercancel", onCancel);
  };
  const onDrawerClick = (event) => {
    if (event.target === drawer) {
      drawer.close();
    }
  };
  host.addEventListener("click", onClick);
  host.addEventListener("keydown", onKeyDown);
  host.addEventListener("change", onInput);
  host.addEventListener("pointerdown", onPointerDown);
  drawer.addEventListener("click", onDrawerClick);
  draw();
  if (location.hash === "#add-an-app") {
    host.querySelector("#add-an-app")?.scrollIntoView({ block: "start" });
  }
  return {
    update(next) {
      options = next;
      model = resolve(options);
      draw();
    },
    destroy() {
      endDrag?.(false);
      host.removeEventListener("click", onClick);
      host.removeEventListener("keydown", onKeyDown);
      host.removeEventListener("change", onInput);
      host.removeEventListener("pointerdown", onPointerDown);
      drawer.removeEventListener("click", onDrawerClick);
      if (drawer.open) {
        drawer.close();
      }
      host.classList.remove("ever-set");
      host.replaceChildren();
    }
  };
}
