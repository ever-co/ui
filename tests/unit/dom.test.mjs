import assert from 'node:assert/strict';
import { test } from 'node:test';

import { placeTooltip, railHtml, settingsHtml, TOOLTIP_DELAY_MS, triggerHtml } from '../../dist/esm/app-switcher/dom/index.js';
import {
	defineEverAppRail,
	defineEverAppSwitcher,
	defineEverAppsSettings,
	defineEverElements,
	defineEverMark
} from '../../dist/esm/app-switcher/element.js';
import { fillString, PIN_LIMIT, SETTINGS_STRINGS_EN } from '../../dist/esm/app-switcher/index.js';
import { EVER_APP_ABOUT } from '../../dist/esm/catalog/about.js';
import { EVER_APPS } from '../../dist/esm/catalog/index.js';
import { set } from './prefs-helpers.mjs';

const YOURS = [
	{ id: 'shop', name: 'Corner Shop', line: 'Orders and stock', href: 'https://shop.example.com/', icon: '/icons/shop.png' },
	{ id: 'wiki', name: 'Team Wiki', shortName: 'Wiki', href: '/apps/wiki', chip: 'Deploying' },
	{
		id: 'evil',
		name: '<img src=x onerror=alert(1)>',
		line: '"quoted" & <b>bold</b>',
		href: 'javascript:alert(1)',
		icon: 'javascript:alert(2)'
	}
];

/** The tiles of one zone, as `{ id, tag attributes }`, read from the markup. */
function tiles(html, zone) {
	const start = html.indexOf(`class="${zone}"`);
	if (start < 0) {
		return [];
	}
	const end = html.indexOf(zone === 'ever-rail-bottom' ? '</div>' : '</ul>', start);
	return [...html.slice(start, end).matchAll(/<a ([^>]*)>/g)].map((match) => ({
		id: /data-id="([^"]*)"/.exec(match[1])?.[1],
		kind: /data-ever-rail-kind="([^"]*)"/.exec(match[1])?.[1],
		attributes: match[1]
	}));
}

const rail = (extra = {}) =>
	railHtml({
		apps: EVER_APPS,
		current: 'gauzy',
		platformUrl: 'https://app.ever.co',
		settingsHref: '/settings/apps',
		idPrefix: 't',
		...extra
	});

test('the rail has three zones: the current app on top, the rest in the scrolling list, add and gear at the bottom', () => {
	const html = rail({ yourApps: YOURS });
	assert.deepEqual(
		tiles(html, 'ever-rail-top').map((tile) => tile.id),
		['gauzy']
	);
	const rest = tiles(html, 'ever-rail-list').map((tile) => tile.id);
	assert.equal(rest.length, EVER_APPS.length - 1 + YOURS.length);
	assert.equal(rest.includes('gauzy'), false, 'the current app is drawn once');
	assert.deepEqual(rest.slice(-3), ['shop', 'wiki', 'evil']);
	assert.deepEqual(
		tiles(html, 'ever-rail-bottom').map((tile) => tile.kind),
		['add', 'settings']
	);
	assert.match(html, /<li class="ever-rail-item" data-group-start><a [^>]*data-id="shop"/, 'the first own app starts a new group');
	assert.match(html, /<li class="ever-rail-item" data-group-start><a [^>]*data-id="now"/, "and so does Ever's second list");
	assert.equal(html.match(/data-group-start/g).length, 2);
	assert.deepEqual(rest.slice(-7, -3), ['now', 'tech', 'labs', 'open']);
});

test('the rail: pinned apps sit on top after the current one, hidden ones are left out, and the order is the person’s', () => {
	const html = rail({ yourApps: YOURS, prefs: set({ pinned: ['works', 'wiki'], hidden: ['rec', 'gauzy'], order: ['teams', 'platform'] }) });
	assert.deepEqual(
		tiles(html, 'ever-rail-top').map((tile) => tile.id),
		['gauzy', 'works', 'wiki']
	);
	const rest = tiles(html, 'ever-rail-list').map((tile) => tile.id);
	assert.deepEqual(rest.slice(0, 2), ['teams', 'platform']);
	assert.equal(rest.includes('rec'), false);
	assert.equal(rest.includes('works'), false, 'a pinned app is drawn once');
});

