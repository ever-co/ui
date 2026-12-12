import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { EVER_APPS } from '../../dist/esm/catalog/index.js';
import {
	MARK_BUMP_MS,
	MARK_PATH,
	MARK_SPIN_SECONDS,
	markColors,
	markHtml,
	markSvg,
	nextMarkId,
	TILE_CORNER_SHARE,
	TILE_FIGURE_SHARE,
	tileBox,
	tileSvg
} from '../../dist/esm/mark/index.js';
import { EverAppTile, EverMark, EverTilePicture } from '../../dist/esm/mark/react.js';
import { APP_TILES, DEFAULT_TILE, PLATFORM_TILE, TILE_BORDER, TILE_TINTS, tileOfApp } from '../../dist/esm/tokens/index.js';

const gradientIds = (html) => [...html.matchAll(/<linearGradient id="([^"]+)"/g)].map((match) => match[1]);

test("the figure is today's path, one turn in nine seconds, a 250 ms bump", () => {
	assert.ok(MARK_PATH.startsWith('M0.301305 30.0417'));
	assert.equal(MARK_SPIN_SECONDS, 9);
	assert.equal(MARK_BUMP_MS, 250);
});

test('colours: a product by id, Platform by default, explicit stops win', () => {
	assert.deepEqual(markColors(), { slot: 'platform', from: '#FF1CF7', to: '#00F0FF' });
	assert.equal(markColors({ app: 'gauzy' }).slot, 'blue-1');
	assert.equal(markColors({ app: 'not-an-app' }).slot, 'platform');
	assert.deepEqual(markColors({ app: 'gauzy', from: '#111111', to: '#222222' }), { slot: 'custom', from: '#111111', to: '#222222' });
});

test('the still SVG is self-contained: inline colours, no script, no animation, no CSS variables', () => {
	const svg = markSvg({ app: 'works', size: 64 });
	assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="64" height="64" viewBox="0 0 40 42"/);
	assert.match(svg, /stop-color="#FF4CC7"/);
	assert.doesNotMatch(svg, /var\(|<script|animation/);
	assert.match(svg, /aria-hidden="true"/);
	assert.match(markSvg({ title: 'Ever Platform' }), /role="img" aria-label="Ever Platform"/);
});

test("a figure with a dark pair can follow the browser's colour scheme (favicons) or be drawn dark", () => {
	const adaptive = markSvg({ app: 'fire', adaptive: true });
	assert.match(adaptive, /@media \(prefers-color-scheme:dark\)/);
	assert.match(adaptive, /stop-color="#63002B"/);
	assert.match(markSvg({ app: 'fire', theme: 'dark' }), /stop-color="#FFB1C3"/);
	assert.doesNotMatch(markSvg({ app: 'works', adaptive: true }), /@media/, 'no dark pair, no rule');
});

test('markup is escaped', () => {
	assert.doesNotMatch(markSvg({ from: '"><script>', to: '#000000' }), /<script>/);
	assert.doesNotMatch(markHtml({ className: '"><img src=x>' }), /<img/);
});

