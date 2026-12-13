import { systemTimers } from "./timers.js";
const HOVER_OPEN_DELAY_MS = 120;
const HOVER_CLOSE_DELAY_MS = 200;
function createOpenController(onChange, timers = systemTimers) {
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
export {
  HOVER_CLOSE_DELAY_MS,
  HOVER_OPEN_DELAY_MS,
  createOpenController
};