test('the rail: the current app and one without an address are not links; "Soon" is; each zone has one tab stop; the line is the description', () => {
	const html = rail();
	const current = tiles(html, 'ever-rail-top')[0].attributes;
	assert.match(current, /aria-current="page"/);
	assert.match(current, /aria-disabled="true"/);
	assert.doesNotMatch(current, / href=/);
	assert.match(current, /aria-label="Ever Gauzy, current"/);
	assert.match(current, /tabindex="0"/);
	const all = [...tiles(html, 'ever-rail-top'), ...tiles(html, 'ever-rail-list')];
	assert.deepEqual(
		all.filter((tile) => /tabindex="0"/.test(tile.attributes)).map((tile) => tile.id),
		['gauzy', 'platform'],
		'the first tile of the top zone and the first of the list'
	);
	const pay = all.find((tile) => tile.id === 'pay').attributes;
	assert.match(pay, /href="https:\/\/pay-app\.ever\.co"/, '"Soon" with an address is a link');
	assert.match(pay, /data-tip-chip="Soon"/);
	assert.match(pay, /aria-label="Ever Pay, Soon"/);
	assert.doesNotMatch(pay, /aria-disabled/);
	// A deployment that gives a product no address: listed, and not a link.
	const own = EVER_APPS.map(({ site: _site, siteEnv: _siteEnv, app: _app, ...entry }) => entry);
	const unlinked = tiles(rail({ apps: own, links: 'teams=https://teams.example.org' }), 'ever-rail-list').find(
		(tile) => tile.id === 'works'
	).attributes;
	assert.doesNotMatch(unlinked, / href=/);
	assert.match(unlinked, /aria-disabled="true"/);
	assert.match(unlinked, /data-tip-chip="Soon"/);
	// Every product's tile: its own near-black square with a hairline and a white figure, the same in both themes.
	const gauzyTile = /data-id="gauzy"[^>]*>(<svg.*?<\/svg><\/svg>)/.exec(html)?.[1] ?? '';
	assert.match(gauzyTile, /class="ever-tile"/);
	assert.match(gauzyTile, /<rect[^>]*fill="#001F41"[^>]*stroke="rgba\(255,255,255,0.18\)"/);
	assert.match(gauzyTile, /<path[^>]*fill="#fff"/);
	const platformTile = /data-id="platform"[^>]*>(<svg.*?<\/svg><\/svg>)/.exec(html)?.[1] ?? '';
	assert.match(platformTile, /<rect[^>]*fill="#000000"/);
	assert.match(platformTile, /stop-color="#FF1CF7".*stop-color="#00F0FF"/);
	assert.match(platformTile, /<path[^>]*fill="url\(#/);
	const teams = all.find((tile) => tile.id === 'teams').attributes;
	assert.match(teams, /href="https:\/\/app\.ever\.team"/);
	assert.match(teams, /data-tip-title="Ever Teams"/);
	assert.match(teams, /data-tip-line="Work and project management"/);
	assert.match(teams, /aria-describedby="t-d-teams"/);
	assert.match(html, /<span hidden id="t-d-teams">Work and project management<\/span>/);
});

test('the rail: add always there; the gear only with a settings address; on its own the add tile names no Ever host', () => {
	const connected = tiles(rail(), 'ever-rail-bottom');
	assert.match(connected[0].attributes, /href="https:\/\/app\.ever\.co\/[^"]*add=app/);
	const alone = railHtml({ apps: [], current: 'gauzy', platformUrl: null, settingsHref: '/settings/apps', idPrefix: 't' });
	const bottom = tiles(alone, 'ever-rail-bottom');
	assert.match(bottom[0].attributes, /href="\/settings\/apps#add-an-app"/);
	assert.doesNotMatch(alone, /ever\.co|ever\.team/);
	const noGear = tiles(railHtml({ apps: EVER_APPS, current: 'gauzy', idPrefix: 't' }), 'ever-rail-bottom');
	assert.deepEqual(
		noGear.map((tile) => tile.kind),
		['add']
	);
});

test('markup from host data is escaped everywhere, and an unsafe address never becomes a link or a picture', () => {
	const options = { apps: EVER_APPS, current: 'gauzy', yourApps: YOURS, idPrefix: 't' };
	for (const html of [railHtml(options), settingsHtml({ ...options, about: EVER_APP_ABOUT })]) {
		assert.doesNotMatch(html, /<img src=x/);
		assert.doesNotMatch(html, /javascript:/);
		assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
	}
});

