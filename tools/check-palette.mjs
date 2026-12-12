// Checks the figure palette (tokens/palette.json) and its use by the catalog (catalog/apps.json).
// Run: `pnpm check:palette` (add --json for the data the palette sheet prints). Also a unit test.
//
// The rules (PLAN §2.2), all of them errors:
//   1. Platform is exactly #FF1CF7 → #00F0FF, and it is the only figure with cyan in it.
//   2. No stop in the blue band. PLAN says OKLCH hue 195°–262°; sRGB blue itself sits at 264° and colours up to
//      about 285° still read as blue, so the band here is 195°–285°.
//   3. Any two figures differ: ΔE2000 ≥ 10 between their mid-colours and ≥ 8 between their `from` stops.
//   4. Every figure has ≥ 3:1 contrast on the light header (#FFFFFF) and on the dark one (#000000), or it has an
//      `onDark` pair that does. Platform is exempt: the owner keeps today's rendering.
//   5. Every catalog entry has its own slot; a slot is never shared; an entry without a slot fails.
//   6. On a dark header the figures (the `onDark` pairs and the ones that need none) still differ from each
//      other: ΔE2000 ≥ 5.5 between mid-colours and ≥ 4.5 between `from` stops. Softer on purpose: on a dark
//      header a figure stands alone; the switcher lists every figure on a light tile.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { contrast, deltaE2000, hexToOklch, mixHex } from '../src/tokens/color.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const RULES = {
	platform: { from: '#FF1CF7', to: '#00F0FF' },
	blueBand: [195, 285],
	/** Below this chroma a colour is black or grey to the eye and has no hue to judge. */
	hueChromaFloor: 0.02,
	midDeltaE: 10,
	fromDeltaE: 8,
	darkMidDeltaE: 5.5,
	darkFromDeltaE: 4.5,
	contrast: 3,
	lightBackground: '#FFFFFF',
	darkBackground: '#000000'
};

function isBlue(hex) {
	const { c, h } = hexToOklch(hex);
	return c >= RULES.hueChromaFloor && h >= RULES.blueBand[0] && h <= RULES.blueBand[1];
}

function pairs(figures, pick, midFloor, fromFloor, label, errors) {
	const list = [];
	for (let first = 0; first < figures.length; first += 1) {
		for (let second = first + 1; second < figures.length; second += 1) {
			const a = pick(figures[first]);
			const b = pick(figures[second]);
			const mid = deltaE2000(mixHex(a.from, a.to), mixHex(b.from, b.to));
			const from = deltaE2000(a.from, b.from);
			list.push({ a: figures[first].id, b: figures[second].id, mid, from });
			if (mid < midFloor) {
				errors.push(`${label}: ${figures[first].id} and ${figures[second].id} are too alike (mid ΔE ${mid.toFixed(1)} < ${midFloor})`);
			}
			if (from < fromFloor) {
				errors.push(`${label}: ${figures[first].id} and ${figures[second].id} start too alike (from ΔE ${from.toFixed(1)} < ${fromFloor})`);
			}
		}
	}
	return list.sort((x, y) => x.mid / midFloor - y.mid / midFloor);
}

