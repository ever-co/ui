/**
 * `@ever-co/ui/tokens`: the figure palette and the tile palette. Figures: one slot per product, all of them
 * between pink and violet, never blue; Ever Platform alone keeps the pink → cyan figure of ever.co. Tiles: the
 * rounded square a figure sits on in lists, one near-black background per product, never red, with a white
 * figure; Ever Platform alone has a pure black tile and keeps its gradient figure. No hostnames in here.
 */
import { APP_FIGURES, APP_TILES, DEFAULT_TILE, FIGURE_SLOTS, PLATFORM_FIGURE } from './palette.generated.js';
import type { EverFigure, EverTile } from './types.js';

export { contrast, deltaE2000, hexToOklch, luminance, mixHex, oklchToHex } from './color.js';
export type { FigureSlotId, TileTintId } from './palette.generated.js';
export {
	APP_FIGURES,
	APP_TILES,
	DEFAULT_TILE,
	FIGURE_SLOTS,
	PLATFORM_FIGURE,
	PLATFORM_TILE,
	TILE_BORDER,
	TILE_TINTS
} from './palette.generated.js';
export type { EverFigure, EverTile, FigureSlot } from './types.js';

/** The tile of an Ever app by its catalog id. An id the palette does not know gets the neutral default tile. */
export function tileOfApp(appId: string | undefined): EverTile {
	const tile = appId ? APP_TILES[appId] : undefined;
	return tile ?? DEFAULT_TILE;
}

/** The figure of an Ever app by its catalog id. An id the palette does not know gets the Platform figure. */
export function figureOfApp(appId: string | undefined): EverFigure {
	const figure = appId ? APP_FIGURES[appId] : undefined;
	return figure ?? PLATFORM_FIGURE;
}

/** The figure of a palette slot ("violet-3"), or undefined when there is no such slot. */
export function figureOfSlot(slot: string): EverFigure | undefined {
	if (slot === PLATFORM_FIGURE.slot) {
		return PLATFORM_FIGURE;
	}
	const found = (FIGURE_SLOTS as Record<string, (typeof FIGURE_SLOTS)[keyof typeof FIGURE_SLOTS]>)[slot];
	if (!found) {
		return undefined;
	}
	return { slot, from: found.from, to: found.to, ...(found.onDark ? { onDark: found.onDark } : {}) };
}
