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
var rail_exports = {};
__export(rail_exports, {
  EverAppRail: () => EverAppRail
});
module.exports = __toCommonJS(rail_exports);
var import_jsx_runtime = require("react/jsx-runtime");
var import_react = require("react");
var import_rail = require("./dom/rail.js");
const useBrowserLayoutEffect = typeof window === "undefined" ? import_react.useEffect : import_react.useLayoutEffect;
function EverAppRail({ className, style, onNavigate, ...options }) {
  const idPrefix = `ever-rail-${(0, import_react.useId)().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const hostRef = (0, import_react.useRef)(null);
  const railRef = (0, import_react.useRef)(null);
  const navigateRef = (0, import_react.useRef)(onNavigate);
  navigateRef.current = onNavigate;
  const withHandlers = () => ({
    ...options,
    idPrefix,
    onNavigate: (detail, event) => navigateRef.current?.(detail, event)
  });
  const [firstHtml] = (0, import_react.useState)(() => (0, import_rail.railHtml)({ ...options, idPrefix }));
  useBrowserLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }
    const rail = (0, import_rail.mountRail)(host, withHandlers());
    railRef.current = rail;
    return () => {
      rail.destroy();
      railRef.current = null;
    };
  }, []);
  (0, import_react.useEffect)(() => {
    railRef.current?.update(withHandlers());
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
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
