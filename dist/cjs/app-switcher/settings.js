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
  PIN_LIMIT: () => PIN_LIMIT,
  moveEntry: () => moveEntry,
  moveEntryBy: () => moveEntryBy,
  resetPrefs: () => resetPrefs,
  setHidden: () => setHidden,
  setPinned: () => setPinned,
  setPlacement: () => setPlacement,
  settingsRows: () => settingsRows
});
module.exports = __toCommonJS(settings_exports);
var import_prefs = require("./prefs.js");
var import_sections = require("./sections.js");
const PIN_LIMIT = 6;
function arrangeAll(entries, prefs) {
  const rank = new Map((prefs?.order ?? []).map((id, index) => [id, index]));
  const place = new Map(entries.map((entry, index) => [entry.id, index]));
  const rankOf = (entry) => rank.get(entry.id) ?? rank.size + (place.get(entry.id) ?? 0);
  const lists = ["ever", "more", "yours"];
  return [...entries].sort((a, b) => lists.indexOf((0, import_sections.listOf)(a)) - lists.indexOf((0, import_sections.listOf)(b)) || rankOf(a) - rankOf(b));
}
function settingsRows(entries, prefs) {
  const hidden = new Set(prefs?.hidden ?? []);
  const pinned = new Set(prefs?.pinned ?? []);
  const arranged = arrangeAll(entries, prefs);
  const known = new Set(arranged.map((entry) => entry.id));
  const pinnedCount = [...pinned].filter((id) => known.has(id)).length;
  const sizes = { ever: 0, more: 0, yours: 0 };
  for (const entry of arranged) {
    sizes[(0, import_sections.listOf)(entry)] += 1;
  }
  const seen = { ever: 0, more: 0, yours: 0 };
  return arranged.map((entry) => {
    const list = (0, import_sections.listOf)(entry);
    seen[list] += 1;
    const position = seen[list];
    const groupSize = sizes[list];
    const isHidden = !entry.isCurrent && hidden.has(entry.id);
    const isPinned = pinned.has(entry.id);
    return {
      entry,
      isHidden,
      isPinned,
      canHide: !entry.isCurrent,
      canPin: isPinned || !isHidden && pinnedCount < PIN_LIMIT,
      canMoveUp: position > 1,
      canMoveDown: position < groupSize,
      list,
      position,
      groupSize
    };
  });
}
function unknownIds(ids, known) {
  return ids.filter((id) => !known.has(id));
}
function setHidden(prefs, id, isHidden, entries) {
  const entry = entries.find((candidate) => candidate.id === id);
  if (!entry || isHidden && entry.isCurrent || prefs.hidden.includes(id) === isHidden) {
    return prefs;
  }
  return { ...prefs, hidden: isHidden ? [...prefs.hidden, id] : prefs.hidden.filter((item) => item !== id) };
}
function setPinned(prefs, id, isPinned, entries) {
  const arranged = arrangeAll(entries, prefs).map((entry) => entry.id);
  const known = new Set(arranged);
  if (!known.has(id) || prefs.pinned.includes(id) === isPinned) {
    return prefs;
  }
  const wanted = new Set(prefs.pinned.filter((item) => known.has(item)));
  if (isPinned) {
    if (wanted.size >= PIN_LIMIT) {
      return prefs;
    }
    wanted.add(id);
  } else {
    wanted.delete(id);
  }
  return { ...prefs, pinned: [...arranged.filter((item) => wanted.has(item)), ...unknownIds(prefs.pinned, known)] };
}
function moveEntry(prefs, id, toPosition, entries) {
  const arranged = arrangeAll(entries, prefs);
  const moving = arranged.find((entry) => entry.id === id);
  if (!moving) {
    return prefs;
  }
  const group = arranged.filter((entry) => (0, import_sections.listOf)(entry) === (0, import_sections.listOf)(moving));
  const from = group.indexOf(moving);
  const to = Math.min(Math.max(Math.round(toPosition), 1), group.length) - 1;
  if (from === to) {
    return prefs;
  }
  group.splice(from, 1);
  group.splice(to, 0, moving);
  const order = ["ever", "more", "yours"].flatMap((list) => list === (0, import_sections.listOf)(moving) ? group : arranged.filter((entry) => (0, import_sections.listOf)(entry) === list)).map((entry) => entry.id);
  const known = new Set(order);
  const pinnedNow = new Set(prefs.pinned);
  return {
    ...prefs,
    order: [...order, ...unknownIds(prefs.order, known)],
    pinned: [...order.filter((item) => pinnedNow.has(item)), ...unknownIds(prefs.pinned, known)]
  };
}
function moveEntryBy(prefs, id, delta, entries) {
  const row = settingsRows(entries, prefs).find((candidate) => candidate.entry.id === id);
  return row ? moveEntry(prefs, id, row.position + delta, entries) : prefs;
}
function setPlacement(prefs, placement) {
  if (prefs.placement === placement) {
    return prefs;
  }
  const next = { ...prefs };
  if (placement) {
    next.placement = placement;
  } else {
    delete next.placement;
  }
  return next;
}
function resetPrefs(prefs) {
  return { ...import_prefs.EMPTY_PREFS, hidden: [], pinned: [], order: [], version: prefs.version };
}
