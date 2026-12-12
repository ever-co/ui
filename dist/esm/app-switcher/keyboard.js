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
function moveInSections(key, index, sizes, columns) {
  const filled = sizes.filter((size2) => size2 > 0);
  const count = filled.reduce((sum, size2) => sum + size2, 0);
  if (count <= 0) {
    return -1;
  }
  if (key === "Home") {
    return 0;
  }
  if (key === "End") {
    return count - 1;
  }
  const width = Math.max(1, columns);
  let start = 0;
  let section = 0;
  while (section < filled.length - 1 && index >= start + (filled[section] ?? 0)) {
    start += filled[section] ?? 0;
    section += 1;
  }
  const size = filled[section] ?? 0;
  const offset = Math.min(Math.max(index - start, 0), size - 1);
  const column = offset % width;
  switch (key) {
    case "ArrowLeft":
      return column > 0 ? start + offset - 1 : start + offset;
    case "ArrowRight":
      return column < width - 1 && offset + 1 < size ? start + offset + 1 : start + offset;
    case "ArrowDown": {
      if (offset + width < size) {
        return start + offset + width;
      }
      const next = filled[section + 1];
      if (next === void 0) {
        return start + offset;
      }
      return start + size + Math.min(column, next - 1);
    }
    case "ArrowUp": {
      if (offset - width >= 0) {
        return start + offset - width;
      }
      const previous = filled[section - 1];
      if (previous === void 0) {
        return start + offset;
      }
      const lastRow = Math.floor((previous - 1) / width) * width;
      return start - previous + Math.min(lastRow + column, previous - 1);
    }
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
  moveInSections,
  typeaheadIndex
};
