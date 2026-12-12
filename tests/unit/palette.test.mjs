import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { contrast, deltaE2000, hexToOklch, mixHex, oklchToHex } from '../../dist/esm/tokens/index.js';
import { checkPalette, RULES, TILE_RULES, whiteOver } from '../../tools/check-palette.mjs';

const read = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const sources = () => ({ catalog: read('catalog/apps.json'), palette: read('tokens/palette.json') });

test('colour math agrees with published reference values', () => {
	// Sharma, Wu, Dalal (2005) test pairs are given in Lab; these sRGB pairs were computed from the same formulas.
	assert.equal(deltaE2000('#FFFFFF', '#FFFFFF'), 0);
	assert.ok(Math.abs(deltaE2000('#000000', '#FFFFFF') - 100) < 0.01);
	assert.ok(Math.abs(deltaE2000('#FF0000', '#00FF00') - 86.61) < 0.05);
	assert.ok(Math.abs(contrast('#000000', '#FFFFFF') - 21) < 1e-9);
	assert.ok(Math.abs(contrast('#767676', '#FFFFFF') - 4.54) < 0.01);
	const blue = hexToOklch('#0000FF');
	assert.ok(Math.abs(blue.l - 0.452) < 0.001 && Math.abs(blue.c - 0.313) < 0.001 && Math.abs(blue.h - 264.05) < 0.1);
	assert.equal(oklchToHex(hexToOklch('#FF1CF7')), '#FF1CF7');
	assert.equal(mixHex('#000000', '#000000'), '#000000');
});

test('the shipped palette passes every rule', () => {
	const result = checkPalette();
	assert.deepEqual(result.errors, []);
	assert.equal(result.figures.length, sources().catalog.apps.length);
	for (const pair of result.lightPairs) {
		assert.ok(pair.mid >= RULES.midDeltaE && pair.from >= RULES.fromDeltaE, `${pair.a}/${pair.b}`);
	}
});

