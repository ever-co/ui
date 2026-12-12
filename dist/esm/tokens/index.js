import { APP_FIGURES, FIGURE_SLOTS, PLATFORM_FIGURE } from "./palette.generated.js";
import { contrast, deltaE2000, hexToOklch, luminance, mixHex, oklchToHex } from "./color.js";
import { APP_FIGURES as APP_FIGURES2, FIGURE_SLOTS as FIGURE_SLOTS2, PLATFORM_FIGURE as PLATFORM_FIGURE2 } from "./palette.generated.js";
function figureOfApp(appId) {
  const figure = appId ? APP_FIGURES[appId] : void 0;
  return figure ?? PLATFORM_FIGURE;
}
function figureOfSlot(slot) {
  if (slot === PLATFORM_FIGURE.slot) {
    return PLATFORM_FIGURE;
  }
  const found = FIGURE_SLOTS[slot];
  if (!found) {
    return void 0;
  }
  return { slot, from: found.from, to: found.to, ...found.onDark ? { onDark: found.onDark } : {} };
}
export {
  APP_FIGURES2 as APP_FIGURES,
  FIGURE_SLOTS2 as FIGURE_SLOTS,
  PLATFORM_FIGURE2 as PLATFORM_FIGURE,
  contrast,
  deltaE2000,
  figureOfApp,
  figureOfSlot,
  hexToOklch,
  luminance,
  mixHex,
  oklchToHex
};
