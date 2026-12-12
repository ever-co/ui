import { type SVGProps } from 'react';
import type { EverTile } from '../tokens/types.js';
import { type MarkColorInput } from './index.js';
export interface EverMarkProps extends MarkColorInput, Omit<SVGProps<SVGSVGElement>, 'from' | 'to' | 'ref'> {
    /** Width and height in pixels; a class such as `size-6` on the figure overrides it. Default 32. */
    size?: number;
    /** The figure turns once in nine seconds. Default true; it always stands still under reduced motion. */
    spin?: boolean;
    /** While true the figure bumps once (1 → 1.18 → 1 in 250 ms). `bump()` from `@ever-co/ui/mark` does the same from code. */
    bumping?: boolean;
    /** Pin the light or the dark pair instead of following a `.dark` / `[data-theme="dark"]` ancestor. */
    theme?: 'light' | 'dark';
    /** An accessible name. Without one the figure is decoration and hidden from assistive technology. */
    title?: string;
    /** Extra line weight in figure units (the figure is 40 wide), for sizes under about 28 px where its lines thin out. */
    weight?: number;
    /** Accepted so today's `<EverMark disableBlend />` keeps compiling. The figure never blends: a blend changes its colour. */
    disableBlend?: boolean;
}
/**
 * The Ever figure. `app` picks a product's colours (`<EverMark app="gauzy" />`); without it the figure is Ever
 * Platform's pink → cyan. Server-safe: no effects, and the gradient id comes from `useId`, so several figures on
 * one page never share a gradient and server and client markup agree. Needs `@ever-co/ui/mark/mark.css`.
 */
export declare const EverMark: import("react").ForwardRefExoticComponent<EverMarkProps & import("react").RefAttributes<SVGSVGElement>>;
export interface EverTilePictureProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
    /** The tile to draw: `EVER_APPS[n].tile`, or `tileOfApp(id)` from `@ever-co/ui/tokens`. */
    tile: EverTile;
    /** Width and height in pixels. Default 32. */
    size?: number;
    /** Extra line weight in figure units (the figure is 40 wide), for tiles under about 40 px. */
    weight?: number;
    /** An accessible name. Without one the tile is decoration and hidden from assistive technology. */
    title?: string;
}
/**
 * A tile by its colours: a rounded square in a near-black tint, a one-pixel light hairline, the figure on it in
 * white (or, for Ever Platform, in its gradient on black). The same in a light and a dark theme. Needs no CSS.
 * Server-safe.
 */
export declare function EverTilePicture({ tile, size, weight, title, className, ...rest }: EverTilePictureProps): import("react").JSX.Element;
export interface EverAppTileProps extends Omit<EverTilePictureProps, 'tile'> {
    /** A catalog id ("gauzy"): that product's tile. An id the palette does not know gets the neutral tile. */
    app?: string;
    /** The tile itself, for an entry that is not in the catalog. Wins over `app`. */
    tile?: EverTile;
}
/**
 * A product's tile as lists draw it: `<EverAppTile app="gauzy" size={48} />`. The product's near-black rounded
 * square, a light hairline, the figure in white; Ever Platform's is black with its gradient figure. The same in
 * a light and a dark theme, and it needs no CSS. Server-safe.
 */
export declare function EverAppTile({ app, tile, ...rest }: EverAppTileProps): import("react").JSX.Element;
