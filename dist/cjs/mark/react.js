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
var react_exports = {};
__export(react_exports, {
  EverMark: () => EverMark
});
module.exports = __toCommonJS(react_exports);
var import_jsx_runtime = require("react/jsx-runtime");
var import_react = require("react");
var import_index = require("./index.js");
const EverMark = (0, import_react.forwardRef)(function EverMark2({
  app,
  from,
  to,
  via,
  onDark,
  size = import_index.MARK_DEFAULT_SIZE,
  spin = true,
  bumping,
  theme,
  title,
  weight = 0,
  className,
  style,
  disableBlend: _disableBlend,
  ...rest
}, ref) {
  const reactId = (0, import_react.useId)();
  const id = `ever-mark-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const figure = (0, import_index.markColors)({ app, from, to, via, onDark });
  const colours = (0, import_index.markStyle)(figure);
  const naming = title ? { role: "img", "aria-label": title } : { "aria-hidden": true };
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: the figure is decoration (aria-hidden) unless `title` gives it role="img" and a name
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "svg",
      {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        className: className ? `ever-mark ${className}` : "ever-mark",
        "data-app": app,
        "data-spin": spin ? "true" : "false",
        "data-bumping": bumping ? "true" : void 0,
        "data-theme": theme,
        width: size,
        height: size,
        viewBox: import_index.MARK_VIEW_BOX,
        fill: "none",
        style: { ...colours, ...style },
        ...naming,
        ...rest,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { id: `${id}-p`, fillRule: "evenodd", clipRule: "evenodd", d: import_index.MARK_PATH }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "linearGradient",
              {
                id,
                x1: import_index.MARK_GRADIENT.x1,
                y1: import_index.MARK_GRADIENT.y1,
                x2: import_index.MARK_GRADIENT.x2,
                y2: import_index.MARK_GRADIENT.y2,
                gradientUnits: "userSpaceOnUse",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { style: { stopColor: `var(--ever-mark-from, ${figure.from})` } }),
                  figure.via ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: 0.5, stopColor: figure.via }) : null,
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: 1, style: { stopColor: `var(--ever-mark-to, ${figure.to})` } })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("use", { href: `#${id}-p`, fill: "#fff", ...weight > 0 ? { stroke: "#fff", strokeWidth: weight, strokeLinejoin: "round" } : null }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "use",
            {
              href: `#${id}-p`,
              fill: `url(#${id})`,
              ...weight > 0 ? { stroke: `url(#${id})`, strokeWidth: weight, strokeLinejoin: "round" } : null
            }
          )
        ]
      }
    )
  );
});
