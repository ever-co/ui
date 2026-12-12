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
var prefs_connect_exports = {};
__export(prefs_connect_exports, {
  connectLater: () => connectLater,
  connectOfferKey: () => connectOfferKey,
  mergeOnConnect: () => mergeOnConnect
});
module.exports = __toCommonJS(prefs_connect_exports);
var import_prefs = require("./prefs.js");
const FIELDS = ["hidden", "pinned", "order", "placement"];
function isSet(prefs, field) {
  if (!prefs) {
    return false;
  }
  return field === "placement" ? prefs.placement !== void 0 : prefs[field].length > 0;
}
function mergeOnConnect(own, account) {
  const base = account ? { ...account, hidden: [...account.hidden], pinned: [...account.pinned], order: [...account.order] } : { ...import_prefs.EMPTY_PREFS, hidden: [], pinned: [], order: [] };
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
  const memory = (0, import_prefs.tolerantStorage)(options.memory);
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
  if (!(0, import_prefs.hasPrefs)(own) || merge.taken.length === 0) {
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
      if (!(error instanceof import_prefs.PrefsConflictError) || attempt > 0) {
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
