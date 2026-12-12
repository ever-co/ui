import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { MARK_BUMP_MS, MARK_PATH, MARK_SPIN_SECONDS, markColors, markHtml, markSvg, nextMarkId } from '../../dist/esm/mark/index.js';
import { EverMark } from '../../dist/esm/mark/react.js';

const gradientIds = (html) => [...html.matchAll(/<linearGradient id="([^"]+)"/g)].map((match) => match[1]);

test("the figure is today's path, one turn in nine seconds, a 250 ms bump", () => {
	assert.ok(MARK_PATH.startsWith('M0.301305 30.0417'));
	assert.equal(MARK_SPIN_SECONDS, 9);
	assert.equal(MARK_BUMP_MS, 250);
});

test('colours: a product by id, Platform by default, explicit stops win', () => {
	assert.deepEqual(markColors(), { slot: 'platform', from: '#FF1CF7', to: '#00F0FF' });
	assert.equal(markColors({ app: 'gauzy' }).slot, 'rose-1');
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
