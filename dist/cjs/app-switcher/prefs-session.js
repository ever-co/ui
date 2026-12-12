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
var prefs_session_exports = {};
__export(prefs_session_exports, {
  createPrefsSession: () => createPrefsSession
});
module.exports = __toCommonJS(prefs_session_exports);
var import_prefs = require("./prefs.js");
const MAX_CONFLICT_RETRIES = 3;
function createPrefsSession(options = {}) {
  const userId = options.userId || import_prefs.ANONYMOUS_USER;
  const browser = options.browser === null ? null : options.browser ?? (0, import_prefs.createBrowserPrefsStore)();
  const backend = userId === import_prefs.ANONYMOUS_USER ? null : options.store ?? null;
  const listeners = /* @__PURE__ */ new Set();
  const pending = [];
  let confirmed = browser?.peek(userId) ?? import_prefs.EMPTY_PREFS;
  let status = "idle";
  let isBackendRead = false;
  let loading = null;
  let chain = Promise.resolve();
  let isDisposed = false;
  const apply = (change, base) => ({
    ...(0, import_prefs.sanitizePrefs)(change(base)) ?? import_prefs.EMPTY_PREFS,
    version: base.version
  });
  const view = () => pending.reduce((prefs, change) => apply(change, prefs), confirmed);
  const says = (prefs) => JSON.stringify([prefs.hidden, prefs.pinned, prefs.order, prefs.placement ?? null]);
  const mode = () => backend && status !== "offline" ? backend.mode : "browser";
  const takeSnapshot = () => ({ prefs: view(), status, mode: mode() });
  let snapshot = takeSnapshot();
  const publish = () => {
    snapshot = takeSnapshot();
    if (!isDisposed) {
      for (const listener of [...listeners]) {
        listener();
      }
    }
  };
  const adoptAnonymous = async () => {
    const anonymous = browser?.peek(import_prefs.ANONYMOUS_USER);
    if (!backend || !browser || !(0, import_prefs.hasPrefs)(anonymous)) {
      return null;
    }
    try {
      const stored = await backend.write(userId, { ...anonymous, version: 0 }, 0);
      browser.remove(import_prefs.ANONYMOUS_USER);
      return stored;
    } catch (error) {
      if (error instanceof import_prefs.PrefsConflictError) {
        return error.stored ?? await backend.read(userId);
      }
      options.onError?.(error);
      return null;
    }
  };
  const load = () => {
    if (loading) {
      return loading;
    }
    status = "loading";
    publish();
    const run = async () => {
      if (!backend) {
        confirmed = browser?.peek(userId) ?? import_prefs.EMPTY_PREFS;
        status = "ready";
      } else {
        try {
          let stored = await backend.read(userId);
          isBackendRead = true;
          if (!stored || stored.version === 0) {
            stored = await adoptAnonymous() ?? stored;
          }
          confirmed = stored ?? import_prefs.EMPTY_PREFS;
          browser?.put(userId, confirmed);
          status = "ready";
        } catch (error) {
          isBackendRead = false;
          status = "offline";
          confirmed = browser?.peek(userId) ?? confirmed;
          options.onError?.(error);
        }
      }
      loading = null;
      publish();
      return view();
    };
    loading = run();
    return loading;
  };
  const store = async (change) => {
    if (backend && isBackendRead) {
      let base2 = confirmed;
      for (let attempt = 0; ; attempt += 1) {
        const next2 = apply(change, base2);
        if (says(next2) === says(base2)) {
          return base2;
        }
        try {
          const stored = await backend.write(userId, next2, base2.version);
          browser?.put(userId, stored);
          return stored;
        } catch (error) {
          if (!(error instanceof import_prefs.PrefsConflictError) || attempt >= MAX_CONFLICT_RETRIES) {
            throw error;
          }
          base2 = error.stored ?? await backend.read(userId) ?? import_prefs.EMPTY_PREFS;
        }
      }
    }
    const base = browser?.peek(userId) ?? confirmed;
    const changed = apply(change, base);
    if (says(changed) === says(base)) {
      return base;
    }
    const next = { ...changed, version: base.version + 1 };
    browser?.put(userId, next);
    return next;
  };
  const update = (change) => {
    pending.push(change);
    publish();
    const result = chain.then(async () => {
      try {
        if (status === "idle" || status === "loading") {
          await load();
        }
        confirmed = await store(change);
      } catch (error) {
        options.onError?.(error);
        throw error;
      } finally {
        pending.splice(pending.indexOf(change), 1);
        publish();
      }
      return view();
    });
    chain = result.catch(() => void 0);
    return result;
  };
  const onStorage = (event) => {
    if (event.key === (0, import_prefs.prefsKey)(userId) && browser) {
      confirmed = browser.peek(userId) ?? import_prefs.EMPTY_PREFS;
      publish();
    }
  };
  const canListen = typeof window !== "undefined" && typeof window.addEventListener === "function";
  if (canListen) {
    window.addEventListener("storage", onStorage);
  }
  return {
    snapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    load,
    update,
    reset: () => update((prefs) => ({ ...import_prefs.EMPTY_PREFS, version: prefs.version })),
    dispose() {
      isDisposed = true;
      listeners.clear();
      if (canListen) {
        window.removeEventListener("storage", onStorage);
      }
    }
  };
}