test('a tooltip sits right of its tile, centred; left when the right has no room; always inside the window', () => {
	const viewport = { width: 1470, height: 695 };
	const tip = { width: 200, height: 48 };
	const tile = { left: 8, top: 100, right: 48, bottom: 140, height: 40 };
	const right = placeTooltip(tile, tip, viewport);
	assert.equal(right.side, 'right');
	assert.equal(right.left > tile.right, true);
	assert.equal(right.top, 100 + 20 - 24);
	const atRightEdge = { left: 1422, top: 100, right: 1462, bottom: 140, height: 40 };
	const flipped = placeTooltip(atRightEdge, tip, viewport);
	assert.equal(flipped.side, 'left');
	assert.equal(flipped.left + tip.width < atRightEdge.left, true);
	const low = placeTooltip({ left: 8, top: 680, right: 48, bottom: 720, height: 40 }, tip, viewport);
	assert.equal(low.top + tip.height <= viewport.height, true);
	const high = placeTooltip({ left: 8, top: -10, right: 48, bottom: 30, height: 40 }, tip, viewport);
	assert.equal(high.top >= 0, true);
	assert.equal(TOOLTIP_DELAY_MS, 300);
});

test('the figure button as a string: a closed button with the figure of the current app', () => {
	const html = triggerHtml({ apps: EVER_APPS, current: 'teams', idPrefix: 't' });
	assert.match(html, /^<button type="button" class="ever-sw-trigger"/);
	assert.match(html, /aria-expanded="false"/);
	assert.match(html, /aria-haspopup="dialog"/);
	assert.match(html, /<svg[^>]*class="ever-mark[^"]*"[^>]*data-app="teams"/);
});

const settings = (extra = {}) =>
	settingsHtml({ apps: EVER_APPS, current: 'gauzy', platformUrl: 'https://app.ever.co', idPrefix: 't', about: EVER_APP_ABOUT, ...extra });
const rowOf = (html, id) => {
	const start = html.indexOf(`<li class="ever-set-row" data-id="${id}"`);
	return start < 0 ? '' : html.slice(start, html.indexOf('</li>', start));
};
const control = (row, key) => new RegExp(`<button ([^>]*data-key="${key}:[^"]*"[^>]*)>`).exec(row)?.[1] ?? '';

test('the settings list has a row for every app, hidden ones included, each with its six controls', () => {
	const html = settings({ yourApps: YOURS.slice(0, 2), prefs: set({ hidden: ['rec'] }) });
	assert.equal([...html.matchAll(/<li class="ever-set-row"/g)].length, EVER_APPS.length + 2);
	const rec = rowOf(html, 'rec');
	assert.match(rec, /^<li class="ever-set-row" data-id="rec" data-hidden>/);
	assert.match(control(rec, 'show'), /role="switch"/);
	assert.match(control(rec, 'show'), /aria-checked="false"/);
	assert.match(control(rec, 'show'), /aria-label="Show Ever Rec"/);
	for (const key of ['grip', 'pin', 'show', 'up', 'down', 'details']) {
		assert.notEqual(control(rec, key), '', key);
	}
	assert.match(control(rec, 'pin'), /aria-disabled="true"/, 'a hidden app cannot be pinned');
	assert.match(control(rec, 'pin'), /aria-describedby="t-pin-hidden"/);
	assert.match(html, /<h3 class="ever-set-group" id="t-g-ever">Ever apps<\/h3>/);
	assert.match(html, /<h3 class="ever-set-group" id="t-g-yours">Your apps<\/h3>/);
});

test('settings: the app the person is in cannot be hidden, and the ends of a group cannot move further', () => {
	const html = settings();
	const gauzy = rowOf(html, 'gauzy');
	assert.match(control(gauzy, 'show'), /aria-checked="true"/);
	assert.match(control(gauzy, 'show'), /aria-disabled="true"/);
	assert.match(gauzy, /You are here/);
	const first = rowOf(html, EVER_APPS[0].id);
	const last = rowOf(html, EVER_APPS.at(-1).id);
	assert.match(control(first, 'up'), /aria-disabled="true"/);
	assert.doesNotMatch(control(first, 'down'), /aria-disabled/);
	assert.match(control(last, 'down'), /aria-disabled="true"/);
	assert.doesNotMatch(html, /class="ever-set-group"/, 'one group needs no group heading');
});