/** Returns { errors, figures, lightPairs, darkPairs, freeSlots, reservedSlots }. No errors = the palette may ship. */
export function checkPalette(sources) {
	const catalog = sources?.catalog ?? JSON.parse(readFileSync(join(root, 'catalog/apps.json'), 'utf8'));
	const palette = sources?.palette ?? JSON.parse(readFileSync(join(root, 'tokens/palette.json'), 'utf8'));
	const errors = [];

	if (palette.platform.from !== RULES.platform.from || palette.platform.to !== RULES.platform.to) {
		errors.push(`platform must stay ${RULES.platform.from} → ${RULES.platform.to}`);
	}

	const used = new Map();
	const figures = [];
	for (const app of catalog.apps) {
		if (!app.slot) {
			errors.push(`${app.id} has no slot: add one to tokens/palette.json and name it in catalog/apps.json`);
			continue;
		}
		if (used.has(app.slot)) {
			errors.push(`${app.id} and ${used.get(app.slot)} share the slot ${app.slot}`);
			continue;
		}
		used.set(app.slot, app.id);
		const isPlatform = app.slot === 'platform';
		if (isPlatform !== (app.id === 'platform')) {
			errors.push(`the platform figure belongs to the platform entry only (found on ${app.id})`);
			continue;
		}
		const slot = isPlatform ? palette.platform : palette.slots[app.slot];
		if (!slot) {
			errors.push(`${app.id} names the slot ${app.slot}, which the palette does not have: no free slot, no new app`);
			continue;
		}
		figures.push({ id: app.id, slot: app.slot, from: slot.from, to: slot.to, onDark: slot.onDark, isPlatform });
	}

	for (const figure of figures) {
		const stops = [
			['from', figure.from],
			['to', figure.to]
		];
		if (figure.onDark) {
			stops.push(['onDark.from', figure.onDark.from], ['onDark.to', figure.onDark.to]);
		}
		for (const [name, hex] of stops) {
			const isPlatformCyan = figure.isPlatform && name === 'to';
			if (!isPlatformCyan && isBlue(hex)) {
				errors.push(`${figure.id}: ${name} ${hex} is in the blue band (hue ${hexToOklch(hex).h.toFixed(0)}°)`);
			}
		}

		const mid = mixHex(figure.from, figure.to);
		figure.mid = mid;
		figure.onLight = contrast(mid, RULES.lightBackground);
		figure.onDarkBase = contrast(mid, RULES.darkBackground);
		figure.darkPair = figure.onDark ?? { from: figure.from, to: figure.to };
		figure.darkMid = mixHex(figure.darkPair.from, figure.darkPair.to);
		figure.onDarkShown = contrast(figure.darkMid, RULES.darkBackground);
		if (figure.isPlatform) {
			continue;
		}
		if (figure.onLight < RULES.contrast) {
			errors.push(`${figure.id}: ${figure.onLight.toFixed(2)}:1 on the light header, needs ${RULES.contrast}:1`);
		}
		if (figure.onDarkShown < RULES.contrast) {
			const fix = figure.onDark ? 'its onDark pair is too dark' : 'it needs an onDark pair';
			errors.push(`${figure.id}: ${figure.onDarkShown.toFixed(2)}:1 on the dark header, needs ${RULES.contrast}:1 (${fix})`);
		}
	}

	const lightPairs = pairs(figures, (figure) => figure, RULES.midDeltaE, RULES.fromDeltaE, 'light', errors);
	const darkPairs = pairs(figures, (figure) => figure.darkPair, RULES.darkMidDeltaE, RULES.darkFromDeltaE, 'dark', errors);
	// A reserved slot is held for a product that is not listed yet: nobody else may take it.
	const reservedSlots = palette.reserved ?? {};
	for (const [slot, holder] of Object.entries(reservedSlots)) {
		if (!palette.slots[slot]) {
			errors.push(`reserved: the slot "${slot}" (held for ${holder}) does not exist`);
		}
		const taker = catalog.apps.find((app) => app.slot === slot && app.id !== holder);
		if (taker) {
			errors.push(`${taker.id}: the slot "${slot}" is reserved for ${holder}`);
		}
	}
	const freeSlots = Object.keys(palette.slots).filter((slot) => !used.has(slot) && !(slot in reservedSlots));

	return { errors, figures, lightPairs, darkPairs, freeSlots, reservedSlots };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
	const result = checkPalette();
	if (process.argv.includes('--json')) {
		console.log(JSON.stringify(result, null, 2));
	} else {
		console.log('id         slot        from     to       on light  on dark   dark pair');
		for (const figure of result.figures) {
			const dark = figure.onDark ? `${figure.onDark.from} ${figure.onDark.to}` : '(same)';
			const exempt = figure.isPlatform ? ' (kept as it is today)' : '';
			console.log(
				`${figure.id.padEnd(10)} ${figure.slot.padEnd(11)} ${figure.from}  ${figure.to}  ${figure.onLight.toFixed(2).padStart(5)}:1  ${figure.onDarkShown.toFixed(2).padStart(5)}:1  ${dark}${exempt}`
			);
		}
		const show = (pair) => `${pair.a}/${pair.b} mid ${pair.mid.toFixed(1)} from ${pair.from.toFixed(1)}`;
		console.log(`\nMost alike on a light background (needs mid ≥ ${RULES.midDeltaE}, from ≥ ${RULES.fromDeltaE}):`);
		for (const pair of result.lightPairs.slice(0, 6)) {
			console.log(`  ${show(pair)}`);
		}
		console.log(`Most alike on a dark background (needs mid ≥ ${RULES.darkMidDeltaE}, from ≥ ${RULES.darkFromDeltaE}):`);
		for (const pair of result.darkPairs.slice(0, 6)) {
			console.log(`  ${show(pair)}`);
		}
		console.log(`\nFree slots: ${result.freeSlots.length === 0 ? 'none (a new app needs a new slot first)' : result.freeSlots.join(', ')}`);
		const reserved = Object.entries(result.reservedSlots).map(([slot, holder]) => `${slot} (for ${holder})`);
		if (reserved.length > 0) {
			console.log(`Reserved slots: ${reserved.join(', ')}`);
		}
	}
	if (result.errors.length > 0) {
		console.error(`\n${result.errors.length} palette error(s):`);
		for (const error of result.errors) {
			console.error(`  ✗ ${error}`);
		}
		process.exit(1);
	}
	if (!process.argv.includes('--json')) {
		console.log(`\nPalette OK: ${result.figures.length} figures.`);
	}
}
