import { markHtml } from '../../mark/index.js';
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

const icon = (body: string, className = 'ever-sw-icon', size = 16) =>
	`<svg class="${className}" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" aria-hidden="true">${body}</svg>`;

const stroke = 'stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';

// Eight flat teeth between radius 5 and 6.7 around a 16 px box, and the hub.
const GEAR_PATH =
	'M6.88 3.13L7.13 1.36L8.87 1.36L9.12 3.13L10.65 3.76L12.08 2.68L13.32 3.92L12.24 5.35L12.87 6.88L14.64 7.13L14.64 8.87L12.87 9.12L12.24 10.65L13.32 12.08L12.08 13.32L10.65 12.24L9.12 12.87L8.87 14.64L7.13 14.64L6.88 12.87L5.35 12.24L3.92 13.32L2.68 12.08L3.76 10.65L3.13 9.12L1.36 8.87L1.36 7.13L3.13 6.88L3.76 5.35L2.68 3.92L3.92 2.68L5.35 3.76Z';

/** The drawn signs the switcher uses. Each is 16 px, takes the text colour and is hidden from assistive technology. */
export const ICON = {
	plus: icon(`<path d="M8 3.25v9.5M3.25 8h9.5" ${stroke}/>`),
	check: icon(`<path d="m3.5 8.5 3 3 6-7" ${stroke}/>`, 'ever-sw-check'),
	gear: icon(
		`<path d="${GEAR_PATH}" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.3"/>`
	),
	more: `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
	up: icon(`<path d="m4 9.5 4-4 4 4" ${stroke}/>`),
	down: icon(`<path d="m4 6.5 4 4 4-4" ${stroke}/>`),
	grip: icon(
		'<circle cx="6" cy="4" r="1.1" fill="currentColor"/><circle cx="10" cy="4" r="1.1" fill="currentColor"/><circle cx="6" cy="8" r="1.1" fill="currentColor"/><circle cx="10" cy="8" r="1.1" fill="currentColor"/><circle cx="6" cy="12" r="1.1" fill="currentColor"/><circle cx="10" cy="12" r="1.1" fill="currentColor"/>'
	),
	pin: icon(`<path d="M9.6 2.2 13.8 6.4 11.9 7 9.7 9.2 9.4 12 4 6.6 6.8 6.3 9 4.1Z M6.6 9.4 3 13" ${stroke}/>`),
	close: icon(`<path d="m4 4 8 8M12 4l-8 8" ${stroke}/>`)
};

/** The first letter of a name, for the tile of an app that has neither figure nor picture. */
export function firstLetter(name: string): string {
	return Array.from(name.trim())[0]?.toLocaleUpperCase() ?? '';
}

/**
 * What sits on an entry's tile: an Ever product's figure (always its first pair: the tile is white in both
 * themes); for a person's own app its picture, or its first letter.
 */
export function tilePicture(entry: SwitcherEntry, size: number, weight: number, markId: string): string {
	if (entry.figure) {
		return markHtml({
			from: entry.figure.from,
			to: entry.figure.to,
			via: entry.figure.via,
			onDark: entry.figure.onDark,
			size,
			weight,
			spin: false,
			theme: 'light',
			id: markId
		});
	}
	if (entry.icon) {
		return `<img class="ever-sw-picture" src="${esc(entry.icon)}" alt="" width="${size}" height="${size}" loading="lazy" decoding="async">`;
	}
	return `<span class="ever-sw-letter" aria-hidden="true">${esc(firstLetter(entry.shortName))}</span>`;
}

let counter = 0;

/** A prefix for the ids one mounted block gives its parts, unlike any other block's on the page. */
export function nextBlockId(kind: string): string {
	counter += 1;
	return `ever-${kind}-${counter}`;
}
