const GRID_KEYS = /* @__PURE__ */ new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"]);
function isGridKey(key) {
  return GRID_KEYS.has(key);
}
function moveInGrid(key, index, count, columns) {
  if (count <= 0) {
    return -1;
  }
  const width = Math.max(1, columns);
  const column = index % width;
  switch (key) {
    case "ArrowLeft":
      return column > 0 ? index - 1 : index;
    case "ArrowRight":
      return column < width - 1 && index + 1 < count ? index + 1 : index;
    case "ArrowUp":
      return index - width >= 0 ? index - width : index;
    case "ArrowDown":
      return index + width < count ? index + width : index;
    case "Home":
      return 0;
    case "End":
      return count - 1;
  }
}
function isTypeaheadKey(event) {
  return event.key.length === 1 && /[\p{L}\p{N}]/u.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey;
}
function typeaheadIndex(letter, index, names) {
  const wanted = letter.toLocaleLowerCase();
  for (let step = 1; step <= names.length; step += 1) {
    const candidate = (index + step) % names.length;
    if (names[candidate]?.toLocaleLowerCase().startsWith(wanted)) {
      return candidate;
    }
  }
  return index;
}
function countColumns(tops) {
  const first = tops[0];
  if (first === void 0) {
    return 1;
  }
  let columns = 0;
  for (const top of tops) {
    if (Math.abs(top - first) > 1) {
      break;
    }
    columns += 1;
  }
  return Math.max(1, columns);
}
export {
  countColumns,
  isGridKey,
  isTypeaheadKey,
  moveInGrid,
  typeaheadIndex
};