test("Platform is pinned to today's pink → cyan", () => {
	const changed = sources();
	changed.palette.platform.to = '#00E0FF';
	assert.match(checkPalette(changed).errors.join('\n'), /platform must stay #FF1CF7 → #00F0FF/);
});

test('two apps cannot share a slot, and an app without a slot fails', () => {
	const shared = sources();
	shared.catalog.apps[2].slot = shared.catalog.apps[1].slot;
	assert.match(checkPalette(shared).errors.join('\n'), /share the slot/);

	const missing = sources();
	missing.catalog.apps.push({ id: 'next', slot: 'violet-99' });
	assert.match(checkPalette(missing).errors.join('\n'), /no free slot, no new app/);

	const none = sources();
	delete none.catalog.apps[3].slot;
	assert.match(checkPalette(none).errors.join('\n'), /has no slot/);
});

test("a blue stop fails, also the ones PLAN's 262° bound would let through", () => {
	for (const blue of ['#2563EB', '#4853FF', '#00A0FF']) {
		const changed = sources();
		changed.palette.slots['pink-1'].to = blue;
		assert.match(checkPalette(changed).errors.join('\n'), /is in the blue band/, blue);
	}
});

test('two look-alike figures fail', () => {
	const changed = sources();
	changed.palette.slots['pink-2'] = { ...changed.palette.slots['pink-1'], family: 'pink', depth: 2 };
	assert.match(checkPalette(changed).errors.join('\n'), /too alike/);
});

test('a figure too dark for the dark header needs an onDark pair', () => {
	const changed = sources();
	const slot = Object.entries(changed.palette.slots).find(([, value]) => value.onDark);
	delete changed.palette.slots[slot[0]].onDark;
	const used = changed.catalog.apps.some((app) => app.slot === slot[0]);
	if (used) {
		assert.match(checkPalette(changed).errors.join('\n'), /it needs an onDark pair/);
	}
});

test('a reserved slot is not free, and nobody else may take it', () => {
	assert.deepEqual(checkPalette().reservedSlots, {}, 'nothing is held today');
	assert.ok(checkPalette().freeSlots.includes('pink-5'));
	const held = sources();
	held.palette.reserved = { 'pink-5': 'later' };
	const result = checkPalette(held);
	assert.deepEqual(result.errors, []);
	assert.ok(!result.freeSlots.includes('pink-5'));
	const taken = sources();
	taken.palette.reserved = { 'pink-5': 'later' };
	taken.catalog.apps.push({ id: 'next', slot: 'pink-5', tile: 'spare' });
	taken.palette.tiles.tints.spare = '#1A2B1A';
	assert.match(checkPalette(taken).errors.join('\n'), /next: the slot "pink-5" is reserved for later/);
});

test('tiles: every product has its own near-black tile, none red, none light, none black but Platform', () => {
	const result = checkPalette();
	assert.equal(result.tiles.length, sources().catalog.apps.length);
	assert.equal(new Set(result.tiles.map((tile) => tile.bg)).size, result.tiles.length);
	for (const tile of result.tiles) {
		if (tile.id === 'platform') {
			assert.deepEqual([tile.bg, tile.figure], ['#000000', 'gradient']);
			continue;
		}
		assert.equal(tile.figure, 'white');
		assert.ok(tile.l >= TILE_RULES.lightness[0] && tile.l <= TILE_RULES.lightness[1], `${tile.id}: lightness ${tile.l}`);
		assert.ok(tile.c <= TILE_RULES.maxChroma, `${tile.id}: chroma ${tile.c}`);
		assert.ok(tile.c < RULES.hueChromaFloor || (tile.h > 40 && tile.h < 330), `${tile.id}: hue ${tile.h}`);
		assert.ok(tile.figureContrast >= TILE_RULES.figureContrast, `${tile.id}: ${tile.figureContrast}`);
	}
	for (const tile of result.tiles) {
		assert.ok(tile.hairlineOnTile >= TILE_RULES.hairlineOnTile, `${tile.id}: hairline on its tile ${tile.hairlineOnTile}`);
		assert.ok(
			tile.hairlineOnDarkPanel >= TILE_RULES.hairlineOnDarkPanel,
			`${tile.id}: hairline on the dark panel ${tile.hairlineOnDarkPanel}`
		);
		assert.ok(tile.onLightPanel >= TILE_RULES.tileOnLightPanel, `${tile.id}: tile on the light panel ${tile.onLightPanel}`);
	}
	assert.ok(result.tilePairs[0].deltaE >= TILE_RULES.deltaE, 'the two most alike tiles');
	assert.equal(result.tilePairs.length, (19 * 18) / 2);
	// A hairline is white laid over the tile the way a browser paints it.
	assert.equal(whiteOver('#000000', 0.5), '#808080');
	assert.equal(whiteOver('#000000', 0.18), '#2E2E2E');
});

test('tiles: the checker refuses red, light, black, vivid, shared and look-alike tiles, and a changed hairline', () => {
	const errorsOf = (change) => {
		const changed = sources();
		change(changed);
		return checkPalette(changed).errors.join('\n');
	};
	assert.match(
		errorsOf(({ palette }) => {
			palette.tiles.tints.plum = '#2B1016';
		}),
		/tile plum: #2B1016 is in the red band/
	);
	assert.match(
		errorsOf(({ palette }) => {
			palette.tiles.tints.teal = '#0F5F5F';
		}),
		/tile teal: #0F5F5F is not near-black/
	);
	assert.match(
		errorsOf(({ palette }) => {
			palette.tiles.tints.moss = '#000000';
		}),
		/tile moss: #000000 reads as black/
	);
	assert.match(
		errorsOf(({ palette }) => {
			palette.tiles.tints.navy = '#00007A';
		}),
		/tile navy: #00007A is too vivid/
	);
	assert.match(
		errorsOf(({ palette }) => {
			palette.tiles.platform = '#050505';
		}),
		/Ever Platform's tile must stay #000000/
	);
	assert.match(
		errorsOf(({ catalog }) => {
			catalog.apps.find((app) => app.id === 'works').tile = 'teal';
		}),
		/works and teams share the tile teal|teams and works share the tile teal/
	);
	assert.match(
		errorsOf(({ catalog }) => {
			catalog.apps.find((app) => app.id === 'works').tile = 'platform';
		}),
		/works and platform share the tile platform|the black tile belongs to the platform entry only/
	);
	assert.match(
		errorsOf(({ catalog }) => {
			delete catalog.apps.find((app) => app.id === 'works').tile;
		}),
		/works has no tile/
	);
	assert.match(
		errorsOf(({ palette }) => {
			palette.tiles.tints.ocean = '#00192C';
			palette.tiles.tints.navy = '#00182B';
		}),
		/are too alike/
	);
	assert.match(
		errorsOf(({ palette }) => {
			palette.tiles.border = 'rgba(255, 255, 255, 0.06)';
		}),
		/the hairline must be white at 0\.14–0\.2 alpha/
	);
	assert.match(
		errorsOf(({ palette }) => {
			palette.tiles.fallback = 'nothing';
		}),
		/the fallback tile "nothing" does not exist/
	);
});

test('the cyan end belongs to Platform alone', () => {
	const cyan = hexToOklch('#00F0FF').h;
	assert.ok(
		cyan >= RULES.blueBand[0] && cyan <= RULES.blueBand[1],
		'cyan sits inside the band, so only the exemption lets Platform through'
	);
	const stolen = sources();
	stolen.palette.slots['pink-1'].to = '#00F0FF';
	assert.match(checkPalette(stolen).errors.join('\n'), /works: to #00F0FF is in the blue band/);
});

test('one figure is blue, Ever Gauzy’s: it stays clear of the cyan end and of the violets, and nobody else gets a blue', () => {
	const result = checkPalette();
	const gauzy = result.figures.find((figure) => figure.id === 'gauzy');
	assert.equal(gauzy.slot, 'blue-1');
	assert.deepEqual([gauzy.from, gauzy.to, gauzy.onDark.from, gauzy.onDark.to], ['#005DCA', '#00367D', '#6FADFF', '#278AFF']);
	for (const hex of [gauzy.from, gauzy.to, gauzy.onDark.from, gauzy.onDark.to]) {
		const { h } = hexToOklch(hex);
		assert.ok(h >= RULES.blueFigure.hue[0] && h <= RULES.blueFigure.hue[1], `${hex} at ${h.toFixed(0)}°`);
	}
	// Deep enough for a white header, and its paler pair bright enough for a black one.
	assert.ok(gauzy.onLight >= 7 && gauzy.onDarkShown >= 7, `${gauzy.onLight} ${gauzy.onDarkShown}`);
	const blues = result.figures.filter(
		(figure) => !figure.isPlatform && hexToOklch(figure.from).h >= RULES.blueBand[0] && hexToOklch(figure.from).h <= RULES.blueBand[1]
	);
	assert.deepEqual(
		blues.map((figure) => figure.id),
		['gauzy']
	);

	const cyan = sources();
	cyan.palette.slots['blue-1'].to = '#00F0FF';
	assert.match(checkPalette(cyan).errors.join('\n'), /gauzy: to #00F0FF is in the blue band \(hue 20\d°\) outside its own blue/);
	const violet = sources();
	violet.palette.slots['blue-1'].from = '#5B4BFF';
	assert.match(checkPalette(violet).errors.join('\n'), /gauzy: from #5B4BFF is in the blue band \(hue 27\d°\) outside its own blue/);
	const rose = sources();
	rose.palette.slots['blue-1'].from = '#FF5E95';
	assert.match(checkPalette(rose).errors.join('\n'), /gauzy: from #FF5E95 is not blue/);
	const taken = sources();
	taken.catalog.apps.find((app) => app.id === 'gauzy').slot = 'rose-1';
	taken.catalog.apps.find((app) => app.id === 'works').slot = 'blue-1';
	const errors = checkPalette(taken).errors.join('\n');
	assert.match(errors, /works: from #005DCA is in the blue band/);
	assert.match(errors, /gauzy: from #FF5E95 is not blue/);
});
