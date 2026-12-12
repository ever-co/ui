import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
	moveEntry,
	moveEntryBy,
	PIN_LIMIT,
	resetPrefs,
	resolveEntries,
	resolveSections,
	resolveYourApps,
	setHidden,
	setPinned,
	setPlacement,
	settingsRows
} from '../../dist/esm/app-switcher/index.js';
import { EVER_APPS } from '../../dist/esm/catalog/index.js';
import { set } from './prefs-helpers.mjs';

const entries = [
	...resolveEntries({ apps: EVER_APPS, context: 'app', current: 'gauzy' }),
	...resolveYourApps([
		{ id: 'shop', name: 'Corner Shop', href: '/shop' },
		{ id: 'wiki', name: 'Team Wiki', href: '/wiki' }
	])
];
const row = (rows, id) => rows.find((candidate) => candidate.entry.id === id);
const ids = (rows) => rows.map((candidate) => candidate.entry.id);

test('every entry is a row, hidden ones too; the app the person is in cannot be hidden', () => {
	const rows = settingsRows(entries, set({ hidden: ['rec', 'gauzy'], pinned: ['teams'] }));
	assert.equal(rows.length, 21);
	assert.equal(row(rows, 'rec').isHidden, true);
	assert.equal(row(rows, 'rec').canPin, false, 'a hidden row cannot be pinned');
	assert.equal(row(rows, 'gauzy').isHidden, false);
	assert.equal(row(rows, 'gauzy').canHide, false);
	assert.equal(row(rows, 'teams').isPinned, true);
	// Three lists, each with its own positions: Ever's main list, its second list, the person's own apps.
	assert.deepEqual(
		[row(rows, 'platform').list, row(rows, 'platform').position, row(rows, 'platform').groupSize, row(rows, 'platform').canMoveUp],
		['ever', 1, 15, false]
	);
	assert.deepEqual([row(rows, 'si').position, row(rows, 'si').canMoveUp], [2, true]);
	assert.deepEqual([row(rows, 'hust').position, row(rows, 'hust').canMoveDown], [15, false]);
	assert.deepEqual(
		[row(rows, 'now').list, row(rows, 'now').position, row(rows, 'now').groupSize, row(rows, 'now').canMoveUp],
		['more', 1, 4, false]
	);
	assert.deepEqual([row(rows, 'open').position, row(rows, 'open').canMoveDown], [4, false]);
	assert.equal(row(rows, 'shop').list, 'yours');
	assert.deepEqual([row(rows, 'shop').position, row(rows, 'shop').groupSize, row(rows, 'shop').canMoveUp], [1, 2, false]);
	assert.deepEqual([row(rows, 'wiki').position, row(rows, 'wiki').canMoveDown], [2, false]);
});

test('show and hide', () => {
	const start = set({ version: 3 });
	const hidden = setHidden(start, 'rec', true, entries);
	assert.deepEqual(hidden, set({ version: 3, hidden: ['rec'] }));
	assert.equal(setHidden(hidden, 'rec', true, entries), hidden, 'no change, same object');
	assert.deepEqual(setHidden(hidden, 'rec', false, entries), start);
	assert.equal(setHidden(start, 'gauzy', true, entries), start, 'the current app stays');
	assert.equal(setHidden(start, 'ghost', true, entries), start, 'an id this app does not list');
	assert.notEqual(hidden, start);
	assert.deepEqual(start.hidden, [], 'the set given is never changed in place');
});

test(`pin and unpin: pins follow the order of the list, and ${PIN_LIMIT} is the most`, () => {
	let prefs = set();
	for (const id of ['teams', 'works', 'wiki', 'platform']) {
		prefs = setPinned(prefs, id, true, entries);
	}
	assert.deepEqual(prefs.pinned, ['platform', 'works', 'teams', 'wiki']);
	prefs = setPinned(prefs, 'works', false, entries);
	assert.deepEqual(prefs.pinned, ['platform', 'teams', 'wiki']);
	for (const id of ['demand', 'rec', 'traduora']) {
		prefs = setPinned(prefs, id, true, entries);
	}
	assert.equal(prefs.pinned.length, PIN_LIMIT);
	const full = setPinned(prefs, 'tech', true, entries);
	assert.equal(full, prefs, 'the seventh pin is refused');
	const rows = settingsRows(entries, prefs);
	assert.equal(row(rows, 'tech').canPin, false);
	assert.equal(row(rows, 'teams').canPin, true, 'a pinned row can always be unpinned');
});

