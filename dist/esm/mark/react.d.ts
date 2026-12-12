import { type SVGProps } from 'react';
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
