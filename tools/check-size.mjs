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
	// A site without React (SolidJS, plain pages) registers the figure and the switcher, and leaves the rail out:
	// the named imports below are what such a site writes, and its bundler drops the rest.
	'app-switcher/element + catalog (a site without React: figure + switcher)': {
		entry: ['app-switcher/element.js', 'catalog/index.js'],
		names: [['defineEverAppSwitcher', 'defineEverMark'], ['EVER_APPS']],
		// Three quarters of a kilobyte over the plan's 15: this entry carries its own renderer, where the React one
		// leans on React. The first-visit sequence's wait for a consent box took what room there was (0.5 kB in
		// 0.2.1), and finding a cookie box that nothing marks took 0.2 kB more (0.2.2). No Ever site ships this
		// entry today (they are React sites, on the line above).
		limit: 15.75 * 1024
	},
	// An app's shell without React: the figure, the switcher and the rail. The plan's budget is for sites; this
	// one and the next two keep the apps honest.
	'app-switcher/element + catalog (an app without React: figure, switcher, rail)': {
		entry: ['app-switcher/element.js', 'catalog/index.js'],
		names: [['defineEverElements'], ['EVER_APPS']],
		limit: 20 * 1024
	},
	// What the Apps settings page adds, in its own chunk.
	'app-switcher/element (the settings blocks alone)': {
		entry: ['app-switcher/element.js'],
		names: [['defineEverAppsSettings']],
		limit: 12 * 1024
	},
	'app-switcher/settings (the settings blocks for React)': { entry: ['app-switcher/settings-react.js'], limit: 12 * 1024 },
	// A React app: the rail beside the list.
	'app-switcher/react + rail + catalog (a React app)': {
		entry: ['app-switcher/react.js', 'app-switcher/rail.js', 'catalog/index.js'],
		limit: 20 * 1024
	},
	'mark/react (the figure alone)': { entry: ['mark/react.js'], limit: 4 * 1024 }
};

const CSS = {
	'styles.css (list + figure)': 'dist/css/ever-ui.css',
	'app.css (list + figure + rail + settings)': 'dist/css/app.css',
	'mark.css (figure alone)': 'dist/css/mark.css'
};

export async function measure() {
	const rows = [];
	for (const [name, { entry, names, limit }] of Object.entries(BUDGETS)) {
		const source = entry
			.map(
				(file, index) =>
					`export ${names ? `{ ${names[index].join(', ')} }` : '*'} from ${JSON.stringify(join(root, 'dist/esm', file).replace(/\\/g, '/'))};`
			)
			.join('\n');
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
