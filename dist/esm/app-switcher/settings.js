import { EMPTY_PREFS } from "./prefs.js";
import { listOf } from "./sections.js";
const PIN_LIMIT = 6;
function arrangeAll(entries, prefs) {
  const rank = new Map((prefs?.order ?? []).map((id, index) => [id, index]));
  const place = new Map(entries.map((entry, index) => [entry.id, index]));
  const rankOf = (entry) => rank.get(entry.id) ?? rank.size + (place.get(entry.id) ?? 0);
  const lists = ["ever", "more", "yours"];
  return [...entries].sort((a, b) => lists.indexOf(listOf(a)) - lists.indexOf(listOf(b)) || rankOf(a) - rankOf(b));
}
function settingsRows(entries, prefs) {
  const hidden = new Set(prefs?.hidden ?? []);
  const pinned = new Set(prefs?.pinned ?? []);
  const arranged = arrangeAll(entries, prefs);
  const known = new Set(arranged.map((entry) => entry.id));
  const pinnedCount = [...pinned].filter((id) => known.has(id)).length;
  const sizes = { ever: 0, more: 0, yours: 0 };
  for (const entry of arranged) {
    sizes[listOf(entry)] += 1;
  }
  const seen = { ever: 0, more: 0, yours: 0 };
  return arranged.map((entry) => {
    const list = listOf(entry);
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
  const group = arranged.filter((entry) => listOf(entry) === listOf(moving));
  const from = group.indexOf(moving);
  const to = Math.min(Math.max(Math.round(toPosition), 1), group.length) - 1;
  if (from === to) {
    return prefs;
  }
  group.splice(from, 1);
  group.splice(to, 0, moving);
  const order = ["ever", "more", "yours"].flatMap((list) => list === listOf(moving) ? group : arranged.filter((entry) => listOf(entry) === list)).map((entry) => entry.id);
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
  return { ...EMPTY_PREFS, hidden: [], pinned: [], order: [], version: prefs.version };
}
export {
  PIN_LIMIT,
  moveEntry,
  moveEntryBy,
  resetPrefs,
  setHidden,
  setPinned,
  setPlacement,
  settingsRows
};
