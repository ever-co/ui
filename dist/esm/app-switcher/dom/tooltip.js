import { esc } from "./html.js";
const TOOLTIP_DELAY_MS = 300;
const TOOLTIP_GAP = 8;
const TOOLTIP_EDGE = 8;
function placeTooltip(anchor, tip, viewport, prefer = "right") {
  const fitsRight = anchor.right + TOOLTIP_GAP + tip.width <= viewport.width - TOOLTIP_EDGE;
  const fitsLeft = anchor.left - TOOLTIP_GAP - tip.width >= TOOLTIP_EDGE;
  let side = prefer;
  if (prefer === "right" && !fitsRight && fitsLeft) {
    side = "left";
  } else if (prefer === "left" && !fitsLeft && fitsRight) {
    side = "right";
  }
  const left = side === "right" ? anchor.right + TOOLTIP_GAP : anchor.left - TOOLTIP_GAP - tip.width;
  const centred = anchor.top + anchor.height / 2 - tip.height / 2;
  const top = Math.min(Math.max(TOOLTIP_EDGE, centred), Math.max(TOOLTIP_EDGE, viewport.height - tip.height - TOOLTIP_EDGE));
  return { left: Math.max(TOOLTIP_EDGE, left), top, side };
}
let tooltipCount = 0;
function attachTooltips(root, options = {}) {
  tooltipCount += 1;
  const id = `ever-tip-${tooltipCount}`;
  let theme = options.theme;
  let tip = null;
  let anchor = null;
  let timer;
  let waitingFor = null;
  const target = (node) => node instanceof Element ? node.closest("[data-tip-title]") ?? null : null;
  const hide = () => {
    clearTimeout(timer);
    timer = void 0;
    waitingFor = null;
    anchor = null;
    tip?.remove();
    tip = null;
    document.removeEventListener("keydown", onKeyDown, true);
    window.removeEventListener("scroll", onScroll, true);
    window.removeEventListener("resize", hide);
  };
  const show = (element) => {
    if (anchor === element && tip) {
      return;
    }
    hide();
    if (!element.isConnected) {
      return;
    }
    const title = element.getAttribute("data-tip-title") ?? "";
    const line = element.getAttribute("data-tip-line");
    const chip = element.getAttribute("data-tip-chip");
    const box = document.createElement("div");
    box.id = id;
    box.className = options.className ? `ever-tip ${options.className}` : "ever-tip";
    box.setAttribute("aria-hidden", "true");
    if (theme) {
      box.setAttribute("data-theme", theme);
    }
    box.innerHTML = `<span class="ever-tip-title">${esc(title)}</span>` + (line ? `<span class="ever-tip-line">${esc(line)}</span>` : "") + (chip ? `<span class="ever-tip-chip">${esc(chip)}</span>` : "");
    document.body.append(box);
    tip = box;
    anchor = element;
    position();
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", hide);
  };
  function position() {
    if (!tip || !anchor) {
      return;
    }
    const place = placeTooltip(
      anchor.getBoundingClientRect(),
      { width: tip.offsetWidth, height: tip.offsetHeight },
      { width: document.documentElement.clientWidth, height: window.innerHeight },
      getComputedStyle(anchor).direction === "rtl" ? "left" : "right"
    );
    tip.style.left = `${place.left}px`;
    tip.style.top = `${place.top}px`;
    tip.setAttribute("data-side", place.side);
  }
  function onScroll() {
    const box = anchor?.matches(":focus-visible") ? anchor.getBoundingClientRect() : null;
    const under = box ? document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2) : null;
    if (anchor && under && anchor.contains(under)) {
      position();
    } else {
      hide();
    }
  }
  function onKeyDown(event) {
    if (event.key === "Escape") {
      hide();
    }
  }
  const onPointerOver = (event) => {
    const element = target(event.target);
    if (!element || event.pointerType === "touch" || element === anchor || element === waitingFor) {
      return;
    }
    clearTimeout(timer);
    waitingFor = element;
    timer = setTimeout(() => show(element), TOOLTIP_DELAY_MS);
  };
  const onPointerOut = (event) => {
    const element = target(event.target);
    if (element && !(event.relatedTarget instanceof Node && element.contains(event.relatedTarget))) {
      hide();
    }
  };
  const onFocusIn = (event) => {
    const element = target(event.target);
    if (element?.matches(":focus-visible")) {
      show(element);
    }
  };
  const onFocusOut = () => hide();
  const onPointerDown = () => hide();
  root.addEventListener("pointerover", onPointerOver);
  root.addEventListener("pointerout", onPointerOut);
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("focusout", onFocusOut);
  root.addEventListener("pointerdown", onPointerDown);
  return {
    hide,
    setTheme(next) {
      theme = next;
    },
    destroy() {
      hide();
      root.removeEventListener("pointerover", onPointerOver);
      root.removeEventListener("pointerout", onPointerOut);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      root.removeEventListener("pointerdown", onPointerDown);
    }
  };
}
export {
  TOOLTIP_DELAY_MS,
  attachTooltips,
  placeTooltip
};
