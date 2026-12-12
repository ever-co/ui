import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { EVER_APP_ABOUT } from '../../dist/esm/catalog/about.js';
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
		// A pattern (one module per product) is checked with one product.
		assert.ok(existsSync(new URL(target.replace('*', 'gauzy'), root)), `${path} → ${target} is missing`);
		assert.ok(manifest.exports[`./${path}`], `${path} is not in the exports map`);
	}
	assert.equal(manifest.exports['./catalog/apps/*'].import.default, './dist/esm/catalog/apps/*.js');
	assert.ok(existsSync(new URL('dist/cjs/catalog/apps/gauzy.js', root)));
});

test('a site that leaves products out imports the others by name, and ships no word of the ones it left out', async () => {
	const { build } = await import('esbuild');
	const dist = (path) => JSON.stringify(fileURLToPath(new URL(`dist/esm/${path}`, root)));
	const bundle = async (source) => {
		const result = await build({
			stdin: { contents: source, resolveDir: fileURLToPath(root), loader: 'js' },
			bundle: true,
			minify: true,
			format: 'esm',
			write: false,
			external: ['react', 'react-dom', 'react/jsx-runtime'],
			logLevel: 'silent'
		});
		return result.outputFiles[0].text;
	};
	const leftOut = ['one', 'ops'];
	// Every text of the two entries that a reader or a crawler could take for the product: names, lines, hosts.
	const words = EVER_APPS.filter((app) => leftOut.includes(app.id)).flatMap((app) => [
		app.name,
		app.line,
		app.site,
		...Object.values(app.siteEnv ?? {}),
		...Object.values(app.app ?? {}),
		EVER_APP_ABOUT[app.id]
	]);
	assert.equal(words.length, 2 * 9);
	const names = EVER_APPS.filter((app) => !leftOut.includes(app.id)).map((app) => `EVER_${app.id.toUpperCase()}`);
	const page = await bundle(
		`import { ${names.join(', ')} } from ${dist('catalog/apps/index.js')};\n` +
			`import { EverAppSwitcher } from ${dist('app-switcher/react.js')};\n` +
			`import { defineEverAppSwitcher, defineEverMark, defineEverAppTile } from ${dist('app-switcher/element.js')};\n` +
			`import { EverAppTile, EverMark } from ${dist('mark/react.js')};\n` +
			`export const APPS = [${names.join(', ')}];\n` +
			'export { EverAppSwitcher, defineEverAppSwitcher, defineEverMark, defineEverAppTile, EverAppTile, EverMark };\n'
	);
	for (const word of words) {
		assert.ok(!page.includes(word), `the page carries "${word}"`);
	}
	assert.doesNotMatch(page, /Ever (One|Ops)\b/);
	assert.match(page, /Ever Gauzy/, 'and it does carry the ones it lists');
	assert.match(page, /https:\/\/ever\.tech/);
	// The whole list, for comparison: that is where the words are.
	const whole = await bundle(`export { EVER_APPS } from ${dist('catalog/index.js')};\n`);
	assert.match(whole, /Ever One/);
	assert.match(whole, /Ever Ops/);
	// One product by its own path is that product and nothing else.
	const one = await bundle(`export { EVER_TECH } from ${dist('catalog/apps/tech.js')};\n`);
	assert.match(one, /Ever Tech/);
	assert.doesNotMatch(one, /Ever (?!Tech)[A-Z]/);
});

test('the still figures are written for every product', () => {
	for (const app of EVER_APPS) {
		const svg = readFileSync(new URL(`dist/mark/svg/${app.id}.svg`, root), 'utf8');
		assert.match(svg, /^<!-- Ever brand assets — not covered by the code licence, see TRADEMARKS\.md -->\n<svg xmlns/);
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
			/^<!-- Ever brand assets — not covered by the code licence, see TRADEMARKS\.md -->\n<svg xmlns/
		);
	}
});