test('the live figure (no React): unique ids, turning by default, both pairs as custom properties', () => {
	const first = markHtml({ app: 'ops' });
	const second = markHtml({ app: 'ops' });
	assert.notEqual(gradientIds(first)[0], gradientIds(second)[0]);
	assert.notEqual(nextMarkId(), nextMarkId());
	assert.match(first, /class="ever-mark" data-spin="true" data-app="ops"/);
	assert.match(first, /--em-lf:#6A00C8;--em-lt:#460088;--em-df:#C0A5FF;--em-dt:#A97CFF/);
	assert.match(markHtml({ spin: false }), /data-spin="false"/);
});

test('React: several figures on one page never share a gradient id', () => {
	const html = renderToString(
		createElement(
			'div',
			null,
			createElement(EverMark, { app: 'platform' }),
			createElement(EverMark, { app: 'platform' }),
			createElement(EverMark, { app: 'teams' })
		)
	);
	const ids = gradientIds(html);
	assert.equal(ids.length, 3);
	assert.equal(new Set(ids).size, 3);
	for (const id of ids) {
		assert.ok(html.includes(`fill="url(#${id})"`), 'each figure paints with its own gradient');
	}
});

test('React: decoration by default, named when it has a title, still when asked', () => {
	const plain = renderToString(createElement(EverMark, { app: 'rec', size: 24 }));
	assert.match(plain, /aria-hidden="true"/);
	assert.match(plain, /width="24" height="24"/);
	assert.match(plain, /data-spin="true"/);
	assert.match(plain, /class="ever-mark"/);
	assert.match(renderToString(createElement(EverMark, { title: 'Ever Rec' })), /role="img" aria-label="Ever Rec"/);
	assert.match(renderToString(createElement(EverMark, { spin: false })), /data-spin="false"/);
	assert.match(renderToString(createElement(EverMark, { bumping: true })), /data-bumping="true"/);
	assert.match(renderToString(createElement(EverMark, { theme: 'dark' })), /data-theme="dark"/);
});

test("React: today's `disableBlend` prop is accepted and never reaches the DOM", () => {
	const html = renderToString(createElement(EverMark, { disableBlend: true, className: 'size-6' }));
	assert.doesNotMatch(html, /disableblend|mix-blend/i);
	assert.match(html, /class="ever-mark size-6"/);
});

test("a tile: the product's near-black square, a light hairline, the figure in white; Platform black with its gradient", () => {
	const gauzy = tileSvg({ tile: tileOfApp('gauzy'), size: 48 });
	assert.match(
		gauzy,
		/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" class="ever-tile" width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">/
	);
	assert.match(gauzy, /<rect x="0.5" y="0.5" width="47" height="47" rx="11.5" fill="#001F41" stroke="rgba\(255,255,255,0.18\)"\/>/);
	assert.match(gauzy, /<path fill="#fff"/);
	assert.doesNotMatch(gauzy, /linearGradient|var\(|<script|animation/, 'self-contained, and no gradient to carry');
	assert.ok(gauzy.includes(MARK_PATH));

	const platform = tileSvg({ tile: tileOfApp('platform'), id: 'p' });
	assert.match(platform, /width="32" height="32"/, '32 px unless a size is given');
	assert.match(platform, /fill="#000000"/);
	assert.match(platform, /<linearGradient id="p"[^>]*>.*stop-color="#FF1CF7".*stop-color="#00F0FF"/);
	assert.match(platform, /<path fill="url\(#p\)"/);

	assert.match(tileSvg({ tile: tileOfApp('teams'), title: 'Ever Teams' }), /role="img" aria-label="Ever Teams"/);
	assert.match(tileSvg({ tile: tileOfApp('teams'), weight: 0.8 }), /stroke="#fff" stroke-width="0.8"/);
	assert.match(tileSvg({ tile: tileOfApp('teams'), className: 'x"y' }), /class="ever-tile x&quot;y"/);
	// The figure takes 68% of the tile and sits in its middle; the corner is a quarter of the side.
	assert.deepEqual(tileBox(40), { corner: 10, x: 6.4, y: 5.72, width: 27.2, height: 28.56 });
	assert.equal(TILE_FIGURE_SHARE, 0.68);
	assert.equal(TILE_CORNER_SHARE, 0.25);
});

test('tiles by id: every product has one, an id nobody knows gets the neutral tile', () => {
	assert.deepEqual(tileOfApp('platform'), PLATFORM_TILE);
	assert.deepEqual(PLATFORM_TILE, { bg: '#000000', border: TILE_BORDER, figure: 'gradient' });
	assert.equal(TILE_BORDER, 'rgba(255,255,255,0.18)');
	assert.deepEqual(tileOfApp('not-an-app'), DEFAULT_TILE);
	assert.deepEqual(tileOfApp(undefined), DEFAULT_TILE);
	assert.deepEqual(DEFAULT_TILE, { bg: TILE_TINTS.graphite, border: TILE_BORDER, figure: 'white' });
	for (const app of EVER_APPS) {
		assert.deepEqual(tileOfApp(app.id), app.tile, app.id);
		assert.deepEqual(APP_TILES[app.id], app.tile, app.id);
	}
	assert.equal(Object.keys(APP_TILES).length, EVER_APPS.length);
	assert.equal(Object.keys(TILE_TINTS).length, 18);
});

test('React: <EverAppTile app> draws the same picture as the string renderer, on the server too', () => {
	const html = renderToString(createElement(EverAppTile, { app: 'gauzy', size: 48 }));
	assert.match(html, /^<svg[^>]*class="ever-tile"[^>]*>/);
	assert.match(html, /width="48" height="48" viewBox="0 0 48 48"/);
	assert.match(html, /<rect x="0.5" y="0.5" width="47" height="47" rx="11.5" fill="#001F41" stroke="rgba\(255,255,255,0.18\)"/);
	assert.match(html, /<path fill="#fff"/);
	assert.match(html, /aria-hidden="true"/);
	const platform = renderToString(createElement(EverAppTile, { app: 'platform', title: 'Ever Platform' }));
	assert.match(platform, /role="img" aria-label="Ever Platform"/);
	assert.match(platform, /stop-color="#FF1CF7"/);
	assert.match(platform, /fill="url\(#/);
	// A tile given by hand (an entry that is not in the catalog) wins over the id.
	const own = renderToString(
		createElement(EverAppTile, { app: 'gauzy', tile: { bg: '#101820', border: 'rgba(255,255,255,0.18)', figure: 'white' } })
	);
	assert.match(own, /fill="#101820"/);
	assert.match(renderToString(createElement(EverTilePicture, { tile: DEFAULT_TILE, className: 'mine' })), /class="ever-tile mine"/);
});
