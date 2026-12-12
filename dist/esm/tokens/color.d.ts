/**
 * Colour math for the figure palette: sRGB, OKLCH, CIELAB, CIEDE2000 and WCAG contrast.
 * No dependencies and no DOM, so the palette tools and the tests run it in Node as it is.
 */
export interface Rgb {
    r: number;
    g: number;
    b: number;
}
export interface Oklch {
    l: number;
    c: number;
    h: number;
}
export interface Lab {
    l: number;
    a: number;
    b: number;
}
/** "#FF1CF7" → channels in 0–1. */
export declare function hexToRgb(hex: string): Rgb;
export declare function rgbToHex(rgb: Rgb): string;
export declare function hexToOklch(hex: string): Oklch;
/** The largest chroma sRGB can show at this lightness and hue. */
export declare function maxChroma(l: number, h: number): number;
/** OKLCH → hex. A chroma sRGB cannot show is lowered to the largest one it can (hue and lightness kept). */
export declare function oklchToHex(color: Oklch): string;
/** The colour halfway between two colours, mixed in OKLab: what the eye reads as a gradient's overall colour. */
export declare function mixHex(from: string, to: string, amount?: number): string;
/** WCAG 2 relative luminance, 0 (black) to 1 (white). */
export declare function luminance(hex: string): number;
/** WCAG 2 contrast ratio, 1 to 21. */
export declare function contrast(first: string, second: string): number;
/** sRGB hex → CIELAB under D65. */
export declare function hexToLab(hex: string): Lab;
/** CIEDE2000 colour difference (Sharma, Wu, Dalal 2005), with all three weights at 1. */
export declare function deltaE2000(first: string, second: string): number;
