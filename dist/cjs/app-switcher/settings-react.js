"use client";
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
var settings_react_exports = {};
__export(settings_react_exports, {
  EverAddApp: () => EverAddApp,
  EverAppsList: () => EverAppsList,
  EverAppsReset: () => EverAppsReset,
  EverAppsSettings: () => EverAppsSettings,
  EverPlacementPicker: () => EverPlacementPicker,
  useLauncherPrefs: () => useLauncherPrefs
});
module.exports = __toCommonJS(settings_react_exports);
var import_jsx_runtime = require("react/jsx-runtime");
var import_react = require("react");
var import_settings = require("./dom/settings.js");
var import_prefs = require("./prefs.js");
const SERVER_SNAPSHOT = { prefs: import_prefs.EMPTY_PREFS, status: "idle", mode: "browser" };
const serverSnapshot = () => SERVER_SNAPSHOT;
const subscribeToNothing = () => () => {
};
const useBrowserLayoutEffect = typeof window === "undefined" ? import_react.useEffect : import_react.useLayoutEffect;
function useLauncherPrefs(session) {
  const snapshot = (0, import_react.useSyncExternalStore)(
    session ? session.subscribe : subscribeToNothing,
    session ? session.snapshot : serverSnapshot,
    serverSnapshot
  );
  (0, import_react.useEffect)(() => {
    if (session && session.snapshot().status === "idle") {
      void session.load();
    }
  }, [session]);
  return snapshot;
}
function EverAppsSettings({
  session,
  prefs,
  status,
  onPrefsChange,
  onNavigate,
  className,
  style,
  ...options
}) {
  const idPrefix = `ever-set-${(0, import_react.useId)().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const snapshot = useLauncherPrefs(session);
  const shown = session ? snapshot.prefs : prefs ?? import_prefs.EMPTY_PREFS;
  const hostRef = (0, import_react.useRef)(null);
  const blocksRef = (0, import_react.useRef)(null);
  const latest = (0, import_react.useRef)({ session, shown, onPrefsChange, onNavigate });
  latest.current = { session, shown, onPrefsChange, onNavigate };
  const withHandlers = () => ({
    ...options,
    idPrefix,
    prefs: shown,
    status: session ? snapshot.status : status,
    onChange: (change, what) => {
      const now = latest.current;
      if (now.session) {
        now.session.update(change).catch(() => {
        });
      } else {
        now.onPrefsChange?.(change(now.shown), what);
      }
    },
    onReset: () => {
      const now = latest.current;
      if (now.session) {
        now.session.reset().catch(() => {
        });
      } else {
        now.onPrefsChange?.({ ...import_prefs.EMPTY_PREFS, version: now.shown.version }, { kind: "reset" });
      }
    },
    onNavigate: (detail, event) => latest.current.onNavigate?.(detail, event)
  });
  const [firstHtml] = (0, import_react.useState)(() => (0, import_settings.settingsHtml)({ ...options, idPrefix, prefs: shown }));
  useBrowserLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }
    const blocks = (0, import_settings.mountSettings)(host, withHandlers());
    blocksRef.current = blocks;
    return () => {
      blocks.destroy();
      blocksRef.current = null;
    };
  }, []);
  (0, import_react.useEffect)(() => {
    blocksRef.current?.update(withHandlers());
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "div",
    {
      ref: hostRef,
      className: className ? `ever-set ${className}` : "ever-set",
      "data-theme": options.theme,
      style,
      suppressHydrationWarning: true,
      dangerouslySetInnerHTML: { __html: firstHtml }
    }
  );
}
const part = (name) => {
  const parts = [name];
  return (props) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EverAppsSettings, { ...props, parts });
};
const EverAppsList = part("list");
const EverPlacementPicker = part("placement");
const EverAddApp = part("add");
const EverAppsReset = part("reset");
