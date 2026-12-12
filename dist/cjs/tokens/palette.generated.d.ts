import type { EverFigure, FigureSlot } from './types.js';
export type FigureSlotId = 'violet-1' | 'violet-2' | 'violet-3' | 'violet-4' | 'violet-5' | 'violet-6' | 'magenta-1' | 'magenta-2' | 'magenta-3' | 'magenta-4' | 'magenta-5' | 'pink-1' | 'pink-2' | 'pink-3' | 'pink-4' | 'pink-5' | 'rose-1' | 'rose-2' | 'rose-3' | 'rose-4' | 'rose-5';
export declare const PLATFORM_FIGURE: EverFigure;
export declare const FIGURE_SLOTS: Readonly<Record<FigureSlotId, FigureSlot>>;
/** App id → figure. Colours only: no hostnames, so any host may bundle it. */
export declare const APP_FIGURES: Readonly<Record<string, EverFigure>>;
