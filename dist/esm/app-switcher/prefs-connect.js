import {
  EMPTY_PREFS,
  hasPrefs,
  PrefsConflictError,
  tolerantStorage
} from "./prefs.js";
const FIELDS = ["hidden", "pinned", "order", "placement"];
function isSet(prefs, field) {
  if (!prefs) {
    return false;
  }
  return field === "placement" ? prefs.placement !== void 0 : prefs[field].length > 0;
}
function mergeOnConnect(own, account) {
  const base = account ? { ...account, hidden: [...account.hidden], pinned: [...account.pinned], order: [...account.order] } : { ...EMPTY_PREFS, hidden: [], pinned: [], order: [] };
  const taken = [];
  if (own) {
    for (const field of FIELDS) {
      if (isSet(account, field) || !isSet(own, field)) {
        continue;
      }
      if (field === "placement") {
        base.placement = own.placement;
      } else {
        base[field] = [...own[field]];
      }
      taken.push(field);
    }
  }
  return { prefs: base, taken };
}
function connectOfferKey(userId) {
  return `ever-launcher-connect:${userId}`;
}
async function connectLater(options) {
  const memory = tolerantStorage(options.memory);
  const key = connectOfferKey(options.userId);
  if (memory.getItem(key) !== null) {
    return { outcome: "asked-before" };
  }
  let own;
  let account;
  try {
    [own, account] = await Promise.all([options.standalone.read(options.userId), options.account.read(options.userId)]);
  } catch {
    return { outcome: "unreachable" };
  }
  let merge = mergeOnConnect(own, account);
  if (!hasPrefs(own) || merge.taken.length === 0) {
    memory.setItem(key, "nothing");
    return { outcome: "nothing-to-merge" };
  }
  const isWanted = await options.confirm(merge);
  if (!isWanted) {
    memory.setItem(key, "declined");
    return { outcome: "declined" };
  }
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const stored = await options.account.write(options.userId, merge.prefs, merge.prefs.version);
      memory.setItem(key, "merged");
      return { outcome: "merged", prefs: stored };
    } catch (error) {
      if (!(error instanceof PrefsConflictError) || attempt > 0) {
        return { outcome: "unreachable" };
      }
      try {
        merge = mergeOnConnect(own, error.stored ?? await options.account.read(options.userId));
      } catch {
        return { outcome: "unreachable" };
      }
      if (merge.taken.length === 0) {
        memory.setItem(key, "nothing");
        return { outcome: "nothing-to-merge" };
      }
    }
  }
  return { outcome: "unreachable" };
}
export {
  connectLater,
  connectOfferKey,
  mergeOnConnect
};
