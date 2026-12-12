import type { EverFigure, EverTile } from '../tokens/types.js';
export declare const MARK_PATH = "M0.301305 30.0417L0.581185 29.3889L4.20635 20.9338L4.20144 20.9242L0.334577 13.3102L0.0104603 12.6721L0.71239 12.4846L9.19627 10.2172L13.1922 1.54579L13.4927 0.893555L14.0859 1.31128L22.1152 6.96599L31.5808 4.42609L32.3695 4.21448L32.336 5.01473L31.9353 14.6145L39.3953 20.0675L40 20.5095L39.4223 20.9851L32.259 26.8807V26.8843L32.243 26.8973L31.9502 36.4851L31.9289 37.179L31.2344 37.0415L22.0143 35.2168L15.0316 40.6565L14.4535 41.1069L14.1245 40.4591L9.84483 32.0334L9.83811 32.0214L1.00836 30.1884L0.301305 30.0417ZM1.96323 29.1895L4.90946 22.3182L9.15843 30.6832L1.96323 29.1895ZM10.6516 30.9931L10.6745 31.0382L21.7022 33.9188L31.048 26.3458L30.7375 15.2001L30.7151 15.1837L30.7182 15.1073L21.8593 8.24458L10.05 11.2081L5.52582 20.9027L10.6516 30.9931ZM14.8657 39.2896L11.3843 32.4357L20.5803 34.8377L14.8657 39.2896ZM30.7765 35.7562L23.1683 34.2506L31.0167 27.8909L30.7765 35.7562ZM38.0756 20.5639L32.2172 25.3857L31.9583 16.0925L38.0756 20.5639ZM31.1081 5.7671L30.7787 13.6611L23.2948 7.86365L31.1081 5.7671ZM13.9812 2.67982L20.6111 7.34897L10.6813 9.84084L13.9812 2.67982ZM1.72897 13.4267L8.55107 11.6035L4.84103 19.5536L1.72897 13.4267ZM38.8031 18.0737L33.1326 6.90982L32.7945 7.07455L38.4651 18.2384L38.8031 18.0737ZM15.8809 1.53828L29.1717 4.18404L29.0965 4.54643L15.8057 1.90068L15.8809 1.53828ZM2.31222 10.6603L11.1714 2.64427L10.9153 2.37262L2.05606 10.3887L2.31222 10.6603ZM0.677161 15.1468L0.377393 27.2163L0 27.2072L0.29976 15.1379L0.677161 15.1468ZM12.6515 39.1303L2.54456 31.3383L2.3111 31.6289L12.4181 39.4208L12.6515 39.1303ZM29.3893 38.1013L17.4202 40.8246L17.3348 40.4644L29.3039 37.7409L29.3893 38.1013ZM32.8416 34.9313L38.7593 22.992L38.4196 22.8304L32.5019 34.7697L32.8416 34.9313Z";
export declare const MARK_VIEW_BOX = "0 0 40 42";
/** The gradient runs left to right across the figure, as on ever.co. */
export declare const MARK_GRADIENT: {
    readonly x1: 0.807175;
    readonly y1: 7.04867;
    readonly x2: 40.6148;
    readonly y2: 7.78312;
};
/** One turn in nine seconds, linear, forever; still under reduced motion. */
export declare const MARK_SPIN_SECONDS = 9;
/** The bump: 1 → 1.18 → 1, transform only, while the turn goes on. */
export declare const MARK_BUMP_MS = 250;
export declare const MARK_BUMP_SCALE = 1.18;
export declare const MARK_DEFAULT_SIZE = 32;
export interface MarkColorInput {
    /** A catalog id ("gauzy"): the product's figure. */
    app?: string;
    /** Explicit stops win over `app`. */
    from?: string;
    to?: string;
    via?: string;
    /** The pair for dark backgrounds, when `from`/`to` are given by hand. */
    onDark?: {
        from: string;
        to: string;
    };
}
/** The colours a figure is drawn in: explicit stops, else the product's, else Ever Platform's. */
export declare function markColors(input?: MarkColorInput): EverFigure;
/** A gradient id no other figure on the page has. React hosts use `useId` instead, so server and client agree. */
export declare function nextMarkId(): string;
export interface MarkSvgOptions extends MarkColorInput {
    /** Width and height in pixels. Default 32. */
    size?: number;
    /** Gradient id; give one when several pictures share a document. */
    id?: string;
    /** Draw the dark-background pair. */
    theme?: 'light' | 'dark';
    /** Add `prefers-color-scheme` rules, so one file serves light and dark browser chrome (favicons). */
    adaptive?: boolean;
    /** Extra line weight in figure units (the figure is 40 wide), for 16 and 32 px icons where its lines thin out. */
    weight?: number;
    /** An accessible name. Without one the picture is hidden from assistive technology. */
    title?: string;
}
/**
 * The figure as a self-contained, still SVG string: inline colours, no CSS, no script. For favicons, emails,
 * Open Graph pictures and any place that cannot run the live figure.
 */
export declare function markSvg(options?: MarkSvgOptions): string;
export interface MarkHtmlOptions extends MarkColorInput {
    size?: number;
    id?: string;
    /** Turns by default. */
    spin?: boolean;
    /** Pin the pair instead of following a `.dark` or `[data-theme="dark"]` ancestor. */
    theme?: 'light' | 'dark';
    /** Extra line weight in figure units, for sizes under about 28 px. */
    weight?: number;
    className?: string;
    title?: string;
}
/** The inline custom properties a live figure carries: its light pair and, when it has one, its dark pair. */
export declare function markStyle(figure: EverFigure): Record<string, string>;
/**
 * The live figure as an HTML string for hosts without React. Needs `@ever-co/ui/mark/mark.css` on the page:
 * the stylesheet turns it, stops it under reduced motion and swaps the pair on a dark background.
 */
export declare function markHtml(options?: MarkHtmlOptions): string;
/** The figure's width as a share of its tile, and the tile's corner as a share of its side. */
export declare const TILE_FIGURE_SHARE = 0.68;
export declare const TILE_CORNER_SHARE = 0.25;
/** Where the figure sits in a tile of `size` pixels, and how round the tile's corner is. */
export declare function tileBox(size: number): {
    corner: number;
    x: number;
    y: number;
    width: number;
    height: number;
};
export interface TileSvgOptions {
    /** The tile to draw: `EVER_APPS[n].tile`, or `tileOfApp(id)` from `@ever-co/ui/tokens`. */
    tile: EverTile;
    /** Width and height in pixels. Default 32. */
    size?: number;
    /** Gradient id (Ever Platform's tile only); give one when several pictures share a document. */
    id?: string;
    /** Extra line weight in figure units (the figure is 40 wide), for tiles under about 40 px. */
    weight?: number;
    className?: string;
    /** An accessible name. Without one the picture is hidden from assistive technology. */
    title?: string;
}
/**
 * A product's tile as a self-contained, still SVG string: a rounded square in the product's near-black tint, a
 * one-pixel light hairline, and the figure on it in white (Ever Platform: a black tile and its gradient figure).
 * The same in a light and a dark theme. No CSS, no script.
 */
export declare function tileSvg(options: TileSvgOptions): string;
/**
 * Bumps a live figure once: a little bigger and back in 250 ms while it keeps turning. Does nothing under
 * reduced motion. Only `scale` moves, so nothing around the figure shifts.
 */
export declare function bump(element: Element | null | undefined): void;