test('settings: at the pin limit the other pins say why they cannot be pressed', () => {
	const pinned = EVER_APPS.slice(0, PIN_LIMIT).map((app) => app.id);
	const html = settings({ prefs: set({ pinned }) });
	assert.match(control(rowOf(html, pinned[0]), 'pin'), /aria-pressed="true"/);
	assert.doesNotMatch(control(rowOf(html, pinned[0]), 'pin'), /aria-disabled/);
	const other = control(rowOf(html, EVER_APPS[PIN_LIMIT].id), 'pin');
	assert.match(other, /aria-disabled="true"/);
	assert.match(other, /aria-describedby="t-pin-limit"/);
	assert.match(html, new RegExp(`<p hidden id="t-pin-limit">${fillString(SETTINGS_STRINGS_EN.pinLimit, { count: PIN_LIMIT })}</p>`));
});

test('settings: "Where it shows" needs two places; the person’s choice is checked, else the app’s default', () => {
	assert.doesNotMatch(settings(), /data-part="placement"/);
	assert.doesNotMatch(settings({ placements: ['rail'] }), /data-part="placement"/);
	const byDefault = settings({ placements: ['sidebar', 'header', 'rail'], defaultPlacement: 'header' });
	assert.match(byDefault, /<input type="radio" class="ever-set-radio" name="t-place" value="header" checked/);
	assert.equal([...byDefault.matchAll(/type="radio"/g)].length, 3);
	const chosen = settings({ placements: ['sidebar', 'header', 'rail'], defaultPlacement: 'header', prefs: set({ placement: 'rail' }) });
	assert.match(chosen, /value="rail" checked/);
	assert.doesNotMatch(chosen, /value="header" checked/);
	const notOffered = settings({ placements: ['sidebar', 'header'], prefs: set({ placement: 'rail' }) });
	assert.match(notOffered, /value="sidebar" checked/, 'a place this app does not offer falls back to its default');
});

test('settings: "Add an app" is a link to Ever Platform when connected; on its own a button, or the host’s own address', () => {
	const connected = settings();
	assert.match(connected, /<section class="ever-set-section" data-part="add" id="add-an-app"/);
	assert.match(connected, /<a class="ever-set-button" href="https:\/\/app\.ever\.co\/[^"]*add=app[^"]*" data-act="add"/);
	assert.match(connected, /You create it in Ever Platform/);
	const alone = settingsHtml({ apps: [], current: 'gauzy', platformUrl: null, idPrefix: 't' });
	assert.match(alone, /<button type="button" class="ever-set-button" data-act="add"/);
	assert.doesNotMatch(alone, /ever\.co|Ever Platform/);
	const own = settingsHtml({ apps: [], current: 'gauzy', platformUrl: null, addHref: '/apps/new', docsHref: '/docs/apps', idPrefix: 't' });
	assert.match(own, /<a class="ever-set-button" href="\/apps\/new" data-act="add"/);
	assert.match(own, /<a class="ever-set-link" href="\/docs\/apps"[^>]*>How apps are created<\/a>/);
	assert.doesNotMatch(connected, /How apps are created/, 'no docs link without an address');
});

test('settings: reset is there to press only when something was changed; blocks and heading levels are the host’s choice', () => {
	assert.match(settings(), /data-act="reset" data-key="reset" aria-disabled="true"/);
	assert.doesNotMatch(settings({ prefs: set({ hidden: ['rec'] }) }), /data-act="reset" data-key="reset" aria-disabled/);
	const two = settings({ parts: ['add', 'list'], headingLevel: 3 });
	assert.deepEqual(
		[...two.matchAll(/data-part="([a-z]+)"/g)].map((match) => match[1]),
		['add', 'list']
	);
	assert.match(two, /<h3 class="ever-set-title"/);
	assert.match(settings({ status: 'offline' }), /class="ever-set-note"/);
	assert.doesNotMatch(settings({ status: 'ready' }), /class="ever-set-note"/);
});

test('the custom elements are safe on a server: importing does nothing and every define answers false', () => {
	assert.equal(typeof customElements, 'undefined');
	for (const define of [defineEverElements, defineEverMark, defineEverAppSwitcher, defineEverAppRail, defineEverAppsSettings]) {
		assert.equal(define(), false);
	}
});
