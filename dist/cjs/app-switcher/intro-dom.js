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
var intro_dom_exports = {};
__export(intro_dom_exports, {
  INTRO_RIPPLE_SIZE: () => import_intro.INTRO_RIPPLE_SIZE,
  startIntro: () => startIntro
});
module.exports = __toCommonJS(intro_dom_exports);
var import_mark = require("../mark/index.js");
var import_intro = require("./intro.js");
var import_timers = require("./timers.js");
const NO_INTRO = { taken() {
}, dispose() {
} };
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
const POINTER_SVG = '<svg class="ever-sw-intro-pointer" width="22" height="26" viewBox="0 0 22 26" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 1.5v19.2l5.1-4.6 3.5 8.1 3.2-1.4-3.4-7.9 6.8-.3L2 1.5Z" fill="#14141a" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
function isOnScreen(element) {
  const isRendered = element.getClientRects().length > 0;
  const { top, bottom } = element.getBoundingClientRect();
  return isRendered && bottom > 0 && top < window.innerHeight;
}
function isPageVisible() {
  return document.visibilityState === "visible";
}
function matches(query) {
  return typeof window.matchMedia === "function" && window.matchMedia(query).matches;
}
function glideFrames() {
  const start = import_intro.INTRO_POINTER_START;
  const control = { x: start.x * 0.62, y: start.y * 0.16 };
  const frames = [];
  const steps = 6;
  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps;
    const x = (1 - t) ** 2 * start.x + 2 * (1 - t) * t * control.x;
    const y = (1 - t) ** 2 * start.y + 2 * (1 - t) * t * control.y;
    frames.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, offset: t });
  }
  return frames;
}
function animate(element, frames, options) {
  if (element && typeof element.animate === "function") {
    element.animate(frames, { fill: "forwards", ...options });
  }
}
function startIntro(host) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return NO_INTRO;
  }
  if ((host.gate ?? (0, import_intro.pageIntroGate)()).isOpen?.() === false) {
    return NO_INTRO;
  }
  const timers = host.timers ?? import_timers.systemTimers;
  let started = null;
  let layer;
  let timer;
  let looks = 0;
  const stop = () => {
    timers.clear(timer);
    document.removeEventListener("visibilitychange", look);
    for (const type of ACTS) {
      document.removeEventListener(type, onAct, true);
    }
  };
  const wait = () => {
    document.addEventListener("visibilitychange", look);
    for (const type of ACTS) {
      document.addEventListener(type, onAct, true);
    }
    look();
  };
  const look = () => {
    timers.clear(timer);
    if (!isPageVisible()) {
      return;
    }
    if (layer && host.hasShown() || looks * import_intro.INTRO_DEFER_POLL_MS > import_intro.INTRO_DEFER_LIMIT_MS) {
      stop();
      return;
    }
    layer = layerInTheWay(host);
    if (layer) {
      looks += 1;
      timer = timers.set(look, import_intro.INTRO_DEFER_POLL_MS);
      return;
    }
    stop();
    started = run(host, () => {
      started = null;
      wait();
    });
  };
  const onAct = (event) => {
    if (layer && event.key !== "Tab" && !(event.target instanceof Node && layer.contains(event.target))) {
      stop();
    }
  };
  wait();
  return {
    taken: () => started?.taken(),
    dispose() {
      stop();
      started?.dispose();
    }
  };
}
function zoneOf(host) {
  const { trigger } = host;
  const given = host.cancelZone;
  if (given instanceof Element) {
    return given;
  }
  if (typeof given === "string" && given.trim() !== "") {
    try {
      const found = trigger.closest(given) ?? document.querySelector(given);
      if (found) {
        return found;
      }
    } catch {
    }
  }
  return trigger.closest("[data-ever-sw-cancel-zone]") ?? trigger.closest('header, [role="banner"]') ?? trigger.closest("nav") ?? trigger.parentElement;
}
const ACTS = ["pointerdown", "keydown", "wheel"];
function fixedLayer(host, left, top) {
  const width = Math.min(import_intro.INTRO_PANEL_ROOM.width, window.innerWidth - left);
  const height = Math.min(import_intro.INTRO_PANEL_ROOM.height, window.innerHeight - top);
  const zone = zoneOf(host);
  const seen = /* @__PURE__ */ new Set();
  for (const row of [0.08, 0.38, 0.68, 0.97]) {
    for (const column of [0.1, 0.5, 0.9]) {
      let node = topmostBelowOurs(left + column * width, top + row * height);
      for (; node && !node.contains(host.trigger) && !zone?.contains(node); node = node.parentElement) {
        if (getComputedStyle(node).position === "fixed") {
          if (node.closest(".ever-sw-panel,[data-ever-sw-defer=false],[aria-hidden=true]")) {
            break;
          }
          if (seen.has(node)) {
            return node;
          }
          seen.add(node);
          break;
        }
      }
    }
  }
  return void 0;
}
function topmostBelowOurs(x, y) {
  if (typeof document.elementsFromPoint !== "function") {
    return document.elementFromPoint(x, y);
  }
  return document.elementsFromPoint(x, y).find((element) => !element.closest(".ever-sw-panel,.ever-sw-intro")) ?? null;
}
function layerInTheWay(host) {
  const box = host.trigger.getBoundingClientRect();
  if (!box.width) {
    return void 0;
  }
  const left = Math.max(0, Math.min(box.left, window.innerWidth - import_intro.INTRO_PANEL_ROOM.width));
  const find = (selector) => Array.from(document.querySelectorAll(selector)).find((element) => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && rect.bottom > box.bottom && rect.top < box.bottom + import_intro.INTRO_PANEL_ROOM.height && rect.right > left && rect.left < left + import_intro.INTRO_PANEL_ROOM.width && // An open list of this package is a dialog too, and is no reason to wait.
    !element.classList.contains("ever-sw-panel") && element.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) !== false;
  });
  let marked;
  try {
    marked = find(host.deferWhile ? `${import_intro.INTRO_DEFER_SELECTOR},${host.deferWhile}` : import_intro.INTRO_DEFER_SELECTOR);
  } catch {
    marked = find(import_intro.INTRO_DEFER_SELECTOR);
  }
  return marked ?? fixedLayer(host, left, box.bottom);
}
function run(host, onLayer) {
  const gate = host.gate ?? (0, import_intro.pageIntroGate)();
  if (!gate.isFirstLoad()) {
    return NO_INTRO;
  }
  const { trigger } = host;
  const variant = (0, import_intro.pickIntroVariant)({
    reducedMotion: matches("(prefers-reduced-motion: reduce)"),
    coarsePointer: matches("(pointer: coarse)")
  });
  const timers = host.timers ?? import_timers.systemTimers;
  let overlay = null;
  let hasTaken = false;
  let watch;
  const scrollStarts = /* @__PURE__ */ new Map();
  let isListening = false;
  const removePointer = () => {
    overlay?.remove();
    overlay = null;
  };
  const machine = (0, import_intro.createIntroMachine)({
    variant,
    timers: host.timers,
    onPhase(phase) {
      host.onPhase?.(phase);
      if (phase === "hold") {
        watchForLayer();
      }
      if (phase === "done" || phase === "cancelled") {
        timers.clear(watch);
        stopListening();
      }
    },
    effects: {
      canRun() {
        if (!isOnScreen(trigger) || !isPageVisible() || !hasTaken && host.hasShown()) {
          return false;
        }
        if (layerInTheWay(host)) {
          gate.giveBack?.();
          hasTaken = false;
          onLayer();
          return false;
        }
        hasTaken || (hasTaken = gate.take());
        return hasTaken;
      },
      showPointer(shown) {
        const target = (host.mark() ?? trigger).getBoundingClientRect();
        overlay = document.createElement("div");
        overlay.className = "ever-sw-intro";
        overlay.setAttribute("aria-hidden", "true");
        overlay.dataset.variant = shown;
        overlay.style.left = `${target.left + target.width / 2}px`;
        overlay.style.top = `${target.top + target.height / 2}px`;
        const drawing = shown === "pointer" ? POINTER_SVG : '<span class="ever-sw-intro-tap"></span>';
        overlay.innerHTML = `<span class="ever-sw-intro-ripple"></span>${drawing}`;
        document.body.appendChild(overlay);
        if (shown === "pointer") {
          const pointer = overlay.querySelector(".ever-sw-intro-pointer");
          animate(pointer, [{ opacity: 0 }, { opacity: 1 }], { duration: import_intro.INTRO_TIMING.pointerFadeMs });
          animate(pointer, glideFrames(), { duration: import_intro.INTRO_TIMING.glideMs, easing: EASE_OUT });
        } else {
          animate(
            overlay.querySelector(".ever-sw-intro-tap"),
            [
              { opacity: 0, scale: "0.6" },
              { opacity: 1, scale: "1" }
            ],
            {
              duration: import_intro.INTRO_TIMING.pointerFadeMs * 2,
              easing: EASE_OUT
            }
          );
        }
      },
      press() {
        const pointer = overlay?.querySelector(".ever-sw-intro-pointer, .ever-sw-intro-tap") ?? null;
        animate(pointer, [{ scale: "1" }, { scale: "0.88" }, { scale: "1" }], { duration: import_intro.INTRO_TIMING.pressMs, fill: "none" });
        animate(
          overlay?.querySelector(".ever-sw-intro-ripple") ?? null,
          [
            { opacity: 0.55, scale: "0.35" },
            { opacity: 0, scale: "1" }
          ],
          {
            duration: 420,
            easing: EASE_OUT
          }
        );
      },
      bump() {
        (0, import_mark.bump)(host.mark());
      },
      open: () => host.open(),
      leavePointer() {
        const pointer = overlay?.querySelector(".ever-sw-intro-pointer, .ever-sw-intro-tap") ?? null;
        const drift = (import_intro.INTRO_DRIFT_PX * Math.SQRT1_2).toFixed(1);
        animate(
          pointer,
          [
            { opacity: 1, translate: "0 0" },
            { opacity: 0, translate: `${drift}px ${drift}px` }
          ],
          {
            duration: import_intro.INTRO_TIMING.leaveMs,
            easing: "ease-in"
          }
        );
      },
      close: () => host.close(),
      removePointer,
      showRing: () => trigger.setAttribute("data-ever-intro", "ring"),
      hideRing: () => trigger.removeAttribute("data-ever-intro")
    }
  });
  const cancel = (reason) => machine.cancel(reason);
  function watchForLayer() {
    watch = timers.set(() => {
      if (machine.phase() !== "hold") {
        return;
      }
      if (layerInTheWay(host)) {
        cancel("layer");
        gate.giveBack?.();
        hasTaken = false;
        onLayer();
        return;
      }
      watchForLayer();
    }, import_intro.INTRO_DEFER_POLL_MS);
  }
  const onPointerMove = (event) => {
    const isMouseInZone = event.pointerType === "mouse" && event.target instanceof Node && zoneOf(host)?.contains(event.target);
    if (isMouseInZone) {
      cancel("pointer");
    }
  };
  const scrollTopOf = (target) => {
    if (target === document || target === window) {
      return window.scrollY;
    }
    return target instanceof Element && target.contains(trigger) ? target.scrollTop : void 0;
  };
  const onScroll = (event) => {
    const now = scrollTopOf(event.target);
    if (now !== void 0) {
      const key = event.target === window ? document : event.target;
      const start = scrollStarts.get(key);
      if (start === void 0) {
        scrollStarts.set(key, now);
      } else if (Math.abs(now - start) > import_intro.INTRO_SCROLL_CANCEL_PX) {
        cancel("scroll");
        return;
      }
    }
    if (!isOnScreen(trigger)) {
      cancel("offscreen");
    }
  };
  const onKeyDown = () => cancel("key");
  const onTouchStart = (event) => {
    const target = event.target instanceof Node ? event.target : null;
    const isInsideList = target !== null && (trigger.contains(target) || host.panel()?.contains(target));
    cancel(isInsideList ? "taken" : "touch");
  };
  const onVisibility = () => {
    if (!isPageVisible()) {
      cancel("hidden");
    }
  };
  function listen() {
    isListening = true;
    scrollStarts.clear();
    scrollStarts.set(document, window.scrollY);
    for (let element = trigger.parentElement; element; element = element.parentElement) {
      scrollStarts.set(element, element.scrollTop);
    }
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
  }
  function stopListening() {
    if (!isListening) {
      return;
    }
    isListening = false;
    document.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("scroll", onScroll, true);
    document.removeEventListener("keydown", onKeyDown, true);
    document.removeEventListener("touchstart", onTouchStart);
    document.removeEventListener("visibilitychange", onVisibility);
  }
  listen();
  machine.start();
  return {
    taken: () => cancel("taken"),
    dispose() {
      cancel("dispose");
      stopListening();
      removePointer();
      trigger.removeAttribute("data-ever-intro");
    }
  };
}
