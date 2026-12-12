import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { EverAppSwitcher } from '../../dist/esm/app-switcher/react.js';
import { EVER_APPS } from '../../dist/esm/catalog/index.js';

const require = createRequire(import.meta.url);
const render = (props) => renderToString(createElement(EverAppSwitcher, { apps: EVER_APPS, ...props }));

test('nothing in the package touches the window when it is imported', () => {
	assert.equal(typeof globalThis.window, 'undefined');
	assert.equal(typeof globalThis.document, 'undefined');
	assert.equal(typeof globalThis.localStorage?.getItem, 'undefined');
});

test('the server render is the figure in a button and nothing else: no list, no storage read', () => {
	const html = render({ current: 'platform', context: 'site' });
	assert.match(html, /^<button type="button" class="ever-sw-trigger"/);
	assert.match(html, /aria-haspopup="dialog"/);
	assert.match(html, /aria-expanded="false"/);
	assert.match(html, /aria-label="Switch to another Ever platform or app"/);
	assert.match(html, /<svg[^>]*class="ever-mark"/);
	assert.doesNotMatch(html, /ever-sw-panel|ever-sw-intro|data-ever-intro/);
	assert.doesNotMatch(html, /Gauzy/, 'no row is rendered before the list opens');
});

test("the figure in the header is the current product's, at a fixed size, so nothing shifts when it hydrates", () => {
	const html = render({ current: 'gauzy', context: 'site', markSize: 28 });
	assert.match(html, /data-app="gauzy"/);
	assert.match(html, /width="28" height="28"/);
	assert.match(html, /--em-lf:#005DCA/);
});

test('the same props always give the same markup', () => {
	assert.equal(render({ current: 'works', context: 'site', intro: true }), render({ current: 'works', context: 'site', intro: true }));
	assert.equal(
		render({ current: 'works', context: 'app' }),
		render({ current: 'works', context: 'app', links: 'gauzy=https://g.example' })
	);
});

test('"use client" opens the React entry in both builds, so a server component can import it', () => {
	for (const file of ['dist/esm/app-switcher/react.js', 'dist/cjs/app-switcher/react.js']) {
		const text = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
		assert.match(text, /^["']use client["'];/, file);
	}
	for (const file of ['dist/esm/mark/react.js', 'dist/esm/app-switcher/index.js', 'dist/esm/catalog/index.js']) {
		const text = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
		assert.doesNotMatch(text.slice(0, 40), /use client/, `${file} must stay usable on the server`);
	}
});

test('the CommonJS build loads and renders the same markup', () => {
	const cjs = require('../../dist/cjs/app-switcher/react.js');
	const catalog = require('../../dist/cjs/catalog/index.js');
	const react = require('react');
	const server = require('react-dom/server');
	assert.equal(catalog.EVER_APPS.length, EVER_APPS.length);
	const html = server.renderToString(react.createElement(cjs.EverAppSwitcher, { apps: catalog.EVER_APPS, current: 'platform' }));
	assert.match(html, /^<button type="button" class="ever-sw-trigger"/);
});

test('React 18 renders it too', () => {
	// Every request for React made while this runs gets React 18, also the ones react-dom 18 makes itself.
	const Module = require('node:module');
	const original = Module._resolveFilename;
	const swap = {
		react: require.resolve('react18'),
		'react/jsx-runtime': require.resolve('react18/jsx-runtime'),
		'react-dom': require.resolve('react-dom18')
	};
	const isOurs = (path) => /[\\/]dist[\\/]cjs[\\/]/.test(path);
	const forget = () => {
		for (const key of Object.keys(require.cache).filter(isOurs)) {
			delete require.cache[key];
		}
	};
	forget();
	Module._resolveFilename = function resolve(request, ...rest) {
		return swap[request] ?? original.call(this, request, ...rest);
	};
	try {
		const react18 = require('react18');
		const server18 = require('react-dom18/server');
		assert.match(react18.version, /^18\./);
		const cjs = require('../../dist/cjs/app-switcher/react.js');
		const mark = require('../../dist/cjs/mark/react.js');
		const html = server18.renderToString(
			react18.createElement(
				'div',
				null,
				react18.createElement(cjs.EverAppSwitcher, { apps: EVER_APPS, current: 'rec' }),
				react18.createElement(mark.EverMark, { app: 'rec' })
			)
		);
		assert.match(html, /class="ever-sw-trigger"/);
		const ids = [...html.matchAll(/<linearGradient id="([^"]+)"/g)].map((match) => match[1]);
		assert.equal(new Set(ids).size, 2);
	} finally {
		Module._resolveFilename = original;
		forget();
	}
});
