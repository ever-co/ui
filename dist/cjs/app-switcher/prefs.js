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
var prefs_exports = {};
__export(prefs_exports, {
  ANONYMOUS_USER: () => ANONYMOUS_USER,
  EMPTY_PREFS: () => EMPTY_PREFS,
  PrefsConflictError: () => PrefsConflictError,
  createAccountPrefsStore: () => createAccountPrefsStore,
  createBrowserPrefsStore: () => createBrowserPrefsStore,
  createMirroredPrefsStore: () => createMirroredPrefsStore,
  createStandalonePrefsStore: () => createStandalonePrefsStore,
  hasPrefs: () => hasPrefs,
  prefsKey: () => prefsKey,
  sanitizePrefs: () => sanitizePrefs,
  tolerantStorage: () => tolerantStorage
});
module.exports = __toCommonJS(prefs_exports);
class PrefsConflictError extends Error {
  constructor(stored = null) {
    super("Launcher preferences changed elsewhere: read them again before writing.");
    this.name = "PrefsConflictError";
    this.stored = stored;
  }
}
const EMPTY_PREFS = { version: 0, hidden: [], pinned: [], order: [] };
const ANONYMOUS_USER = "anon";
function prefsKey(userId) {
  return `ever-launcher:${userId || ANONYMOUS_USER}`;
}
function uniqueStrings(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return [...new Set(value.filter((item) => typeof item === "string" && item.length > 0))];
}
function sanitizePrefs(value) {
  if (!value || typeof value !== "object") {
    return null;
  }
  const raw = value;
  const version = typeof raw.version === "number" && Number.isInteger(raw.version) && raw.version >= 0 ? raw.version : 0;
  const prefs = {
    version,
    hidden: uniqueStrings(raw.hidden),
    pinned: uniqueStrings(raw.pinned),
    order: uniqueStrings(raw.order)
  };
  if (raw.placement === "sidebar" || raw.placement === "header" || raw.placement === "rail") {
    prefs.placement = raw.placement;
  }
  return prefs;
}
function hasPrefs(prefs) {
  return !!prefs && (prefs.hidden.length > 0 || prefs.pinned.length > 0 || prefs.order.length > 0 || prefs.placement !== void 0);
}
function tolerantStorage(storage) {
  const memory = /* @__PURE__ */ new Map();
  const real = () => {
    try {
      return storage ?? (typeof window === "undefined" ? null : window.localStorage);
    } catch {
      return null;
    }
  };
  return {
    getItem(key) {
      const kept = memory.get(key);
      if (kept !== void 0) {
        return kept;
      }
      try {
        return real()?.getItem(key) ?? null;
      } catch {
        return null;
      }
    },
    setItem(key, value) {
      try {
        const target = real();
        if (target) {
          target.setItem(key, value);
          memory.delete(key);
          return;
        }
      } catch {
      }
      memory.set(key, value);
    },
    removeItem(key) {
      memory.delete(key);
      try {
        real()?.removeItem?.(key);
      } catch {
      }
    }
  };
}
function createBrowserPrefsStore(storage) {
  const box = tolerantStorage(storage);
  const peek = (userId) => {
    const text = box.getItem(prefsKey(userId));
    if (text === null) {
      return null;
    }
    try {
      return sanitizePrefs(JSON.parse(text));
    } catch {
      return null;
    }
  };
  const put = (userId, prefs) => {
    box.setItem(prefsKey(userId), JSON.stringify(sanitizePrefs(prefs) ?? EMPTY_PREFS));
  };
  return {
    mode: "browser",
    peek,
    put,
    remove: (userId) => box.removeItem(prefsKey(userId)),
    async read(userId) {
      return peek(userId);
    },
    async write(userId, next, baseVersion) {
      const stored = peek(userId);
      if ((stored?.version ?? 0) !== baseVersion) {
        throw new PrefsConflictError(stored);
      }
      const clean = { ...sanitizePrefs(next) ?? EMPTY_PREFS, version: baseVersion + 1 };
      put(userId, clean);
      return clean;
    }
  };
}
function isConflict(error) {
  if (error instanceof PrefsConflictError) {
    return true;
  }
  if (!error || typeof error !== "object") {
    return false;
  }
  const raw = error;
  const status = raw.status ?? raw.statusCode;
  return status === 409 || status === 412 || raw.code === "conflict" || raw.code === "version_conflict" || raw.code === "stale_version" || raw.name === "PrefsConflictError";
}
function createHostPrefsStore(mode, transport) {
  const person = (userId) => {
    if (!userId || userId === ANONYMOUS_USER) {
      throw new Error(`The ${mode} store keeps a signed-in person's set: a signed-out visitor has none there.`);
    }
    return userId;
  };
  return {
    mode,
    async read(userId) {
      return sanitizePrefs(await transport.read(person(userId)));
    },
    async write(userId, next, baseVersion) {
      const clean = { ...sanitizePrefs(next) ?? EMPTY_PREFS, version: baseVersion };
      let stored;
      try {
        stored = await transport.write(person(userId), clean, baseVersion);
      } catch (error) {
        if (isConflict(error)) {
          const held = error;
          throw new PrefsConflictError(sanitizePrefs(held.stored ?? held.current ?? null));
        }
        throw error;
      }
      return sanitizePrefs(stored) ?? { ...clean, version: baseVersion + 1 };
    }
  };
}
function createAccountPrefsStore(transport) {
  return createHostPrefsStore("account", transport);
}
function createStandalonePrefsStore(transport) {
  return createHostPrefsStore("standalone", transport);
}
function createMirroredPrefsStore(primary, mirror) {
  return {
    mode: primary.mode,
    read: (userId) => primary.read(userId),
    async write(userId, next, baseVersion) {
      const stored = await primary.write(userId, next, baseVersion);
      try {
        const copy = await mirror.read(userId);
        await mirror.write(userId, stored, copy?.version ?? 0);
      } catch {
      }
      return stored;
    }
  };
}
