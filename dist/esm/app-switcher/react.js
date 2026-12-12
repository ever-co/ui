"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { createPortal } from "react-dom";
import { EverMark } from "../mark/react.js";
import { startIntro } from "./intro-dom.js";
import { countColumns, isGridKey, isTypeaheadKey, moveInGrid, typeaheadIndex } from "./keyboard.js";
import {
  resolveAddItem,
  resolveEntries
} from "./links.js";
import { createOpenController } from "./open-controller.js";
import { placePanel } from "./position.js";
import { SWITCHER_STRINGS_EN } from "./strings.js";
const CLOSE_ANIMATION_MS = 160;
const TILE_MARK_SIZE = 22;
const TILE_MARK_WEIGHT = 0.8;
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
function prefersReducedMotion() {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function PlusIcon() {
  return /* @__PURE__ */ jsx("svg", { className: "ever-sw-icon", width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: "M8 3.25v9.5M3.25 8h9.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" }) });
}
function CheckIcon() {
  return /* @__PURE__ */ jsx("svg", { className: "ever-sw-check", width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: "m3.5 8.5 3 3 6-7", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
const GEAR_PATH = "M6.88 3.13L7.13 1.36L8.87 1.36L9.12 3.13L10.65 3.76L12.08 2.68L13.32 3.92L12.24 5.35L12.87 6.88L14.64 7.13L14.64 8.87L12.87 9.12L12.24 10.65L13.32 12.08L12.08 13.32L10.65 12.24L9.12 12.87L8.87 14.64L7.13 14.64L6.88 12.87L5.35 12.24L3.92 13.32L2.68 12.08L3.76 10.65L3.13 9.12L1.36 8.87L1.36 7.13L3.13 6.88L3.76 5.35L2.68 3.92L3.92 2.68L5.35 3.76Z";
function GearIcon() {
  return /* @__PURE__ */ jsxs("svg", { className: "ever-sw-icon", width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("path", { d: GEAR_PATH, stroke: "currentColor", strokeWidth: "1.3", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "8", r: "2", stroke: "currentColor", strokeWidth: "1.3" })
  ] });
}
function Cell({ entry, index, isActive, chipText, onPick, onFocusCell }) {
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "ever-sw-tile", children: /* @__PURE__ */ jsx(
      EverMark,
      {
        from: entry.figure.from,
        to: entry.figure.to,
        via: entry.figure.via,
        onDark: entry.figure.onDark,
        size: TILE_MARK_SIZE,
        weight: TILE_MARK_WEIGHT,
        spin: false,
        theme: "light"
      }
    ) }),
    /* @__PURE__ */ jsxs("span", { className: "ever-sw-text", children: [
      /* @__PURE__ */ jsx("span", { className: "ever-sw-name", children: entry.shortName }),
      " ",
      /* @__PURE__ */ jsx("span", { className: "ever-sw-line", children: entry.line }),
      " ",
      chipText ? /* @__PURE__ */ jsx("span", { className: "ever-sw-chip", children: chipText }) : null
    ] }),
    entry.isCurrent ? /* @__PURE__ */ jsx(CheckIcon, {}) : null
  ] });
  const shared = {
    className: "ever-sw-cell",
    "aria-label": entry.ariaLabel,
    "data-ever-sw-cell": index,
    tabIndex: isActive ? 0 : -1,
    onFocus: () => onFocusCell(index)
  };
  if (entry.href) {
    return /* @__PURE__ */ jsx("a", { ...shared, href: entry.href, onClick: (event) => onPick(entry, event), children: content });
  }
  return /* @__PURE__ */ jsx(
    "a",
    {
      ...shared,
      role: "link",
      "aria-disabled": "true",
      "aria-current": entry.isCurrent ? "page" : void 0,
      "data-state": entry.isCurrent ? "current" : "soon",
      children: content
    }
  );
}
function Panel({
  id,
  state,
  entries,
  strings,
  context,
  add,
  settingsHref,
  theme,
  className,
  style,
  trigger,
  setPanel,
  controller,
  onPick,
  onClose
}) {
  const panelRef = useRef(null);
  const bodyRef = useRef(null);
  const [placement, setPlacement] = useState(null);
  const currentIndex = entries.findIndex((entry) => entry.isCurrent);
  const [activeIndex, setActiveIndex] = useState(Math.max(currentIndex, 0));
  const cells = useCallback(() => Array.from(panelRef.current?.querySelectorAll("[data-ever-sw-cell]") ?? []), []);
  useBrowserLayoutEffect(() => {
    let frame = 0;
    const place = () => {
      const panel = panelRef.current;
      const anchor = trigger();
      if (!panel || !anchor) {
        return;
      }
      setPlacement(
        placePanel(
          anchor.getBoundingClientRect(),
          { width: document.documentElement.clientWidth, height: window.innerHeight },
          { width: panel.offsetWidth, height: panel.offsetHeight }
        )
      );
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    place();
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
    };
  }, [trigger]);
  const isPinned = state.open && state.reason === "press";
  const isPlaced = placement !== null;
  useEffect(() => {
    const panel = panelRef.current;
    if (!isPinned || !isPlaced || !panel || panel.contains(document.activeElement)) {
      return;
    }
    cells()[activeIndex]?.focus();
  }, [isPinned, isPlaced, cells]);
  const updateCue = useCallback(() => {
    const body = bodyRef.current;
    const frame = body?.parentElement;
    if (!body || !frame) {
      return;
    }
    frame.toggleAttribute("data-more-above", body.scrollTop > 1);
    frame.toggleAttribute("data-more-below", body.scrollTop + body.clientHeight < body.scrollHeight - 1);
  }, []);
  const roomForRows = placement?.maxHeight;
  useEffect(updateCue, [updateCue, roomForRows, entries.length]);
  const focusCell = (index) => {
    setActiveIndex(index);
    cells()[index]?.focus();
  };
  const handleGridKeyDown = (event) => {
    const list = cells();
    if (isGridKey(event.key)) {
      event.preventDefault();
      const columns = countColumns(list.map((cell) => cell.getBoundingClientRect().top));
      focusCell(moveInGrid(event.key, activeIndex, list.length, columns));
      return;
    }
    if (event.key === " ") {
      event.preventDefault();
      const cell = list[activeIndex];
      if (cell instanceof HTMLAnchorElement && cell.href) {
        cell.click();
      }
      return;
    }
    if (isTypeaheadKey(event)) {
      const next = typeaheadIndex(
        event.key,
        activeIndex,
        entries.map((entry) => entry.shortName)
      );
      if (next !== activeIndex) {
        event.preventDefault();
        focusCell(next);
      }
    }
  };
  const handlePanelKeyDown = (event) => {
    if (event.key !== "Tab") {
      return;
    }
    const panel = panelRef.current;
    if (!panel) {
      return;
    }
    const stops = Array.from(panel.querySelectorAll('a[href], [tabindex="0"]')).filter((element) => element.tabIndex === 0);
    const position2 = stops.indexOf(document.activeElement);
    if (event.shiftKey && position2 <= 0) {
      event.preventDefault();
      trigger()?.focus();
      return;
    }
    if (!event.shiftKey && position2 === stops.length - 1) {
      trigger()?.focus();
      onClose(false);
    }
  };
  const chipText = (entry) => {
    if (entry.chip === "soon") {
      return strings.soon;
    }
    return entry.chip === "beta" ? strings.beta : void 0;
  };
  const position = placement ? {
    left: placement.left,
    top: placement.top,
    maxHeight: placement.maxHeight,
    transformOrigin: `${placement.originX}px ${placement.originY}px`,
    visibility: placement.anchored ? void 0 : "hidden"
  } : { left: 0, top: 0, visibility: "hidden" };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: (element) => {
        panelRef.current = element;
        setPanel(element);
      },
      id,
      role: "dialog",
      "aria-label": strings.title,
      className: className ? `ever-sw-panel ${className}` : "ever-sw-panel",
      "data-state": state.open ? "open" : "closed",
      "data-side": placement?.side,
      "data-theme": theme,
      "data-context": context,
      style: { ...style, ...position },
      onPointerEnter: (event) => controller.pointerEnter(event.pointerType),
      onPointerLeave: (event) => controller.pointerLeave(event.pointerType),
      onKeyDown: handlePanelKeyDown,
      children: [
        /* @__PURE__ */ jsx("div", { className: "ever-sw-title", "aria-hidden": "true", children: strings.title }),
        /* @__PURE__ */ jsxs("div", { className: "ever-sw-scroll", children: [
          /* @__PURE__ */ jsx("nav", { ref: bodyRef, className: "ever-sw-body", "aria-label": strings.listLabel, onScroll: updateCue, children: /* @__PURE__ */ jsx("ul", { className: "ever-sw-grid", onKeyDown: handleGridKeyDown, children: entries.map((entry, index) => /* @__PURE__ */ jsx("li", { className: "ever-sw-item", children: /* @__PURE__ */ jsx(
            Cell,
            {
              entry,
              index,
              isActive: index === activeIndex,
              chipText: chipText(entry),
              onPick,
              onFocusCell: setActiveIndex
            }
          ) }, entry.id)) }) }),
          /* @__PURE__ */ jsx("span", { className: "ever-sw-cue ever-sw-cue-top", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { className: "ever-sw-cue ever-sw-cue-bottom", "aria-hidden": "true", children: /* @__PURE__ */ jsx("svg", { width: "12", height: "12", viewBox: "0 0 12 12", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: "m2.5 4.5 3.5 3.5 3.5-3.5", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" }) }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "ever-sw-footer", children: [
          /* @__PURE__ */ jsxs(
            "a",
            {
              className: "ever-sw-add",
              href: add.href,
              "aria-label": add.ariaLabel === add.label ? void 0 : add.ariaLabel,
              onClick: () => onClose(false),
              children: [
                /* @__PURE__ */ jsx(PlusIcon, {}),
                /* @__PURE__ */ jsx("span", { children: add.label })
              ]
            }
          ),
          context === "app" && settingsHref ? /* @__PURE__ */ jsx(
            "a",
            {
              className: "ever-sw-gear",
              href: settingsHref,
              "aria-label": strings.settings,
              title: strings.settings,
              onClick: () => onClose(false),
              children: /* @__PURE__ */ jsx(GearIcon, {})
            }
          ) : null
        ] })
      ]
    }
  );
}
function EverAppSwitcher({
  apps,
  current,
  context = "site",
  environment = "prod",
  links,
  lines,
  strings: stringOverrides,
  platformUrl,
  organizationHandle,
  settingsHref,
  addHref,
  unlinked,
  exclude,
  intro,
  theme,
  markSize = 32,
  mark,
  className,
  panelClassName,
  panelStyle,
  onNavigate
}) {
  const [state, setState] = useState({ open: false, reason: "press" });
  const [isLingering, setLingering] = useState(false);
  const triggerRef = useRef(null);
  const markRef = useRef(null);
  const panelRef = useRef(null);
  const controllerRef = useRef(null);
  const introRef = useRef(null);
  const panelId = `ever-sw-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  if (controllerRef.current === null) {
    controllerRef.current = createOpenController(setState);
  }
  const controller = controllerRef.current;
  const strings = useMemo(() => ({ ...SWITCHER_STRINGS_EN, ...stringOverrides }), [stringOverrides]);
  const entries = useMemo(
    () => resolveEntries({ apps, context, environment, links, current, lines, unlinked, exclude, strings }),
    [apps, context, environment, links, current, lines, unlinked, exclude, strings]
  );
  const add = useMemo(() => {
    const item = resolveAddItem({ apps, context, environment, platformUrl, organizationHandle, settingsHref, strings });
    return addHref ? { ...item, href: addHref } : item;
  }, [apps, context, environment, platformUrl, organizationHandle, settingsHref, strings, addHref]);
  useEffect(() => () => controller.dispose(), [controller]);
  useEffect(() => {
    if (state.open) {
      setLingering(true);
      return;
    }
    if (prefersReducedMotion()) {
      setLingering(false);
      return;
    }
    const timer = setTimeout(() => setLingering(false), CLOSE_ANIMATION_MS);
    return () => clearTimeout(timer);
  }, [state.open]);
  const close = useCallback(
    (returnFocus) => {
      if (returnFocus) {
        triggerRef.current?.focus({ preventScroll: true });
      }
      controller.dismiss();
    },
    [controller]
  );
  useEffect(() => {
    if (!state.open) {
      return;
    }
    const isInside = (node) => node instanceof Node && (panelRef.current?.contains(node) || triggerRef.current?.contains(node));
    const handlePointerDown = (event) => {
      if (isInside(event.target)) {
        return;
      }
      const hadFocus = panelRef.current?.contains(document.activeElement) ?? false;
      controller.dismiss();
      if (hadFocus) {
        setTimeout(() => {
          if (!document.activeElement || document.activeElement === document.body) {
            triggerRef.current?.focus({ preventScroll: true });
          }
        }, 0);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        close(isInside(document.activeElement) === true);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [state.open, close, controller]);
  const isIntroOn = context === "site" && intro !== false;
  useEffect(() => {
    const trigger = triggerRef.current;
    if (!isIntroOn || !trigger) {
      return;
    }
    const handle = startIntro({
      trigger,
      mark: () => markRef.current,
      panel: () => panelRef.current,
      open: () => controller.showIntro(),
      close: () => controller.endIntro(),
      hasShown: () => controller.hasShown()
    });
    introRef.current = handle;
    return () => {
      handle.dispose();
      introRef.current = null;
    };
  }, [isIntroOn, controller]);
  useEffect(() => {
    if (state.open && state.reason !== "intro") {
      introRef.current?.taken();
    }
  }, [state]);
  const handleTriggerClick = () => {
    const wasPinned = state.open && state.reason === "press";
    controller.triggerClick();
    if (wasPinned) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  };
  const handleTriggerKeyDown = (event) => {
    if (event.key === "ArrowDown" && !(state.open && state.reason === "press")) {
      event.preventDefault();
      controller.triggerClick();
      return;
    }
    if (event.key === "Tab" && !event.shiftKey && state.open) {
      const active = panelRef.current?.querySelector('[data-ever-sw-cell][tabindex="0"]');
      if (active) {
        event.preventDefault();
        active.focus();
      }
    }
  };
  const handlePick = useCallback(
    (entry, event) => {
      onNavigate?.(entry, event);
      controller.dismiss();
    },
    [onNavigate, controller]
  );
  const getTrigger = useCallback(() => triggerRef.current, []);
  const setPanel = useCallback((element) => {
    panelRef.current = element;
  }, []);
  const isPanelMounted = state.open || isLingering;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "button",
      {
        ref: triggerRef,
        type: "button",
        className: className ? `ever-sw-trigger ${className}` : "ever-sw-trigger",
        "aria-label": strings.triggerLabel,
        "aria-haspopup": "dialog",
        "aria-expanded": state.open,
        "aria-controls": isPanelMounted ? panelId : void 0,
        "data-state": state.open ? "open" : "closed",
        onClick: handleTriggerClick,
        onKeyDown: handleTriggerKeyDown,
        onPointerEnter: (event) => controller.pointerEnter(event.pointerType),
        onPointerLeave: (event) => controller.pointerLeave(event.pointerType),
        children: /* @__PURE__ */ jsx(EverMark, { ref: markRef, app: current, ...mark, size: markSize, theme })
      }
    ),
    isPanelMounted ? createPortal(
      /* @__PURE__ */ jsx(
        Panel,
        {
          id: panelId,
          state,
          entries,
          strings,
          context,
          add,
          settingsHref,
          theme,
          className: panelClassName,
          style: panelStyle,
          trigger: getTrigger,
          setPanel,
          controller,
          onPick: handlePick,
          onClose: close
        }
      ),
      document.body
    ) : null
  ] });
}
export {
  EverAppSwitcher
};
