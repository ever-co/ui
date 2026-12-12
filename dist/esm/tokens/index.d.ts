import type { EverFigure } from './types.js';
export { contrast, deltaE2000, hexToOklch, luminance, mixHex, oklchToHex } from './color.js';
export type { FigureSlotId } from './palette.generated.js';
export { APP_FIGURES, FIGURE_SLOTS, PLATFORM_FIGURE } from './palette.generated.js';
export type { EverFigure, FigureSlot } from './types.js';
/** The figure of an Ever app by its catalog id. An id the palette does not know gets the Platform figure. */
export declare function figureOfApp(appId: string | undefined): EverFigure;
/** The figure of a palette slot ("violet-3"), or undefined when there is no such slot. */
export declare function figureOfSlot(slot: string): EverFigure | undefined;
