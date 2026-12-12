// The size budget: what a site ships for the switcher, minified and gzipped, without React itself.
// Run after the build (it bundles dist/esm the way a site's bundler would). Fails when over budget.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Bytes, gzipped. The budget is on the switcher's JavaScript (PLAN §3b: 15 kB). */
export const BUDGETS = {
	'app-switcher/react (list, figure, first-visit sequence)': { entry: ['app-switcher/react.js'], limit: 15 * 1024 },
	'app-switcher/react + catalog (what an Ever site ships)': { entry: ['app-switcher/react.js', 'catalog/index.js'], limit: 15 * 1024 },
	// The whole core: an app's settings page loads all of it (preferences, stores, settings logic). A site does not.
	'app-switcher (the whole core, no renderer)': { entry: ['app-switcher/index.js'], limit: 12 * 1024 },
	'mark/react (the figure alone)': { entry: ['mark/react.js'], limit: 4 * 1024 }
};

const CSS = { 'styles.css (list + figure)': 'dist/css/ever-ui.css', 'mark.css (figure alone)': 'dist/css/mark.css' };

export async function measure() {
	const rows = [];
	for (const [name, { entry, limit }] of Object.entries(BUDGETS)) {
		const source = entry.map((file) => `export * from ${JSON.stringify(join(root, 'dist/esm', file).replace(/\\/g, '/'))};`).join('\n');
		const result = await build({
			stdin: { contents: source, resolveDir: root, loader: 'js' },
			bundle: true,
			minify: true,
			format: 'esm',
			platform: 'browser',
			target: 'es2020',
			external: ['react', 'react-dom', 'react/jsx-runtime'],
			write: false,
			logLevel: 'silent'
		});
		const code = result.outputFiles[0].contents;
		rows.push({ name, raw: code.length, gzip: gzipSync(code, { level: 9 }).length, limit });
	}
	const css = Object.entries(CSS).map(([name, file]) => {
		const text = readFileSync(join(root, file));
		return { name, raw: text.length, gzip: gzipSync(text, { level: 9 }).length };
	});
	return { rows, css };
}

const kB = (bytes) => `${(bytes / 1024).toFixed(2)} kB`;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
	const { rows, css } = await measure();
	let isOver = false;
	for (const row of rows) {
		const over = row.gzip > row.limit;
		isOver ||= over;
		console.log(`${over ? 'OVER' : 'ok  '}  ${row.name}: ${kB(row.gzip)} gzip (${kB(row.raw)} minified), budget ${kB(row.limit)}`);
	}
	for (const row of css) {
		console.log(`      ${row.name}: ${kB(row.gzip)} gzip (${kB(row.raw)})`);
	}
	if (isOver) {
		console.error('\nOver the size budget.');
		process.exit(1);
	}
}
