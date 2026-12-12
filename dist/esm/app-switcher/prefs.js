class PrefsConflictError extends Error {
  constructor(stored) {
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
function createBrowserPrefsStore(storage) {
  const resolveStorage = () => storage ?? window.localStorage;
  const readNow = (userId) => {
    const text = resolveStorage().getItem(prefsKey(userId));
    if (text === null) {
      return null;
    }
    try {
      return sanitizePrefs(JSON.parse(text));
    } catch {
      return null;
    }
  };
  return {
    mode: "browser",
    async read(userId) {
      return readNow(userId);
    },
    async write(userId, next, baseVersion) {
      const stored = readNow(userId);
      const storedVersion = stored?.version ?? 0;
      if (storedVersion !== baseVersion) {
        throw new PrefsConflictError(stored);
      }
      const clean = sanitizePrefs({ ...next, version: baseVersion + 1 }) ?? { ...EMPTY_PREFS, version: baseVersion + 1 };
      resolveStorage().setItem(prefsKey(userId), JSON.stringify(clean));
      return clean;
    }
  };
}
export {
  ANONYMOUS_USER,
  EMPTY_PREFS,
  PrefsConflictError,
  createBrowserPrefsStore,
  prefsKey,
  sanitizePrefs
};
