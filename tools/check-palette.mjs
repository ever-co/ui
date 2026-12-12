// Checks the figure palette and the tile palette (tokens/palette.json) and their use by the catalog
// (catalog/apps.json). Run: `pnpm check:palette` (add --json for the data the palette sheet prints). Also a unit
// test.
//
// The figure rules (PLAN §2.2), all of them errors:
//   1. Platform is exactly #FF1CF7 → #00F0FF, and it is the only figure with cyan in it.
//   2. No stop in the blue band. PLAN says OKLCH hue 195°–262°; sRGB blue itself sits at 264° and colours up to
//      about 285° still read as blue, so the band here is 195°–285°. One figure is blue by the owner's choice:
//      Ever Gauzy's. Its stops stay between 245° and 270°, clear of Platform's cyan end (203°) and of the violets
//      (from 285° up), and no other product may take a blue.
//   3. Any two figures differ: ΔE2000 ≥ 10 between their mid-colours and ≥ 8 between their `from` stops.
//   4. Every figure has ≥ 3:1 contrast on the light header (#FFFFFF) and on the dark one (#000000), or it has an
//      `onDark` pair that does. Platform is exempt: the owner keeps today's rendering.
//   5. Every catalog entry has its own slot; a slot is never shared; an entry without a slot fails.
//   6. On a dark header the figures (the `onDark` pairs and the ones that need none) still differ from each
//      other: ΔE2000 ≥ 5.5 between mid-colours and ≥ 4.5 between `from` stops. Softer on purpose: on a dark
//      header a figure stands alone; in the lists each figure is white on its product's tile.
//
// The tile rules, all of them errors. A tile is the rounded square a figure sits on in the lists; it is the same in
// a light and a dark theme:
//   T1. Ever Platform's tile is exactly #000000 and carries its gradient figure. Nobody else has a black tile.
//   T2. Every other tile is a near-black tint: OKLCH lightness 0.14–0.25, chroma ≤ 0.09, and never red (hue
//       outside 330°–40°; a tint with almost no chroma has no hue to judge).
//   T3. Every catalog entry names a tile; a tile is never shared; the tile a host's own entries fall back to exists.
//   T4. Any two tile backgrounds, black included, differ by ΔE2000 ≥ 6.
//   T5. The white figure has ≥ 12:1 contrast on every tile.
//   T6. The hairline is white at 14–20% alpha. Drawn over its tile it has ≥ 1.4:1 against the tile and ≥ 1.3:1
//       against the dark panel, where it is what separates a near-black tile from a near-black surface. On the
//       light panel the tile itself does that: ≥ 12:1 against white.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { contrast, deltaE2000, hexToOklch, hexToRgb, mixHex, rgbToHex } from '../src/tokens/color.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const RULES = {
	platform: { from: '#FF1CF7', to: '#00F0FF' },
	blueBand: [195, 285],
	/** The one blue figure, and where in the band its stops must stay. */
	blueFigure: { app: 'gauzy', hue: [245, 270] },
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

export const TILE_RULES = {
	platform: '#000000',
	lightness: [0.14, 0.25],
	maxChroma: 0.09,
	/** Hues from 330° through 0° to 40°: red, wine, rose, brown-red. */
	redBand: [330, 40],
	deltaE: 6,
	figure: '#FFFFFF',
	figureContrast: 12,
	borderAlpha: [0.14, 0.2],
	hairlineOnTile: 1.4,
	hairlineOnDarkPanel: 1.3,
	tileOnLightPanel: 12,
	/** The switcher's own surfaces (styles.css). */
	lightPanel: '#FFFFFF',
	darkPanel: '#0D0D11'
};

const BORDER = /^rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*(0?\.\d+)\s*\)$/;

/** White at `alpha` over a colour, as a browser paints it: a plain mix of the sRGB channels. */
export function whiteOver(hex, alpha) {
	const { r, g, b } = hexToRgb(hex);
	const over = (channel) => channel * (1 - alpha) + alpha;
	return rgbToHex({ r: over(r), g: over(g), b: over(b) });
}

function isRed(hex) {
	const { c, h } = hexToOklch(hex);
	return c >= RULES.hueChromaFloor && (h >= TILE_RULES.redBand[0] || h <= TILE_RULES.redBand[1]);
}

