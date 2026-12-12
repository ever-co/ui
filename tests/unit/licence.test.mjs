import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const manifest = JSON.parse(read('package.json'));
const NOTICE = 'Ever brand assets — not covered by the code licence, see TRADEMARKS.md';

test('LICENSE is the Apache License 2.0 text, unedited, so that it is detected as Apache-2.0', () => {
	const text = read('LICENSE');
	assert.match(text, /^ {33}Apache License\n {27}Version 2\.0, January 2004\n {24}http:\/\/www\.apache\.org\/licenses\/\n/);
	assert.match(text, /END OF TERMS AND CONDITIONS/);
	// The appendix keeps its placeholders: filling them in is what a NOTICE is for.
	assert.match(text, /Copyright \[yyyy\] \[name of copyright owner\]/);
	assert.ok(text.endsWith('limitations under the License.\n'));
	assert.equal(text.split('\n').length, 202);
	assert.ok(!text.includes('\r'));
	assert.ok(!existsSync(new URL('LICENSE-PENDING.md', root)));
});

test('the package names both halves of the licence and ships the three files', () => {
	assert.equal(manifest.license, 'Apache-2.0 AND LicenseRef-Ever-Brand');
	for (const file of ['LICENSE', 'NOTICE', 'TRADEMARKS.md']) {
		assert.ok(manifest.files.includes(file), `${file} is not in "files"`);
		assert.ok(existsSync(new URL(file, root)), `${file} is missing`);
	}
	// A Git or tarball install takes every file that is not export-ignored: none of the three may be.
	assert.doesNotMatch(read('.gitattributes'), /^\/(LICENSE|NOTICE|TRADEMARKS\.md)\s+export-ignore/m);
});

test('NOTICE says who holds the copyright and that the brand assets are not under the code licence', () => {
	const text = read('NOTICE');
	assert.match(text, /^Ever UI\nCopyright © 2026-present, Ever Co\. LTD\.\n/);
	assert.match(text, /source code in this repository is licensed under the Apache License, Version 2\.0/);
	assert.match(text, /brand assets in this repository are NOT licensed under the Apache License/);
	assert.match(text, /TRADEMARKS\.md/);
});

test("TRADEMARKS.md carries the company's own trademark text, the brand assets by path, and their terms", () => {
	const text = read('TRADEMARKS.md');
	assert.ok(text.includes('**Ever**® is a registered trademark of [Ever Co. LTD](https://ever.co).'));
	assert.ok(text.includes("and the names of the other Ever products listed in this repository's catalog, are all trademarks of"));
	assert.ok(
		text.includes(
			'The trademarks may only be used with the written permission of Ever Co. LTD. and may not be used to promote or otherwise market competitive products or services.'
		)
	);
	for (const path of ['src/mark/index.ts', 'tokens/palette.json', 'catalog/apps.json', 'dist/icons/', 'dist/mark/svg/', 'dist/catalog/']) {
		assert.ok(text.includes(path), `${path} is not named`);
	}
	for (const term of [
		/All rights reserved/,
		/only unmodified/,
		/modify or recolour/,
		/fork must replace/,
		/written permission/,
		/section 6/
	]) {
		assert.match(text, term);
	}
	// The product names that carry a mark sign are the ones the company's own text already names: no new claims.
	const marked = [...text.matchAll(/Ever® ([A-Za-z]+)™/g)].map((match) => match[1]);
	assert.deepEqual(marked, ['Demand', 'Gauzy', 'Teams', 'Rec', 'Recu', 'Works', 'OpenSaaS']);
});

test('every folder that holds only brand assets says so, in the sources and in the built package', () => {
	for (const dir of ['catalog/', 'tokens/', 'dist/catalog/', 'dist/tokens/', 'dist/mark/svg/']) {
		assert.equal(read(`${dir}BRAND-ASSETS.txt`), `${NOTICE}\n`, dir);
	}
	if (existsSync(new URL('dist/icons', root))) {
		assert.equal(read('dist/icons/BRAND-ASSETS.txt'), `${NOTICE}\n`);
	}
	assert.equal(JSON.parse(read('catalog/apps.json')).$notice, NOTICE);
	assert.equal(JSON.parse(read('tokens/palette.json')).$notice, NOTICE);
	assert.equal(JSON.parse(read('dist/catalog/apps.json')).$notice, NOTICE);
	assert.equal(JSON.parse(read('dist/tokens/palette.json')).$notice, NOTICE);
	for (const file of ['src/catalog/apps.generated.ts', 'src/catalog/about.generated.ts', 'src/tokens/palette.generated.ts']) {
		assert.ok(read(file).split('\n', 2)[1] === `// ${NOTICE}`, file);
	}
});

test('what a site copies into its own pages names no licence: the notice says "the code licence"', async () => {
	// The files are served by product sites whose repositories carry other licences.
	assert.doesNotMatch(NOTICE, /\b(apache|mit|gpl|bsd)\b|\d/i);
	const walk = (dir) =>
		readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
			entry.isDirectory() ? walk(new URL(`${entry.name}/`, dir)) : [new URL(entry.name, dir)]
		);
	// The whole built package: the icons (when they are built), the still figures, the data files, the modules.
	const files = walk(new URL('dist/', root));
	assert.ok(files.length > 150, `${files.length} files`);
	for (const file of files) {
		assert.doesNotMatch(readFileSync(file).toString('latin1'), /apache/i, file.pathname);
	}
	for (const dir of ['dist/mark/svg/', 'dist/icons/']) {
		if (existsSync(new URL(dir, root))) {
			assert.ok(
				walk(new URL(dir, root)).some((file) => file.pathname.endsWith('.svg')),
				dir
			);
		}
	}
	// And what the SVG builders hand back, for a site that writes its own files.
	const { markHtml, markSvg, tileSvg } = await import(new URL('dist/esm/mark/index.js', root).href);
	const { EVER_APPS } = await import(new URL('dist/esm/catalog/index.js', root).href);
	for (const app of EVER_APPS) {
		const drawn = [
			markSvg({ app: app.id }),
			markSvg({ app: app.id, adaptive: true, title: app.name }),
			markSvg({ app: app.id, theme: 'dark' }),
			markHtml({ app: app.id }),
			tileSvg({ tile: app.tile, size: 48, title: app.name })
		];
		for (const text of drawn) {
			assert.doesNotMatch(text, /apache|licen[cs]e/i, app.id);
		}
	}
});

test('every generated SVG starts with the notice, and is still one well-formed figure', () => {
	const dir = new URL('dist/mark/svg/', root);
	const files = readdirSync(dir).filter((name) => name.endsWith('.svg'));
	assert.ok(files.length >= 2);
	for (const name of files) {
		const svg = readFileSync(new URL(name, dir), 'utf8');
		const [first, second] = svg.split('\n');
		assert.equal(first, `<!-- ${NOTICE} -->`, name);
		assert.match(second ?? '', /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, name);
		assert.ok(svg.trimEnd().endsWith('</svg>'), name);
		// "--" may not appear inside an XML comment.
		assert.ok(!first.slice(4, -3).includes('--'), name);
	}
});
