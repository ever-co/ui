import { tileSvg } from '../../mark/index.js';
import { DEFAULT_TILE } from '../../tokens/palette.generated.js';
import type { SwitcherEntry } from '../links.js';

/** Text made safe for an HTML string, in content and inside a quoted attribute. */
export function esc(value: unknown): string {
	return String(value ?? '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

/** ` name="value"` for every attribute that has a value; `true` writes the bare name, `false` and null nothing. */
export function attrs(map: Readonly<Record<string, string | number | boolean | null | undefined>>): string {
	let out = '';
	for (const [name, value] of Object.entries(map)) {
		if (value === false || value === null || value === undefined) {
			continue;
		}
		out += value === true ? ` ${name}` : ` ${name}="${esc(value)}"`;
	}
	return out;
}

// The drawn signs. Plain strings, so a bundler can drop the ones a page does not use: 16 px (the two arrows of
// the list are 12 px), in the text colour, hidden from assistive technology. The gear has eight flat teeth
// between radius 5 and 6.7 around its hub.

/** The signs the list and the rail use. */
export const ICON = {
	plus: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3.25v9.5M3.25 8h9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
	check:
		'<svg class="ever-sw-check" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
	gear: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6.88 3.13L7.13 1.36L8.87 1.36L9.12 3.13L10.65 3.76L12.08 2.68L13.32 3.92L12.24 5.35L12.87 6.88L14.64 7.13L14.64 8.87L12.87 9.12L12.24 10.65L13.32 12.08L12.08 13.32L10.65 12.24L9.12 12.87L8.87 14.64L7.13 14.64L6.88 12.87L5.35 12.24L3.92 13.32L2.68 12.08L3.76 10.65L3.13 9.12L1.36 8.87L1.36 7.13L3.13 6.88L3.76 5.35L2.68 3.92L3.92 2.68L5.35 3.76Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.3"/></svg>',
	more: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
	next: '<svg class="ever-sw-icon" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m4.5 2.5 3.5 3.5-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

/** The signs only the settings blocks use: kept apart, so a page that shows the list alone does not carry them. */
export const SETTINGS_ICON = {
	up: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 9.5 4-4 4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
	down: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6.5 4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
	grip: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="6" cy="4" r="1.1" fill="currentColor"/><circle cx="10" cy="4" r="1.1" fill="currentColor"/><circle cx="6" cy="8" r="1.1" fill="currentColor"/><circle cx="10" cy="8" r="1.1" fill="currentColor"/><circle cx="6" cy="12" r="1.1" fill="currentColor"/><circle cx="10" cy="12" r="1.1" fill="currentColor"/></svg>',
	pin: '<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M9.6 2.2 13.8 6.4 11.9 7 9.7 9.2 9.4 12 4 6.6 6.8 6.3 9 4.1Z M6.6 9.4 3 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
	close:
		'<svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

/** The first letter of a name, for the tile of an app that has neither figure nor picture. */
export function firstLetter(name: string): string {
	return Array.from(name.trim())[0]?.toLocaleUpperCase() ?? '';
}

/** What an entry's tile holds, and which kind it is: a product's tile, a person's own picture, or a letter. */
export interface TileContent {
	html: string;
	/** `null`: a product's tile, a picture that fills its box. Else the box draws the tile around the content. */
	kind: 'picture' | 'letter' | null;
}

/**
 * An entry's tile. An Ever product: its near-black tile with the figure in white, the same in both themes (an
 * entry without a tile of its own gets the neutral one). A person's own app: its picture, or its first letter.
 */
export function tileContent(entry: SwitcherEntry, size: number, weight: number, pictureSize: number, id: string): TileContent {
	if (entry.tile || entry.figure) {
		return { html: tileSvg({ tile: entry.tile ?? DEFAULT_TILE, size, weight, id }), kind: null };
	}
	if (entry.icon) {
		return {
			html: `<img class="ever-sw-picture" src="${esc(entry.icon)}" alt="" width="${pictureSize}" height="${pictureSize}" loading="lazy" decoding="async">`,
			kind: 'picture'
		};
	}
	return { html: `<span class="ever-sw-letter" aria-hidden="true">${esc(firstLetter(entry.shortName))}</span>`, kind: 'letter' };
}

/** The tile in a box of its own: `<span class="…">`. */
export function tileHtml(className: string, entry: SwitcherEntry, size: number, weight: number, pictureSize: number, id: string): string {
	const tile = tileContent(entry, size, weight, pictureSize, id);
	return `<span${attrs({ class: className, 'data-tile': tile.kind })}>${tile.html}</span>`;
}

let counter = 0;

/** A prefix for the ids one mounted block gives its parts, unlike any other block's on the page. */
export function nextBlockId(kind: string): string {
	counter += 1;
	return `ever-${kind}-${counter}`;
}
