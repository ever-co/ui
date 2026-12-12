import type { EverFigure, EverTile } from './types.js';
export { contrast, deltaE2000, hexToOklch, luminance, mixHex, oklchToHex } from './color.js';
export type { FigureSlotId, TileTintId } from './palette.generated.js';
export { APP_FIGURES, APP_TILES, DEFAULT_TILE, FIGURE_SLOTS, PLATFORM_FIGURE, PLATFORM_TILE, TILE_BORDER, TILE_TINTS } from './palette.generated.js';
export type { EverFigure, EverTile, FigureSlot } from './types.js';
/** The tile of an Ever app by its catalog id. An id the palette does not know gets the neutral default tile. */
export declare function tileOfApp(appId: string | undefined): EverTile;
/** The figure of an Ever app by its catalog id. An id the palette does not know gets the Platform figure. */
export declare function figureOfApp(appId: string | undefined): EverFigure;
/** The figure of a palette slot ("violet-3"), or undefined when there is no such slot. */
export declare function figureOfSlot(slot: string): EverFigure | undefined;
