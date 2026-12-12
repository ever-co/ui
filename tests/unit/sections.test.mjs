import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
	arrangeEntries,
	moveInGrid,
	moveInSections,
	resolveEntries,
	resolveRailZones,
	resolveSections,
	resolveYourApps,
	safeAddress
} from '../../dist/esm/app-switcher/index.js';
import { EVER_APPS } from '../../dist/esm/catalog/index.js';
import { set } from './prefs-helpers.mjs';

const YOURS = [
	{ id: 'shop', name: 'Corner Shop', line: 'Orders and stock', href: 'https://shop.example.com/', icon: '/icons/shop.png' },
	{ id: 'wiki', name: 'Team Wiki', shortName: 'Wiki', href: '/apps/wiki', chip: 'Deploying' },
	{ id: 'draft', name: 'Draft', href: 'javascript:alert(1)', icon: 'javascript:alert(2)' }
];

const everEntries = (current = 'gauzy') => resolveEntries({ apps: EVER_APPS, context: 'app', current });
const allEntries = (current = 'gauzy') => [...everEntries(current), ...resolveYourApps(YOURS, { current })];
const ids = (entries) => entries.map((entry) => entry.id);

test("a person's own apps become cells: safe addresses only, the host's chip word, the current one not a link", () => {
	const [shop, wiki, draft] = resolveYourApps(YOURS, { current: 'wiki' });
	assert.deepEqual(
		{ ...shop },
		{
			id: 'shop',
			shortName: 'Corner Shop',
			name: 'Corner Shop',
			line: 'Orders and stock',
			group: 'yours',
			isCurrent: false,
			ariaLabel: 'Corner Shop: Orders and stock',
			icon: '/icons/shop.png',
			href: 'https://shop.example.com/'
		}
	);
	assert.equal(wiki.shortName, 'Wiki');
	assert.equal(wiki.chipLabel, 'Deploying');
	assert.equal(wiki.href, undefined, 'the app the person is in is not a link');
	assert.equal(wiki.ariaLabel, 'Team Wiki, Deploying, current');
	assert.equal(draft.href, undefined, 'a script address is dropped');
	assert.equal(draft.icon, undefined);
	assert.equal(draft.figure, undefined);
	assert.deepEqual(resolveYourApps(null), []);
	assert.deepEqual(ids(resolveYourApps([{ id: 'a', name: 'A' }, { id: 'a', name: 'Twice' }, { id: '', name: 'No id' }, { id: 'b' }])), [
		'a'
	]);
});

test('safeAddress: http(s) and paths on this host pass; scripts, other schemes and protocol-relative ones do not', () => {
	assert.equal(safeAddress('https://app.example.com/x'), 'https://app.example.com/x');
	assert.equal(safeAddress('/apps/one'), '/apps/one');
	assert.equal(safeAddress('//evil.example.com'), undefined);
	assert.equal(safeAddress('javascript:alert(1)'), undefined);
	assert.equal(safeAddress('data:image/png;base64,AAAA'), undefined);
	assert.equal(safeAddress('data:image/png;base64,AAAA', true), 'data:image/png;base64,AAAA');
	assert.equal(safeAddress('data:text/html,<script>', true), undefined);
	assert.equal(safeAddress(null), undefined);
});

test('Ever entries carry their group and the chip text', () => {
	const entries = everEntries();
	assert.ok(entries.every((entry) => entry.group === 'ever' && entry.figure));
	assert.equal(entries.find((entry) => entry.id === 'one').chipLabel, 'Beta');
	assert.equal(entries.find((entry) => entry.id === 'jobs').chipLabel, 'Soon');
	assert.equal(entries.find((entry) => entry.id === 'works').chipLabel, undefined);
});

test('on a site there is one grid without a heading, and preferences play no part', () => {
	const entries = resolveEntries({ apps: EVER_APPS, context: 'site', current: 'platform' });
	const sections = resolveSections({ entries, context: 'site', prefs: set({ hidden: ['works'], pinned: ['gauzy'] }) });
	assert.equal(sections.length, 1);
	assert.equal(sections[0].id, 'all');
	assert.equal(sections[0].title, undefined);
	assert.deepEqual(ids(sections[0].entries), ids(entries));
});

test('in an app without pins or own apps the one grid stands alone, as in 0.1', () => {
	const sections = resolveSections({ entries: everEntries(), context: 'app' });
	assert.equal(sections.length, 1);
	assert.equal(sections[0].id, 'ever');
	assert.equal(sections[0].title, undefined);
	assert.equal(sections[0].entries.length, 19);
});