/** The tile rules. Returns { tiles, tilePairs, freeTiles, border }. */
function checkTiles(catalog, palette, errors) {
	const source = palette.tiles;
	if (!source) {
		errors.push('tokens/palette.json has no tiles');
		return { tiles: [], tilePairs: [], freeTiles: [], border: undefined };
	}
	const alpha = Number(BORDER.exec(source.border ?? '')?.[1]);
	if (!(alpha >= TILE_RULES.borderAlpha[0] && alpha <= TILE_RULES.borderAlpha[1])) {
		errors.push(
			`tiles: the hairline must be white at ${TILE_RULES.borderAlpha[0]}–${TILE_RULES.borderAlpha[1]} alpha (found ${source.border})`
		);
	}
	if (source.platform !== TILE_RULES.platform) {
		errors.push(`tiles: Ever Platform's tile must stay ${TILE_RULES.platform}`);
	}
	if (!source.tints?.[source.fallback]) {
		errors.push(`tiles: the fallback tile "${source.fallback}" does not exist`);
	}
	for (const [name, hex] of Object.entries(source.tints ?? {})) {
		const { l, c, h } = hexToOklch(hex);
		if (l < TILE_RULES.lightness[0] || l > TILE_RULES.lightness[1]) {
			const why = l < TILE_RULES.lightness[0] ? 'reads as black' : 'is not near-black';
			errors.push(`tile ${name}: ${hex} ${why} (lightness ${l.toFixed(3)}, needs ${TILE_RULES.lightness[0]}–${TILE_RULES.lightness[1]})`);
		}
		if (c > TILE_RULES.maxChroma) {
			errors.push(`tile ${name}: ${hex} is too vivid (chroma ${c.toFixed(3)} > ${TILE_RULES.maxChroma})`);
		}
		if (isRed(hex)) {
			errors.push(`tile ${name}: ${hex} is in the red band (hue ${h.toFixed(0)}°)`);
		}
	}

	const used = new Map();
	const tiles = [];
	for (const app of catalog.apps) {
		if (!app.tile) {
			errors.push(`${app.id} has no tile: name one from tokens/palette.json in catalog/apps.json`);
			continue;
		}
		if (used.has(app.tile)) {
			errors.push(`${app.id} and ${used.get(app.tile)} share the tile ${app.tile}`);
			continue;
		}
		used.set(app.tile, app.id);
		const isPlatform = app.tile === 'platform';
		if (isPlatform !== (app.id === 'platform')) {
			errors.push(`the black tile belongs to the platform entry only (found on ${app.id})`);
			continue;
		}
		const bg = isPlatform ? source.platform : source.tints?.[app.tile];
		if (!bg) {
			errors.push(`${app.id} names the tile ${app.tile}, which the palette does not have`);
			continue;
		}
		const { l, c, h } = hexToOklch(bg);
		const hairline = Number.isFinite(alpha) ? whiteOver(bg, alpha) : bg;
		const tile = {
			id: app.id,
			tile: app.tile,
			bg,
			figure: isPlatform ? 'gradient' : 'white',
			l,
			c,
			h,
			figureContrast: contrast(TILE_RULES.figure, bg),
			hairline,
			hairlineOnTile: contrast(hairline, bg),
			hairlineOnDarkPanel: contrast(hairline, TILE_RULES.darkPanel),
			onLightPanel: contrast(bg, TILE_RULES.lightPanel)
		};
		tiles.push(tile);
		if (!isPlatform && tile.figureContrast < TILE_RULES.figureContrast) {
			errors.push(`${app.id}: a white figure has ${tile.figureContrast.toFixed(1)}:1 on its tile, needs ${TILE_RULES.figureContrast}:1`);
		}
		if (tile.hairlineOnTile < TILE_RULES.hairlineOnTile) {
			errors.push(`${app.id}: the hairline has ${tile.hairlineOnTile.toFixed(2)}:1 on its tile, needs ${TILE_RULES.hairlineOnTile}:1`);
		}
		if (tile.hairlineOnDarkPanel < TILE_RULES.hairlineOnDarkPanel) {
			errors.push(
				`${app.id}: the hairline has ${tile.hairlineOnDarkPanel.toFixed(2)}:1 on the dark panel, needs ${TILE_RULES.hairlineOnDarkPanel}:1`
			);
		}
		if (tile.onLightPanel < TILE_RULES.tileOnLightPanel) {
			errors.push(`${app.id}: its tile has ${tile.onLightPanel.toFixed(1)}:1 on the light panel, needs ${TILE_RULES.tileOnLightPanel}:1`);
		}
	}

	const tilePairs = [];
	for (let first = 0; first < tiles.length; first += 1) {
		for (let second = first + 1; second < tiles.length; second += 1) {
			const a = tiles[first];
			const b = tiles[second];
			const distance = deltaE2000(a.bg, b.bg);
			tilePairs.push({ a: a.id, b: b.id, deltaE: distance });
			if (distance < TILE_RULES.deltaE) {
				errors.push(`tiles: ${a.id} (${a.bg}) and ${b.id} (${b.bg}) are too alike (ΔE ${distance.toFixed(1)} < ${TILE_RULES.deltaE})`);
			}
		}
	}
	tilePairs.sort((x, y) => x.deltaE - y.deltaE);
	for (const tile of tiles) {
		const nearest = tilePairs.find((pair) => pair.a === tile.id || pair.b === tile.id);
		if (nearest) {
			tile.nearest = nearest.a === tile.id ? nearest.b : nearest.a;
			tile.nearestDeltaE = nearest.deltaE;
		}
	}
	const freeTiles = Object.keys(source.tints ?? {}).filter((name) => !used.has(name));
	return { tiles, tilePairs, freeTiles, border: source.border };
}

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

