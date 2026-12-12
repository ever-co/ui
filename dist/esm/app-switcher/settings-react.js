"use client";
import { jsx } from "react/jsx-runtime";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  mountSettings,
  settingsHtml
} from "./dom/settings.js";
import { EMPTY_PREFS } from "./prefs.js";
const SERVER_SNAPSHOT = { prefs: EMPTY_PREFS, status: "idle", mode: "browser" };
const serverSnapshot = () => SERVER_SNAPSHOT;
const subscribeToNothing = () => () => {
};
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
function useLauncherPrefs(session) {
  const snapshot = useSyncExternalStore(
    session ? session.subscribe : subscribeToNothing,
    session ? session.snapshot : serverSnapshot,
    serverSnapshot
  );
  useEffect(() => {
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
  const idPrefix = `ever-set-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const snapshot = useLauncherPrefs(session);
  const shown = session ? snapshot.prefs : prefs ?? EMPTY_PREFS;
  const hostRef = useRef(null);
  const blocksRef = useRef(null);
  const latest = useRef({ session, shown, onPrefsChange, onNavigate });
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
        now.onPrefsChange?.({ ...EMPTY_PREFS, version: now.shown.version }, { kind: "reset" });
      }
    },
    onNavigate: (detail, event) => latest.current.onNavigate?.(detail, event)
  });
  const [firstHtml] = useState(() => settingsHtml({ ...options, idPrefix, prefs: shown }));
  useBrowserLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }
    const blocks = mountSettings(host, withHandlers());
    blocksRef.current = blocks;
    return () => {
      blocks.destroy();
      blocksRef.current = null;
    };
  }, []);
  useEffect(() => {
    blocksRef.current?.update(withHandlers());
  });
  return /* @__PURE__ */ jsx(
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
  return (props) => /* @__PURE__ */ jsx(EverAppsSettings, { ...props, parts });
};
const EverAppsList = part("list");
const EverPlacementPicker = part("placement");
const EverAddApp = part("add");
const EverAppsReset = part("reset");
export {
  EverAddApp,
  EverAppsList,
  EverAppsReset,
  EverAppsSettings,
  EverPlacementPicker,
  useLauncherPrefs
};