test('in an app: Pinned, Ever apps, Your apps, each with its heading; an empty one is not drawn', () => {
	const prefs = set({ pinned: ['wiki', 'teams'], hidden: ['rec', 'shop'] });
	const sections = resolveSections({ entries: allEntries(), context: 'app', prefs });
	assert.deepEqual(
		sections.map((section) => [section.id, section.title]),
		[
			['pinned', 'Pinned'],
			['ever', 'Ever apps'],
			['yours', 'Your apps']
		]
	);
	assert.deepEqual(ids(sections[0].entries), ['wiki', 'teams'], 'in the order they were pinned');
	assert.ok(!ids(sections[1].entries).includes('teams') && !ids(sections[1].entries).includes('rec'));
	assert.equal(sections[1].entries.length, 17);
	assert.deepEqual(ids(sections[2].entries), ['draft']);

	const noOwn = resolveSections({
		entries: everEntries(),
		context: 'app',
		prefs: set({ pinned: ['teams'] }),
		strings: { pinned: 'Angeheftet' }
	});
	assert.deepEqual(
		noOwn.map((section) => [section.id, section.title]),
		[
			['pinned', 'Angeheftet'],
			['ever', 'Ever apps']
		]
	);
});

test('what a person hid is left out, but never the app they are in; what they moved comes first in their order', () => {
	const entries = allEntries('gauzy');
	const arranged = arrangeEntries(entries, set({ hidden: ['gauzy', 'works', 'nope'], order: ['teams', 'platform', 'gone'] }));
	assert.ok(ids(arranged).includes('gauzy'), 'the current app stays');
	assert.ok(!ids(arranged).includes('works'));
	assert.deepEqual(ids(arranged).slice(0, 4), ['teams', 'platform', 'gauzy', 'demand']);
	assert.deepEqual(ids(arrangeEntries(entries, null)), ids(entries));
	assert.deepEqual(ids(arrangeEntries(entries, set())), ids(entries));
});

test('a pinned id that is hidden, unknown or repeated draws nothing', () => {
	const sections = resolveSections({
		entries: everEntries(),
		context: 'app',
		prefs: set({ pinned: ['rec', 'ghost', 'teams'], hidden: ['rec'] })
	});
	assert.deepEqual(ids(sections[0].entries), ['teams']);
});

test('the rail: on top the app the person is in and what they pinned; under it the rest', () => {
	const zones = resolveRailZones(allEntries('gauzy'), set({ pinned: ['works', 'wiki'], hidden: ['rec'] }));
	assert.deepEqual(ids(zones.top), ['gauzy', 'works', 'wiki']);
	assert.ok(!ids(zones.rest).includes('gauzy') && !ids(zones.rest).includes('works') && !ids(zones.rest).includes('rec'));
	assert.equal(zones.rest.length, 19 + 3 - 3 - 1);
	// The current app pinned: it sits where the person pinned it, once.
	assert.deepEqual(ids(resolveRailZones(allEntries('gauzy'), set({ pinned: ['works', 'gauzy'] })).top), ['works', 'gauzy']);
	// No current app (a host that is not in the list): only the pins.
	assert.deepEqual(ids(resolveRailZones(everEntries('nothing'), null).top), []);
});

test('keyboard across grids: with one grid it is moveInGrid; Up and Down keep the column from one grid to the next', () => {
	for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']) {
		for (let index = 0; index < 19; index += 1) {
			assert.equal(moveInSections(key, index, [19], 2), moveInGrid(key, index, 19, 2), `${key} from ${index}`);
			assert.equal(moveInSections(key, index, [19], 1), moveInGrid(key, index, 19, 1), `${key} from ${index}, one column`);
		}
	}
	// Three grids of 3, 5 and 1 cells in two columns:
	//   0 1        3 4        8
	//   2          5 6
	//              7
	const sizes = [3, 5, 1];
	const go = (key, index) => moveInSections(key, index, sizes, 2);
	assert.equal(go('ArrowDown', 0), 2);
	assert.equal(go('ArrowDown', 2), 3, 'into the grid below, same column');
	assert.equal(go('ArrowDown', 1), 4, 'the short last row is skipped in the second column');
	assert.equal(go('ArrowDown', 6), 8, 'the grid below has one cell: its last cell');
	assert.equal(go('ArrowDown', 7), 8);
	assert.equal(go('ArrowDown', 8), 8, 'nothing wraps');
	assert.equal(go('ArrowUp', 8), 7);
	assert.equal(go('ArrowUp', 3), 2, 'the last row of the grid above, same column');
	assert.equal(go('ArrowUp', 4), 2, 'that row is shorter: its last cell');
	assert.equal(go('ArrowUp', 0), 0);
	assert.equal(go('ArrowRight', 2), 2, 'a row with one cell');
	assert.equal(go('ArrowRight', 3), 4);
	assert.equal(go('ArrowRight', 4), 4);
	assert.equal(go('ArrowLeft', 3), 3, 'Left does not leave the grid');
	assert.equal(go('Home', 6), 0);
	assert.equal(go('End', 1), 8);
	assert.equal(moveInSections('ArrowDown', 0, [], 2), -1);
	// Empty grids are not drawn, so they are not counted.
	assert.equal(moveInSections('ArrowDown', 1, [2, 0, 2], 2), 3);
});
