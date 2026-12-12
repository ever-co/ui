// Builds the playground: one page per mode for Playwright and for looking at the switcher by hand.
//   index.html?page=site|app|marks&current=<id>&env=prod|stage|dev&theme=light|dark&intro=0&standalone=1
//   ssr.html      the same site page rendered on the server first, then hydrated (React 19)
//   ssr-shell.html  an app's shell with the rail and the Apps settings page, rendered on the server first
//   react18.html  the site page on React 18
//   element.html  the hosts without React (Angular style, SolidJS style)
// Serve it with `node tools/serve.mjs` (http://localhost:4319).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'playground/dist');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const shared = {
	entryPoints: [join(root, 'playground/src/main.tsx')],
	bundle: true,
	format: 'esm',
	platform: 'browser',
	target: 'es2020',
	jsx: 'automatic',
	minify: true,
	define: { 'process.env.NODE_ENV': '"development"' },
	logLevel: 'warning'
};
await build({ ...shared, outfile: join(out, 'playground.js') });
// The hosts without React. The build fails if React finds its way into this file.
const elementBuild = await build({
	...shared,
	entryPoints: [join(root, 'playground/src/element-host.ts')],
	outfile: join(out, 'element-host.js'),
	metafile: true
});
const strays = Object.keys(elementBuild.metafile.inputs).filter(
	(file) => /node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(file) || /\.tsx$/.test(file)
);
if (strays.length > 0) {
	throw new Error(`The element host must not pull in React: ${strays.join(', ')}`);
}
await build({
	...shared,
	outfile: join(out, 'playground.react18.js'),
	alias: { react: 'react18', 'react-dom': 'react-dom18' }
});

// The server render of the site page, for the hydration check: built for Node, run once, written into ssr.html.
await build({
	entryPoints: [join(root, 'playground/src/pages.tsx')],
	bundle: true,
	format: 'esm',
	platform: 'node',
	target: 'node20',
	jsx: 'automatic',
	packages: 'external',
	outfile: join(out, 'pages.server.mjs'),
	logLevel: 'warning'
});
const { Page, readOptions } = await import(pathToFileURL(join(out, 'pages.server.mjs')).href);
const { renderToString } = await import('react-dom/server');
const { createElement } = await import('react');
const serverHtml = renderToString(createElement(Page, { options: readOptions('') }));
// The shell is hydrated with the query it was rendered with, whatever the address says.
const SHELL_QUERY = 'page=shell&current=gauzy&own=2&view=settings';
const shellHtml = renderToString(createElement(Page, { options: readOptions(`?${SHELL_QUERY}`) }));
rmSync(join(out, 'pages.server.mjs'));

const css = ['mark/mark.css', 'app-switcher/styles.css', 'app-switcher/rail.css', 'app-switcher/settings.css']
	.map((file) => readFileSync(join(root, 'src', file), 'utf8'))
	.join('\n');
writeFileSync(join(out, 'ever-ui.css'), css);
cpSync(join(root, 'playground/playground.css'), join(out, 'playground.css'));

const page = (script, body) => `<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>Ever app switcher playground</title>
		<link rel="stylesheet" href="ever-ui.css" />
		<link rel="stylesheet" href="playground.css" />
	</head>
	<body>
		${body}
		<script type="module" src="${script}"></script>
	</body>
</html>
`;
writeFileSync(join(out, 'index.html'), page('playground.js', '<div id="root"></div>'));
writeFileSync(join(out, 'react18.html'), page('playground.react18.js', '<div id="root"></div>'));
writeFileSync(join(out, 'element.html'), page('element-host.js', '<div id="root"></div>'));
writeFileSync(join(out, 'ssr.html'), page('playground.js', `<div id="root" data-ssr>${serverHtml}</div>`));
writeFileSync(
	join(out, 'ssr-shell.html'),
	page('playground.js', `<div id="root" data-ssr data-query="${SHELL_QUERY.replace(/&/g, '&amp;')}">${shellHtml}</div>`)
);
console.log('built playground/dist');
