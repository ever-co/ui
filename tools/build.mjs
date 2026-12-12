// Builds dist/: ESM and CommonJS modules (one file per source file, so the subpath exports share code), type
// declarations for both, the stylesheets, the resolved catalog and palette as JSON, and a still SVG per product.
// `--icons` also renders every product's favicon and app icons (tools/gen-icons.mjs).
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { build } from 'esbuild';

import { BRAND_NOTICE, svgFile, writeBrandNotice } from './brand-notice.mjs';
import { readSources, resolveCatalog } from './gen-data.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const src = join(root, 'src');

function walk(directory) {
	const files = [];
	for (const name of readdirSync(directory)) {
		const path = join(directory, name);
		if (statSync(path).isDirectory()) {
			files.push(...walk(path));
		} else {
			files.push(path);
		}
	}
	return files;
}

function run(command, args) {
	execFileSync(command, args, { cwd: root, stdio: 'inherit' });
}

run(process.execPath, ['tools/gen-data.mjs']);
rmSync(dist, { recursive: true, force: true });

const sources = walk(src).filter((file) => /\.tsx?$/.test(file) && !file.endsWith('.d.ts'));
const shared = {
	entryPoints: sources,
	outbase: src,
	bundle: false,
	platform: 'neutral',
	target: 'es2020',
	jsx: 'automatic',
	sourcemap: false,
	logLevel: 'warning'
};
await build({ ...shared, format: 'esm', outdir: join(dist, 'esm') });
await build({ ...shared, format: 'cjs', outdir: join(dist, 'cjs') });
writeFileSync(join(dist, 'cjs/package.json'), '{ "type": "commonjs" }\n');

// The React entry points: each is a client module.
const CLIENT_MODULES = ['app-switcher/react.js', 'app-switcher/rail.js', 'app-switcher/settings-react.js'];

// The stylesheets only apps need, each also shipped on its own.
const APP_STYLES = ['rail', 'settings'];

// A client module keeps its directive as the first statement, so a server component can import it. esbuild
// writes "use strict" in front of it in CommonJS: put the client directive first there.
for (const format of ['esm', 'cjs']) {
	for (const module of CLIENT_MODULES) {
		const file = join(dist, format, module);
		const built = readFileSync(file, 'utf8').replace(/^"use strict";\n"use client";\n/, '"use client";\n"use strict";\n');
		if (!built.startsWith('"use client";')) {
			throw new Error(`dist/${format}/${module} lost its "use client" directive`);
		}
		writeFileSync(file, built);
	}
}

// Declarations next to the ESM files, and a copy next to the CommonJS ones (so `require` types resolve too).
run(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.build.json']);
for (const file of walk(join(dist, 'esm')).filter((path) => path.endsWith('.d.ts'))) {
	const target = join(dist, 'cjs', relative(join(dist, 'esm'), file));
	mkdirSync(dirname(target), { recursive: true });
	cpSync(file, target);
}

mkdirSync(join(dist, 'css'), { recursive: true });
const markCss = readFileSync(join(src, 'mark/mark.css'), 'utf8');
const switcherCss = readFileSync(join(src, 'app-switcher/styles.css'), 'utf8');
writeFileSync(join(dist, 'css/mark.css'), markCss);
writeFileSync(join(dist, 'css/app-switcher.css'), switcherCss);
writeFileSync(join(dist, 'css/ever-ui.css'), `${markCss}\n${switcherCss}`);
// For apps: the rail and the settings blocks on top of what a site loads.
const appCss = APP_STYLES.map((name) => {
	const text = readFileSync(join(src, 'app-switcher', `${name}.css`), 'utf8');
	writeFileSync(join(dist, 'css', `${name}.css`), text);
	return text;
});
writeFileSync(join(dist, 'css/app.css'), [markCss, switcherCss, ...appCss].join('\n'));

const data = readSources();
const about = Object.fromEntries(data.catalog.apps.map((app) => [app.id, app.about]));
const resolved = resolveCatalog(data).map((app) => ({ ...app, about: about[app.id] }));
mkdirSync(join(dist, 'catalog'), { recursive: true });
mkdirSync(join(dist, 'tokens'), { recursive: true });
writeFileSync(join(dist, 'catalog/apps.json'), `${JSON.stringify({ $notice: BRAND_NOTICE, apps: resolved }, null, 2)}\n`);
cpSync(join(root, 'tokens/palette.json'), join(dist, 'tokens/palette.json'));
writeBrandNotice(join(dist, 'catalog'));
writeBrandNotice(join(dist, 'tokens'));

const { markSvg } = await import(pathToFileURL(join(dist, 'esm/mark/index.js')).href);
mkdirSync(join(dist, 'mark/svg'), { recursive: true });
for (const app of resolved) {
	writeFileSync(join(dist, 'mark/svg', `${app.id}.svg`), svgFile(markSvg({ app: app.id, size: 64, adaptive: true })));
	writeFileSync(join(dist, 'mark/svg', `${app.id}-dark.svg`), svgFile(markSvg({ app: app.id, size: 64, theme: 'dark' })));
}
writeBrandNotice(join(dist, 'mark/svg'));

if (process.argv.includes('--icons')) {
	run(process.execPath, ['tools/gen-icons.mjs']);
}

console.log(`built dist/ (${sources.length} modules, ${resolved.length} apps)`);
