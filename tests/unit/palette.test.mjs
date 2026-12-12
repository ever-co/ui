import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { contrast, deltaE2000, hexToOklch, mixHex, oklchToHex } from '../../dist/esm/tokens/index.js';
import { checkPalette, RULES } from '../../tools/check-palette.mjs';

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
	const result = checkPalette();
	assert.deepEqual(result.reservedSlots, { 'magenta-4': 'si' });
	assert.ok(!result.freeSlots.includes('magenta-4'));
	const taken = sources();
	taken.catalog.apps.push({ id: 'next', slot: 'magenta-4' });
	assert.match(checkPalette(taken).errors.join('\n'), /next: the slot "magenta-4" is reserved for si/);
	const back = sources();
	back.catalog.apps.push({ id: 'si', slot: 'magenta-4' });
	assert.doesNotMatch(checkPalette(back).errors.join('\n'), /reserved/);
});

test('the cyan end belongs to Platform alone', () => {
	const cyan = hexToOklch('#00F0FF').h;
	assert.ok(
		cyan >= RULES.blueBand[0] && cyan <= RULES.blueBand[1],
		'cyan sits inside the band, so only the exemption lets Platform through'
	);
	const stolen = sources();
	stolen.palette.slots['rose-1'].to = '#00F0FF';
	assert.match(checkPalette(stolen).errors.join('\n'), /gauzy: to #00F0FF is in the blue band/);
});