/**
 * Returns { errors, figures, lightPairs, darkPairs, freeSlots, reservedSlots, tiles, tilePairs, freeTiles, border }.
 * No errors = the palette may ship.
 */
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
			const { h } = hexToOklch(hex);
			if (figure.id === RULES.blueFigure.app) {
				// Blue all the way: neither towards Platform's cyan nor towards the violets, and never another family.
				const [low, high] = RULES.blueFigure.hue;
				if (isBlue(hex) && (h < low || h > high)) {
					errors.push(`${figure.id}: ${name} ${hex} is in the blue band (hue ${h.toFixed(0)}°) outside its own blue, ${low}°–${high}°`);
				} else if (!isBlue(hex)) {
					errors.push(`${figure.id}: ${name} ${hex} is not blue (hue ${h.toFixed(0)}°): its figure is the blue one, ${low}°–${high}°`);
				}
			} else if (!isPlatformCyan && isBlue(hex)) {
				errors.push(`${figure.id}: ${name} ${hex} is in the blue band (hue ${h.toFixed(0)}°)`);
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

	return { errors, figures, lightPairs, darkPairs, freeSlots, reservedSlots, ...checkTiles(catalog, palette, errors) };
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

		console.log(`\nTiles (the same in both themes; hairline ${result.border}):`);
		console.log('id         tile       bg       figure    L      C      hue   figure   hairline  hairline on  nearest tile');
		console.log('                                                             on tile  on tile   dark panel');
		for (const tile of result.tiles) {
			const hue = tile.c >= RULES.hueChromaFloor ? `${tile.h.toFixed(0).padStart(3)}°` : '   –';
			console.log(
				`${tile.id.padEnd(10)} ${tile.tile.padEnd(10)} ${tile.bg}  ${tile.figure.padEnd(8)}  ${tile.l.toFixed(3)}  ${tile.c.toFixed(3)}  ${hue}  ${tile.figureContrast.toFixed(1).padStart(5)}:1  ${tile.hairlineOnTile.toFixed(2)}:1    ${tile.hairlineOnDarkPanel.toFixed(2)}:1       ${(tile.nearest ?? '').padEnd(9)} ΔE ${(tile.nearestDeltaE ?? 0).toFixed(1)}`
			);
		}
		console.log(`Most alike tiles (needs ΔE ≥ ${TILE_RULES.deltaE}):`);
		for (const pair of result.tilePairs.slice(0, 10)) {
			console.log(`  ${pair.a}/${pair.b} ΔE ${pair.deltaE.toFixed(2)}`);
		}
		console.log(`Free tiles: ${result.freeTiles.length === 0 ? 'none (a new app needs a new tile first)' : result.freeTiles.join(', ')}`);
	}
	if (result.errors.length > 0) {
		console.error(`\n${result.errors.length} palette error(s):`);
		for (const error of result.errors) {
			console.error(`  ✗ ${error}`);
		}
		process.exit(1);
	}
	if (!process.argv.includes('--json')) {
		console.log(`\nPalette OK: ${result.figures.length} figures, ${result.tiles.length} tiles.`);
	}
}