test('move: inside its own group, clamped at the ends; the pins follow', () => {
	let prefs = set({ pinned: ['platform', 'teams'] });
	prefs = moveEntry(prefs, 'teams', 1, entries);
	assert.deepEqual(ids(settingsRows(entries, prefs)).slice(0, 4), ['teams', 'platform', 'si', 'works']);
	assert.deepEqual(prefs.pinned, ['teams', 'platform']);
	assert.equal(prefs.order.length, 21, 'the whole order is written, so a later catalog entry lands at the end');

	prefs = moveEntryBy(prefs, 'teams', +1, entries);
	assert.deepEqual(ids(settingsRows(entries, prefs)).slice(0, 3), ['platform', 'teams', 'si']);
	assert.equal(moveEntryBy(prefs, 'platform', -1, entries), prefs, 'already first');

	const last = moveEntry(prefs, 'platform', 99, entries);
	assert.equal(ids(settingsRows(entries, last))[14], 'platform', 'the end of its own list, not into the second list');
	assert.deepEqual(ids(settingsRows(entries, last)).slice(15), ['now', 'tech', 'labs', 'open', 'shop', 'wiki']);

	const more = moveEntry(prefs, 'now', 99, entries);
	assert.deepEqual(
		ids(settingsRows(entries, more)).slice(15),
		['tech', 'labs', 'open', 'now', 'shop', 'wiki'],
		"not past the person's own apps"
	);
	assert.equal(moveEntryBy(prefs, 'now', -1, entries), prefs, 'it does not climb into the main list');

	const own = moveEntryBy(prefs, 'wiki', -1, entries);
	assert.deepEqual(ids(settingsRows(entries, own)).slice(19), ['wiki', 'shop']);
	assert.equal(moveEntryBy(own, 'wiki', -1, entries), own, 'it does not climb into the Ever lists');
	assert.equal(moveEntry(prefs, 'ghost', 1, entries), prefs);
});

test('what the popup draws follows the settings', () => {
	let prefs = set();
	prefs = setPinned(prefs, 'works', true, entries);
	prefs = setHidden(prefs, 'rec', true, entries);
	prefs = moveEntry(prefs, 'hust', 1, entries);
	const sections = resolveSections({ entries, context: 'app', prefs });
	assert.deepEqual(
		sections.map((section) => section.id),
		['pinned', 'ever', 'more', 'yours']
	);
	assert.deepEqual(
		sections[0].entries.map((entry) => entry.id),
		['works']
	);
	assert.deepEqual(
		sections[1].entries.slice(0, 3).map((entry) => entry.id),
		['hust', 'platform', 'si']
	);
	assert.ok(!sections[1].entries.some((entry) => entry.id === 'rec'));
});

test("an account's set is shared by every Ever app: ids this app does not know are never dropped", () => {
	const shared = set({ hidden: ['lens'], pinned: ['lens', 'teams'], order: ['lens', 'teams', 'platform'] });
	const moved = moveEntry(shared, 'platform', 1, entries);
	assert.ok(moved.order.includes('lens'));
	assert.deepEqual(moved.order.slice(0, 2), ['platform', 'teams']);
	assert.equal(moved.order.at(-1), 'lens');
	assert.deepEqual(moved.pinned, ['teams', 'lens']);
	assert.deepEqual(moved.hidden, ['lens']);
	const pinned = setPinned(shared, 'works', true, entries);
	assert.deepEqual(pinned.pinned, ['teams', 'works', 'lens']);
	const unpinned = setPinned(shared, 'teams', false, entries);
	assert.deepEqual(unpinned.pinned, ['lens']);
});

test('placement and reset', () => {
	const start = set({ version: 8, hidden: ['rec'], pinned: ['teams'], order: ['teams'] });
	const rail = setPlacement(start, 'rail');
	assert.equal(rail.placement, 'rail');
	assert.equal(setPlacement(rail, 'rail'), rail);
	const cleared = setPlacement(rail, undefined);
	assert.ok(!('placement' in cleared));
	assert.deepEqual(resetPrefs(rail), set({ version: 8 }), 'the version stays: it is the base of the write');
});
