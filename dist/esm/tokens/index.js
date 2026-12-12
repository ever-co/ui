import { APP_FIGURES, APP_TILES, DEFAULT_TILE, FIGURE_SLOTS, PLATFORM_FIGURE } from "./palette.generated.js";
import { contrast, deltaE2000, hexToOklch, luminance, mixHex, oklchToHex } from "./color.js";
import {
  APP_FIGURES as APP_FIGURES2,
  APP_TILES as APP_TILES2,
  DEFAULT_TILE as DEFAULT_TILE2,
  FIGURE_SLOTS as FIGURE_SLOTS2,
  PLATFORM_FIGURE as PLATFORM_FIGURE2,
  PLATFORM_TILE,
  TILE_BORDER,
  TILE_TINTS
} from "./palette.generated.js";
function tileOfApp(appId) {
  const tile = appId ? APP_TILES[appId] : void 0;
  return tile ?? DEFAULT_TILE;
}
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
  APP_TILES2 as APP_TILES,
  DEFAULT_TILE2 as DEFAULT_TILE,
  FIGURE_SLOTS2 as FIGURE_SLOTS,
  PLATFORM_FIGURE2 as PLATFORM_FIGURE,
  PLATFORM_TILE,
  TILE_BORDER,
  TILE_TINTS,
  contrast,
  deltaE2000,
  figureOfApp,
  figureOfSlot,
  hexToOklch,
  luminance,
  mixHex,
  oklchToHex,
  tileOfApp
};
