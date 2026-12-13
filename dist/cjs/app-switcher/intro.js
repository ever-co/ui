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
var intro_exports = {};
__export(intro_exports, {
  INTRO_DEFER_LIMIT_MS: () => INTRO_DEFER_LIMIT_MS,
  INTRO_DEFER_POLL_MS: () => INTRO_DEFER_POLL_MS,
  INTRO_DEFER_SELECTOR: () => INTRO_DEFER_SELECTOR,
  INTRO_DRIFT_PX: () => INTRO_DRIFT_PX,
  INTRO_PANEL_ROOM: () => INTRO_PANEL_ROOM,
  INTRO_POINTER_START: () => INTRO_POINTER_START,
  INTRO_REPLAY_PARAM: () => INTRO_REPLAY_PARAM,
  INTRO_RIPPLE_SIZE: () => INTRO_RIPPLE_SIZE,
  INTRO_SCROLL_CANCEL_PX: () => INTRO_SCROLL_CANCEL_PX,
  INTRO_STORAGE_KEY: () => INTRO_STORAGE_KEY,
  INTRO_TIMING: () => INTRO_TIMING,
  browserIntroStorage: () => browserIntroStorage,
  createIntroGate: () => createIntroGate,
  createIntroMachine: () => createIntroMachine,
  pageIntroGate: () => pageIntroGate,
  pickIntroVariant: () => pickIntroVariant
});
module.exports = __toCommonJS(intro_exports);
var import_timers = require("./timers.js");
const INTRO_TIMING = {
  /** The pointer appears (fades in over `pointerFadeMs`). */
  pointerAt: 900,
  pointerFadeMs: 120,
  /** It glides to the figure, ease-out, on a slightly curved path. */
  glideMs: 600,
  /** It presses: 1 → 0.88 → 1, and a ring ripples out from its tip. */
  pressAt: 1500,
  pressMs: 120,
  /** The figure bumps: 1 → 1.18 → 1 in 250 ms; the turn goes on. */
  bumpAt: 1560,
  /** The list opens at the bump's peak. Focus does not move. */
  openAt: 1680,
  /** It stays this long, as the bare peek did. */
  holdMs: 2500,
  /** The pointer drifts away and fades just before the list closes. */
  leaveMs: 200,
  closeAt: 4180,
  /** Reduced motion: a still ring around the figure for this long, and nothing else. */
  ringMs: 3e3
};
const INTRO_POINTER_START = { x: 120, y: 90 };
const INTRO_RIPPLE_SIZE = 24;
const INTRO_DRIFT_PX = 16;
const INTRO_SCROLL_CANCEL_PX = 40;
const INTRO_STORAGE_KEY = "ever-switcher-intro-seen";
const INTRO_DEFER_SELECTOR = "[data-ever-sw-defer]:not([data-ever-sw-defer=false]),[role=dialog],[role=alertdialog],[aria-modal=true],dialog[open]";
const INTRO_DEFER_POLL_MS = 400;
const INTRO_DEFER_LIMIT_MS = 3e5;
const INTRO_PANEL_ROOM = { width: 544, height: 640 };
const INTRO_REPLAY_PARAM = "ever-intro";
const CLOSING_REASONS = /* @__PURE__ */ new Set(["scroll", "key", "touch", "hidden", "offscreen", "layer", "dispose"]);
function createIntroMachine(options) {
  const { variant, effects } = options;
  const timers = options.timers ?? import_timers.systemTimers;
  let phase = "idle";
  let handles = [];
  const setPhase = (next) => {
    phase = next;
    options.onPhase?.(next);
  };
  const at = (delayMs, callback) => {
    handles.push(timers.set(callback, delayMs));
  };
  const clearAll = () => {
    for (const handle of handles) {
      timers.clear(handle);
    }
    handles = [];
  };
  const isLive = () => phase !== "done" && phase !== "cancelled";
  const stopBeforeOpen = () => {
    clearAll();
    effects.removePointer();
    setPhase("cancelled");
  };
  const runRing = () => {
    at(INTRO_TIMING.pointerAt, () => {
      if (!effects.canRun()) {
        setPhase("cancelled");
        return;
      }
      setPhase("ring");
      effects.showRing();
      at(INTRO_TIMING.ringMs, () => {
        effects.hideRing();
        setPhase("done");
      });
    });
  };
  const runSequence = (shown) => {
    at(INTRO_TIMING.pointerAt, () => {
      if (!effects.canRun()) {
        setPhase("cancelled");
        return;
      }
      setPhase("approach");
      effects.showPointer(shown);
    });
    at(INTRO_TIMING.pressAt, () => {
      if (phase !== "approach") {
        return;
      }
      if (!effects.canRun()) {
        stopBeforeOpen();
        return;
      }
      setPhase("press");
      effects.press();
    });
    at(INTRO_TIMING.bumpAt, () => {
      if (phase === "press") {
        effects.bump();
      }
    });
    at(INTRO_TIMING.openAt, () => {
      if (phase !== "press") {
        return;
      }
      if (!effects.open()) {
        stopBeforeOpen();
        return;
      }
      setPhase("open");
      setPhase("hold");
    });
    at(INTRO_TIMING.closeAt - INTRO_TIMING.leaveMs, () => {
      if (phase === "hold") {
        effects.leavePointer();
      }
    });
    at(INTRO_TIMING.closeAt, () => {
      if (phase !== "hold") {
        return;
      }
      setPhase("close");
      effects.close();
      effects.removePointer();
      setPhase("done");
    });
  };
  return {
    phase: () => phase,
    start() {
      if (phase !== "idle" || handles.length > 0) {
        return;
      }
      if (variant === "ring") {
        runRing();
      } else {
        runSequence(variant);
      }
    },
    cancel(reason) {
      if (!isLive()) {
        return;
      }
      if (phase === "ring") {
        clearAll();
        effects.hideRing();
        setPhase("cancelled");
        return;
      }
      const isListOpen = phase === "open" || phase === "hold";
      if (!isListOpen) {
        stopBeforeOpen();
        return;
      }
      effects.removePointer();
      if (reason === "pointer") {
        return;
      }
      clearAll();
      if (CLOSING_REASONS.has(reason)) {
        effects.close();
      }
      setPhase("cancelled");
    }
  };
}
function browserIntroStorage(key = INTRO_STORAGE_KEY) {
  return {
    get() {
      try {
        return window.localStorage.getItem(key) !== null;
      } catch {
        return null;
      }
    },
    set() {
      try {
        window.localStorage.setItem(key, "1");
        return window.localStorage.getItem(key) !== null;
      } catch {
        return false;
      }
    },
    clear() {
      try {
        window.localStorage.removeItem(key);
      } catch {
      }
    }
  };
}
function createIntroGate(storage) {
  let decision;
  let taken = false;
  return {
    isFirstLoad() {
      if (decision === void 0) {
        const seen = storage.get();
        decision = seen === false && storage.set();
      }
      return decision;
    },
    isOpen() {
      return decision ?? storage.get() === false;
    },
    take() {
      if (taken || decision !== true) {
        return false;
      }
      taken = true;
      return true;
    },
    giveBack() {
      if (decision) {
        storage.clear?.();
        decision = void 0;
        taken = false;
      }
    }
  };
}
let pageGate;
const REPLAY_STORAGE = { get: () => false, set: () => true };
function isReplayAsked() {
  try {
    return new URLSearchParams(window.location.search).get(INTRO_REPLAY_PARAM) === "1";
  } catch {
    return false;
  }
}
function pageIntroGate() {
  pageGate ?? (pageGate = createIntroGate(isReplayAsked() ? REPLAY_STORAGE : browserIntroStorage()));
  return pageGate;
}
function pickIntroVariant(media) {
  if (media.reducedMotion) {
    return "ring";
  }
  return media.coarsePointer ? "touch" : "pointer";
}
