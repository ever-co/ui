import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { EVER_APPS } from '../../dist/esm/catalog/index.js';
import { measure } from '../../tools/check-size.mjs';

const root = new URL('../../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

test('the switcher stays inside its size budget (15 kB gzipped, React not counted)', async () => {
	const { rows } = await measure();
	for (const row of rows) {
		assert.ok(row.gzip <= row.limit, `${row.name}: ${row.gzip} bytes gzipped, budget ${row.limit}`);
	}
});

test('a git install runs nothing: no install-time script, and no runtime dependency', () => {
	for (const name of ['preinstall', 'install', 'postinstall', 'prepare', 'prepack', 'postpack']) {
		assert.equal(manifest.scripts[name], undefined, `${name} would run when a site installs the release tag`);
	}
	assert.deepEqual(manifest.dependencies ?? {}, {});
	assert.equal(manifest.peerDependencies.react, '>=18');
	assert.equal(manifest.peerDependenciesMeta.react.optional, true);
});

test('projects on the old TypeScript module resolution find the types', () => {
	for (const [path, [target]] of Object.entries(manifest.typesVersions['*'])) {
		assert.ok(existsSync(new URL(target, root)), `${path} → ${target} is missing`);
		assert.ok(manifest.exports[`./${path}`], `${path} is not in the exports map`);
	}
});

test('the still figures are written for every product', () => {
	for (const app of EVER_APPS) {
		const svg = readFileSync(new URL(`dist/mark/svg/${app.id}.svg`, root), 'utf8');
		assert.match(svg, /^<!-- Ever brand assets — not licensed under Apache-2\.0, see TRADEMARKS\.md -->\n<svg xmlns/);
		assert.ok(svg.includes(app.figure.from));
		assert.ok(existsSync(new URL(`dist/mark/svg/${app.id}-dark.svg`, root)));
	}
});

test('icons: an .ico with 16, 32 and 48 px pictures and PNGs of the stated sizes', {
	skip: !existsSync(new URL('dist/icons', root))
}, () => {
	const pngSize = (buffer) => {
		assert.equal(buffer.subarray(1, 4).toString('latin1'), 'PNG');
		return [buffer.readUInt32BE(16), buffer.readUInt32BE(20)];
	};
	for (const app of EVER_APPS) {
		const dir = new URL(`dist/icons/${app.id}/`, root);
		const ico = readFileSync(new URL('favicon.ico', dir));
		assert.equal(ico.readUInt16LE(2), 1, 'icon type');
		assert.equal(ico.readUInt16LE(4), 3, 'three pictures');
		const sizes = [0, 1, 2].map((index) => {
			const entry = 6 + index * 16;
			const offset = ico.readUInt32LE(entry + 12);
			const length = ico.readUInt32LE(entry + 8);
			assert.deepEqual(pngSize(ico.subarray(offset, offset + length)), [ico.readUInt8(entry), ico.readUInt8(entry + 1)]);
			return ico.readUInt8(entry);
		});
		assert.deepEqual(sizes, [16, 32, 48]);
		assert.deepEqual(pngSize(readFileSync(new URL('apple-touch-icon.png', dir))), [180, 180]);
		assert.deepEqual(pngSize(readFileSync(new URL('icon-192.png', dir))), [192, 192]);
		assert.deepEqual(pngSize(readFileSync(new URL('icon-512.png', dir))), [512, 512]);
		assert.deepEqual(pngSize(readFileSync(new URL('icon-maskable-512.png', dir))), [512, 512]);
		assert.match(
			readFileSync(new URL('favicon.svg', dir), 'utf8'),
			/^<!-- Ever brand assets — not licensed under Apache-2\.0, see TRADEMARKS\.md -->\n<svg xmlns/
		);
	}
});
