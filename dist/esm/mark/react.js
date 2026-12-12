import { jsx, jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from "react";
import { MARK_DEFAULT_SIZE, MARK_GRADIENT, MARK_PATH, MARK_VIEW_BOX, markColors, markStyle } from "./index.js";
const EverMark = forwardRef(function EverMark2({
  app,
  from,
  to,
  via,
  onDark,
  size = MARK_DEFAULT_SIZE,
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
  const reactId = useId();
  const id = `ever-mark-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const figure = markColors({ app, from, to, via, onDark });
  const colours = markStyle(figure);
  const naming = title ? { role: "img", "aria-label": title } : { "aria-hidden": true };
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: the figure is decoration (aria-hidden) unless `title` gives it role="img" and a name
    /* @__PURE__ */ jsxs(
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
        viewBox: MARK_VIEW_BOX,
        fill: "none",
        style: { ...colours, ...style },
        ...naming,
        ...rest,
        children: [
          /* @__PURE__ */ jsxs("defs", { children: [
            /* @__PURE__ */ jsx("path", { id: `${id}-p`, fillRule: "evenodd", clipRule: "evenodd", d: MARK_PATH }),
            /* @__PURE__ */ jsxs(
              "linearGradient",
              {
                id,
                x1: MARK_GRADIENT.x1,
                y1: MARK_GRADIENT.y1,
                x2: MARK_GRADIENT.x2,
                y2: MARK_GRADIENT.y2,
                gradientUnits: "userSpaceOnUse",
                children: [
                  /* @__PURE__ */ jsx("stop", { style: { stopColor: `var(--ever-mark-from, ${figure.from})` } }),
                  figure.via ? /* @__PURE__ */ jsx("stop", { offset: 0.5, stopColor: figure.via }) : null,
                  /* @__PURE__ */ jsx("stop", { offset: 1, style: { stopColor: `var(--ever-mark-to, ${figure.to})` } })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsx("use", { href: `#${id}-p`, fill: "#fff", ...weight > 0 ? { stroke: "#fff", strokeWidth: weight, strokeLinejoin: "round" } : null }),
          /* @__PURE__ */ jsx(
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
export {
  EverMark
};
