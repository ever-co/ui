"use client";
import { jsx } from "react/jsx-runtime";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { mountRail, railHtml } from "./dom/rail.js";
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
function EverAppRail({ className, style, onNavigate, ...options }) {
  const idPrefix = `ever-rail-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const hostRef = useRef(null);
  const railRef = useRef(null);
  const navigateRef = useRef(onNavigate);
  navigateRef.current = onNavigate;
  const withHandlers = () => ({
    ...options,
    idPrefix,
    onNavigate: (detail, event) => navigateRef.current?.(detail, event)
  });
  const [firstHtml] = useState(() => railHtml({ ...options, idPrefix }));
  useBrowserLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }
    const rail = mountRail(host, withHandlers());
    railRef.current = rail;
    return () => {
      rail.destroy();
      railRef.current = null;
    };
  }, []);
  useEffect(() => {
    railRef.current?.update(withHandlers());
  });
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: hostRef,
      className: className ? `ever-rail ${className}` : "ever-rail",
      "data-theme": options.theme,
      style,
      suppressHydrationWarning: true,
      dangerouslySetInnerHTML: { __html: firstHtml }
    }
  );
}
export {
  EverAppRail
};
