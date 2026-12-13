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
var open_controller_exports = {};
__export(open_controller_exports, {
  HOVER_CLOSE_DELAY_MS: () => HOVER_CLOSE_DELAY_MS,
  HOVER_OPEN_DELAY_MS: () => HOVER_OPEN_DELAY_MS,
  createOpenController: () => createOpenController
});
module.exports = __toCommonJS(open_controller_exports);
var import_timers = require("./timers.js");
const HOVER_OPEN_DELAY_MS = 120;
const HOVER_CLOSE_DELAY_MS = 200;
function createOpenController(onChange, timers = import_timers.systemTimers) {
  let open = false;
  let reason = "press";
  let shown = false;
  let visitorShown = false;
  let timer;
  const clearTimer = () => {
    timers.clear(timer);
    timer = void 0;
  };
  const emit = () => {
    if (open && reason !== "intro") {
      visitorShown = true;
    }
    onChange({ open, reason });
  };
  const show = (why) => {
    shown = true;
    reason = why;
    open = true;
    emit();
  };
  const close = () => {
    clearTimer();
    if (!open) {
      return;
    }
    open = false;
    emit();
  };
  return {
    state: () => ({ open, reason }),
    hasShown: () => shown,
    hasVisitorShown: () => visitorShown,
    pointerEnter(pointerType) {
      if (pointerType !== "mouse") {
        return;
      }
      clearTimer();
      if (!open) {
        timer = timers.set(() => show("hover"), HOVER_OPEN_DELAY_MS);
        return;
      }
      if (reason === "intro") {
        reason = "hover";
        emit();
      }
    },
    pointerLeave(pointerType) {
      if (pointerType !== "mouse") {
        return;
      }
      clearTimer();
      if (reason === "press") {
        return;
      }
      timer = timers.set(close, HOVER_CLOSE_DELAY_MS);
    },
    triggerClick() {
      clearTimer();
      if (!open) {
        show("press");
        return;
      }
      if (reason === "press") {
        close();
        return;
      }
      reason = "press";
      emit();
    },
    dismiss: close,
    showIntro() {
      if (open) {
        return false;
      }
      clearTimer();
      show("intro");
      return true;
    },
    endIntro() {
      if (open && reason === "intro") {
        close();
      }
    },
    dispose: clearTimer
  };
}
