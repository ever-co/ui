import { SWITCHER_STRINGS_EN } from "./strings.js";
function arrangeEntries(entries, prefs) {
  const hidden = new Set(prefs?.hidden ?? []);
  const visible = entries.filter((entry) => entry.isCurrent || !hidden.has(entry.id));
  const rank = new Map((prefs?.order ?? []).map((id, index) => [id, index]));
  if (rank.size === 0) {
    return visible;
  }
  const position = new Map(visible.map((entry, index) => [entry.id, index]));
  const rankOf = (entry) => rank.get(entry.id) ?? rank.size + (position.get(entry.id) ?? 0);
  return [...visible].sort((a, b) => rankOf(a) - rankOf(b));
}
function splitPinned(arranged, prefs) {
  const byId = new Map(arranged.map((entry) => [entry.id, entry]));
  const pinned = [];
  for (const id of prefs?.pinned ?? []) {
    const entry = byId.get(id);
    if (entry && !pinned.includes(entry)) {
      pinned.push(entry);
    }
  }
  const pinnedIds = new Set(pinned.map((entry) => entry.id));
  return { pinned, rest: arranged.filter((entry) => !pinnedIds.has(entry.id)) };
}
function listOf(entry) {
  return entry.group === "yours" ? "yours" : entry.more ? "more" : "ever";
}
function resolveSections(options) {
  const strings = { ...SWITCHER_STRINGS_EN, ...options.strings };
  const isSite = (options.context ?? "site") === "site";
  const arranged = isSite ? { pinned: [], rest: [...options.entries] } : splitPinned(arrangeEntries(options.entries, options.prefs), options.prefs);
  const of = (list) => arranged.rest.filter((entry) => listOf(entry) === list);
  const titled = [
    { id: "pinned", title: strings.pinned, entries: arranged.pinned },
    { id: "ever", title: strings.everApps, entries: of("ever") },
    { id: "yours", title: strings.yourApps, entries: of("yours") }
  ].filter((section) => section.entries.length > 0);
  const hasHeadings = titled.length > 1;
  const sections = titled.map(
    (section) => hasHeadings ? section : { id: isSite ? "all" : section.id, entries: section.entries }
  );
  const more = of("more");
  if (more.length > 0) {
    const at = sections.findIndex((section) => section.id === "yours");
    sections.splice(at < 0 ? sections.length : at, 0, { id: "more", label: strings.moreApps, entries: more });
  }
  return sections;
}
function resolveRailZones(entries, prefs) {
  const { pinned, rest } = splitPinned(arrangeEntries(entries, prefs), prefs);
  const current = rest.find((entry) => entry.isCurrent);
  const others = rest.filter((entry) => entry !== current);
  const of = (list) => others.filter((entry) => listOf(entry) === list);
  return {
    top: current ? [current, ...pinned] : pinned,
    rest: [...of("ever"), ...of("more"), ...of("yours")]
  };
}
export {
  arrangeEntries,
  listOf,
  resolveRailZones,
  resolveSections,
  splitPinned
};
