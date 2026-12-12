/** How long the mouse rests on a tile before its tooltip shows (PLAN §2.5). Focus shows it at once. */
export declare const TOOLTIP_DELAY_MS = 300;
export interface TooltipPlacement {
    left: number;
    top: number;
    side: 'right' | 'left';
}
interface Box {
    left: number;
    top: number;
    right: number;
    bottom: number;
    height: number;
}
/**
 * Where a tooltip sits: right of its tile, centred on it; left of it when the right has no room (a bar on the
 * right edge); always inside the window.
 */
export declare function placeTooltip(anchor: Box, tip: {
    width: number;
    height: number;
}, viewport: {
    width: number;
    height: number;
}, prefer?: 'right' | 'left'): TooltipPlacement;
export interface TooltipsOptions {
    theme?: 'light' | 'dark' | undefined;
    /** A class on the tooltip, for a host's own look. */
    className?: string | undefined;
}
export interface TooltipsHandle {
    hide(): void;
    setTheme(theme: 'light' | 'dark' | undefined): void;
    destroy(): void;
}
/**
 * Tooltips for every element under `root` that carries `data-tip-title` (and optionally `data-tip-line`,
 * `data-tip-chip`). A mouse resting for 300 ms shows one, keyboard focus shows it at once, Escape hides it. A
 * touch never shows one: a tap goes straight to the app. The tooltip is drawn at the end of <body>, so no scroll
 * area clips it. It is for the eye only (`aria-hidden`): the element carries its own accessible name and
 * description, which are there whether or not a tooltip shows.
 */
export declare function attachTooltips(root: HTMLElement, options?: TooltipsOptions): TooltipsHandle;
export {};
