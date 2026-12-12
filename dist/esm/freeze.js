function deepFreeze(value) {
  for (const inner of Object.values(value)) {
    if (inner && typeof inner === "object") {
      deepFreeze(inner);
    }
  }
  return Object.freeze(value);
}
export {
  deepFreeze
};
