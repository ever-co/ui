import type { EverFigure, EverTile, FigureSlot } from './types.js';
export type FigureSlotId = 'violet-1' | 'violet-2' | 'violet-3' | 'violet-4' | 'violet-5' | 'violet-6' | 'magenta-1' | 'magenta-2' | 'magenta-3' | 'magenta-4' | 'magenta-5' | 'pink-1' | 'pink-2' | 'pink-3' | 'pink-4' | 'pink-5' | 'rose-1' | 'rose-2' | 'rose-3' | 'rose-4' | 'rose-5' | 'blue-1';
export declare const PLATFORM_FIGURE: EverFigure;
export declare const FIGURE_SLOTS: Readonly<Record<FigureSlotId, FigureSlot>>;
/** App id → figure. Colours only: no hostnames, so any host may bundle it. */
export declare const APP_FIGURES: Readonly<Record<string, EverFigure>>;
/** The hairline around every tile. */
export declare const TILE_BORDER = "rgba(255,255,255,0.18)";
export type TileTintId = 'graphite' | 'moss' | 'slate' | 'forest' | 'pine' | 'jade' | 'teal' | 'lagoon' | 'petrol' | 'ocean' | 'navy' | 'midnight' | 'cobalt' | 'indigo' | 'twilight' | 'violet' | 'aubergine' | 'plum';
/** The near-black tile backgrounds by name. */
export declare const TILE_TINTS: Readonly<Record<TileTintId, string>>;
/** Ever Platform's tile: pure black, with its gradient figure. */
export declare const PLATFORM_TILE: EverTile;
/** The tile of an entry that has none of its own. */
export declare const DEFAULT_TILE: EverTile;
/** App id → tile. Colours only: no hostnames, so any host may bundle it. */
export declare const APP_TILES: Readonly<Record<string, EverTile>>;
