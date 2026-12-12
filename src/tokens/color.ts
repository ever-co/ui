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

const HEX = /^#?([0-9a-f]{6})$/i;

/** "#FF1CF7" → channels in 0–1. */
export function hexToRgb(hex: string): Rgb {
	const match = HEX.exec(hex.trim());
	if (!match?.[1]) {
		throw new Error(`Not a six-digit hex colour: ${hex}`);
	}
	const value = Number.parseInt(match[1], 16);
	return { r: ((value >> 16) & 255) / 255, g: ((value >> 8) & 255) / 255, b: (value & 255) / 255 };
}

function channelToHex(channel: number): string {
	const byte = Math.round(Math.min(1, Math.max(0, channel)) * 255);
	return byte.toString(16).padStart(2, '0');
}

export function rgbToHex(rgb: Rgb): string {
	return `#${channelToHex(rgb.r)}${channelToHex(rgb.g)}${channelToHex(rgb.b)}`.toUpperCase();
}

function toLinear(channel: number): number {
	return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function toGamma(channel: number): number {
	return channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
}

function rgbToOklab(rgb: Rgb): Lab {
	const r = toLinear(rgb.r);
	const g = toLinear(rgb.g);
	const b = toLinear(rgb.b);
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return {
		l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
	};
}

/** Linear-light channels, which may fall outside 0–1 when the colour is out of the sRGB gamut. */
function oklabToLinearRgb(lab: Lab): Rgb {
	const l = (lab.l + 0.3963377774 * lab.a + 0.2158037573 * lab.b) ** 3;
	const m = (lab.l - 0.1055613458 * lab.a - 0.0638541728 * lab.b) ** 3;
	const s = (lab.l - 0.0894841775 * lab.a - 1.291485548 * lab.b) ** 3;
	return {
		r: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
	};
}

export function hexToOklch(hex: string): Oklch {
	const lab = rgbToOklab(hexToRgb(hex));
	const hue = (Math.atan2(lab.b, lab.a) * 180) / Math.PI;
	return { l: lab.l, c: Math.hypot(lab.a, lab.b), h: (hue + 360) % 360 };
}

function oklchToLab(color: Oklch): Lab {
	const radians = (color.h * Math.PI) / 180;
	return { l: color.l, a: color.c * Math.cos(radians), b: color.c * Math.sin(radians) };
}

const GAMUT_EPSILON = 0.0005;

function isInGamut(rgb: Rgb): boolean {
	return [rgb.r, rgb.g, rgb.b].every((channel) => channel >= -GAMUT_EPSILON && channel <= 1 + GAMUT_EPSILON);
}

/** The largest chroma sRGB can show at this lightness and hue. */
export function maxChroma(l: number, h: number): number {
	let low = 0;
	let high = 0.4;
	for (let step = 0; step < 24; step += 1) {
		const middle = (low + high) / 2;
		if (isInGamut(oklabToLinearRgb(oklchToLab({ l, c: middle, h })))) {
			low = middle;
		} else {
			high = middle;
		}
	}
	return low;
}

/** OKLCH → hex. A chroma sRGB cannot show is lowered to the largest one it can (hue and lightness kept). */
export function oklchToHex(color: Oklch): string {
	const chroma = Math.min(color.c, maxChroma(color.l, color.h));
	const linear = oklabToLinearRgb(oklchToLab({ l: color.l, c: chroma, h: color.h }));
	return rgbToHex({ r: toGamma(Math.max(0, linear.r)), g: toGamma(Math.max(0, linear.g)), b: toGamma(Math.max(0, linear.b)) });
}

/** The colour halfway between two colours, mixed in OKLab: what the eye reads as a gradient's overall colour. */
export function mixHex(from: string, to: string, amount = 0.5): string {
	const start = rgbToOklab(hexToRgb(from));
	const end = rgbToOklab(hexToRgb(to));
	const lab: Lab = {
		l: start.l + (end.l - start.l) * amount,
		a: start.a + (end.a - start.a) * amount,
		b: start.b + (end.b - start.b) * amount
	};
	const linear = oklabToLinearRgb(lab);
	return rgbToHex({ r: toGamma(Math.max(0, linear.r)), g: toGamma(Math.max(0, linear.g)), b: toGamma(Math.max(0, linear.b)) });
}

/** WCAG 2 relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
	const rgb = hexToRgb(hex);
	return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

/** WCAG 2 contrast ratio, 1 to 21. */
export function contrast(first: string, second: string): number {
	const a = luminance(first);
	const b = luminance(second);
	return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const D65 = { x: 0.95047, y: 1, z: 1.08883 };

function labPivot(value: number): number {
	return value > 216 / 24389 ? Math.cbrt(value) : ((24389 / 27) * value + 16) / 116;
}

/** sRGB hex → CIELAB under D65. */
export function hexToLab(hex: string): Lab {
	const rgb = hexToRgb(hex);
	const r = toLinear(rgb.r);
	const g = toLinear(rgb.g);
	const b = toLinear(rgb.b);
	const x = labPivot((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / D65.x);
	const y = labPivot((0.2126729 * r + 0.7151522 * g + 0.072175 * b) / D65.y);
	const z = labPivot((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / D65.z);
	return { l: 116 * y - 16, a: 500 * (x - y), b: 200 * (y - z) };
}

const RADIANS = Math.PI / 180;

function hueDegrees(b: number, a: number): number {
	if (a === 0 && b === 0) {
		return 0;
	}
	return (Math.atan2(b, a) / RADIANS + 360) % 360;
}

/** CIEDE2000 colour difference (Sharma, Wu, Dalal 2005), with all three weights at 1. */
export function deltaE2000(first: string, second: string): number {
	const lab1 = hexToLab(first);
	const lab2 = hexToLab(second);
	const chroma1 = Math.hypot(lab1.a, lab1.b);
	const chroma2 = Math.hypot(lab2.a, lab2.b);
	const meanChroma = (chroma1 + chroma2) / 2;
	const g = 0.5 * (1 - Math.sqrt(meanChroma ** 7 / (meanChroma ** 7 + 25 ** 7)));
	const a1 = (1 + g) * lab1.a;
	const a2 = (1 + g) * lab2.a;
	const c1 = Math.hypot(a1, lab1.b);
	const c2 = Math.hypot(a2, lab2.b);
	const h1 = hueDegrees(lab1.b, a1);
	const h2 = hueDegrees(lab2.b, a2);

	const deltaL = lab2.l - lab1.l;
	const deltaC = c2 - c1;
	let deltaHue = 0;
	if (c1 * c2 !== 0) {
		deltaHue = h2 - h1;
		if (deltaHue > 180) {
			deltaHue -= 360;
		} else if (deltaHue < -180) {
			deltaHue += 360;
		}
	}
	const deltaH = 2 * Math.sqrt(c1 * c2) * Math.sin((deltaHue / 2) * RADIANS);

	const meanL = (lab1.l + lab2.l) / 2;
	const meanC = (c1 + c2) / 2;
	let meanH = h1 + h2;
	if (c1 * c2 !== 0) {
		if (Math.abs(h1 - h2) <= 180) {
			meanH = (h1 + h2) / 2;
		} else if (h1 + h2 < 360) {
			meanH = (h1 + h2 + 360) / 2;
		} else {
			meanH = (h1 + h2 - 360) / 2;
		}
	}

	const t =
		1 -
		0.17 * Math.cos((meanH - 30) * RADIANS) +
		0.24 * Math.cos(2 * meanH * RADIANS) +
		0.32 * Math.cos((3 * meanH + 6) * RADIANS) -
		0.2 * Math.cos((4 * meanH - 63) * RADIANS);
	const deltaTheta = 30 * Math.exp(-(((meanH - 275) / 25) ** 2));
	const rc = 2 * Math.sqrt(meanC ** 7 / (meanC ** 7 + 25 ** 7));
	const sl = 1 + (0.015 * (meanL - 50) ** 2) / Math.sqrt(20 + (meanL - 50) ** 2);
	const sc = 1 + 0.045 * meanC;
	const sh = 1 + 0.015 * meanC * t;
	const rt = -Math.sin(2 * deltaTheta * RADIANS) * rc;

	return Math.sqrt((deltaL / sl) ** 2 + (deltaC / sc) ** 2 + (deltaH / sh) ** 2 + rt * (deltaC / sc) * (deltaH / sh));
}
