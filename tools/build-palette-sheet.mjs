// Builds docs/palette-sheet.html: one self-contained page (no external file, no script) that shows every
// product's figure where it will be seen, so the palette can be judged by eye. Run after the build.
//   node tools/build-palette-sheet.mjs [--out <file>]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { EVER_APPS } from '../dist/esm/catalog/index.js';
import { MARK_GRADIENT, MARK_PATH, MARK_VIEW_BOX, markColors, markStyle } from '../dist/esm/mark/index.js';
import { checkPalette, RULES } from './check-palette.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFlag = process.argv.indexOf('--out');
const outFile = outFlag > 0 ? resolve(process.argv[outFlag + 1]) : join(root, 'docs/palette-sheet.html');

const palette = JSON.parse(readFileSync(join(root, 'tokens/palette.json'), 'utf8'));
const result = checkPalette();
const byId = Object.fromEntries(result.figures.map((figure) => [figure.id, figure]));
const appById = Object.fromEntries(EVER_APPS.map((app) => [app.id, app]));
const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Line weights the package uses below 28 px (favicon at 16, the list's tile at 22–24). */
const WEIGHT = { 16: 1.9, 22: 0.8, 24: 0.8 };

let count = 0;
/** One figure. The path is defined once at the top of the page; each figure has its own gradient. */
function fig(app, size, { theme, spin = false, weight = WEIGHT[size] ?? 0 } = {}) {
	const figure = markColors({ app });
	count += 1;
	const id = `g${count.toString(36)}`;
	const style = Object.entries(markStyle(figure))
		.map(([name, value]) => `${name}:${value}`)
		.join(';');
	const stroke = weight ? ` stroke="url(#${id})" stroke-width="${weight}" stroke-linejoin="round"` : '';
	const under = weight ? ` stroke="#fff" stroke-width="${weight}" stroke-linejoin="round"` : '';
	const { x1, y1, x2, y2 } = MARK_GRADIENT;
	return (
		`<svg class="ever-mark" data-spin="${spin}"${theme ? ` data-theme="${theme}"` : ''} width="${size}" height="${size}" viewBox="${MARK_VIEW_BOX}" fill="none" style="${style}" aria-hidden="true">` +
		`<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse"><stop style="stop-color:var(--ever-mark-from)"/><stop offset="1" style="stop-color:var(--ever-mark-to)"/></linearGradient></defs>` +
		`<use href="#fig" fill="#fff"${under}/><use href="#fig" fill="url(#${id})"${stroke}/></svg>`
	);
}

const swatch = (from, to) => `<span class="swatch" style="background:linear-gradient(90deg,${from},${to})"></span>`;
const pairText = (from, to) => `<code>${from}</code> → <code>${to}</code>`;

function sizeRows() {
	return EVER_APPS.map((app) => {
		const figure = byId[app.id];
		const dark = figure.onDark
			? `<div class="pair">${swatch(figure.onDark.from, figure.onDark.to)}${pairText(figure.onDark.from, figure.onDark.to)}</div>`
			: '<div class="pair same">same pair</div>';
		const cells = (theme) =>
			[16, 24, 32, 64]
				.map(
					(size) => `<td class="on-${theme}"${theme === 'dark' ? ' data-theme="dark"' : ''}>${fig(app.id, size, { spin: size >= 32 })}</td>`
				)
				.join('');
		return (
			`<tr><th scope="row"><span class="name">${esc(app.name)}</span><span class="slot">${esc(figure.slot)}${app.status === 'live' ? '' : ` · ${app.status}`}</span></th>` +
			`<td class="hex"><div class="pair">${swatch(figure.from, figure.to)}${pairText(figure.from, figure.to)}</div></td>` +
			`<td class="hex">${dark}</td>${cells('light')}${cells('dark')}</tr>`
		);
	}).join('\n');
}

function headers() {
	return EVER_APPS.map(
		(app) =>
			`<figure class="bar-card"><div class="bar on-light">${fig(app.id, 32, { spin: true })}<span class="wordmark">ever</span></div>` +
			`<div class="bar on-dark" data-theme="dark">${fig(app.id, 32, { spin: true })}<span class="wordmark">ever</span></div>` +
			`<figcaption>${esc(app.name)}</figcaption></figure>`
	).join('\n');
}

function popup(theme) {
	const cells = EVER_APPS.map((app, index) => {
		const chip = app.status === 'live' ? '' : `<span class="ever-sw-chip">${app.status === 'beta' ? 'Beta' : 'Soon'}</span>`;
		const check =
			index === 0
				? '<svg class="ever-sw-check" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
				: '';
		return (
			`<li class="ever-sw-item"><span class="ever-sw-cell"><span class="ever-sw-tile">${fig(app.id, 22, { theme: 'light' })}</span>` +
			`<span class="ever-sw-text"><span class="ever-sw-name">${esc(app.shortName)}</span> <span class="ever-sw-line">${esc(app.line)}</span> ${chip}</span>${check}</span></li>`
		);
	}).join('');
	return (
		`<div class="popup-stage on-${theme}"${theme === 'dark' ? ' data-theme="dark"' : ''}><div class="ever-sw-panel"${theme === 'dark' ? ' data-theme="dark"' : ''}>` +
		`<div class="ever-sw-title">Ever Platforms &amp; Apps</div><div class="ever-sw-scroll"><div class="ever-sw-body"><ul class="ever-sw-grid">${cells}</ul></div></div>` +
		'<div class="ever-sw-footer"><span class="ever-sw-add"><svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3.25v9.5M3.25 8h9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>Create your App</span></span></div>' +
		'</div></div>'
	);
}

function tabs(theme) {
	return (
		`<div class="tabs on-${theme}"${theme === 'dark' ? ' data-theme="dark"' : ''}>` +
		EVER_APPS.map((app) => `<span class="tab">${fig(app.id, 16)}<span>${esc(app.name)}</span></span>`).join('') +
		'</div>'
	);
}

function pairCards(list, theme, floors) {
	return list
		.map((pair) => {
			const side = (id) =>
				`<div class="side"><div class="trio">${fig(id, 64)}${fig(id, 32)}<span class="ever-sw-tile">${fig(id, 22, { theme: theme === 'dark' ? undefined : 'light' })}</span></div><span class="name">${esc(appById[id].name)}</span></div>`;
			return (
				`<div class="pair-card on-${theme}"${theme === 'dark' ? ' data-theme="dark"' : ''}>${side(pair.a)}${side(pair.b)}` +
				`<p class="delta">ΔE ${pair.mid.toFixed(1)} between the mid-colours (floor ${floors.mid}) · ${pair.from.toFixed(1)} between the first stops (floor ${floors.from})</p></div>`
			);
		})
		.join('\n');
}

function assignment() {
	return EVER_APPS.map((app) => {
		const figure = byId[app.id];
		const slot = palette.slots[figure.slot];
		const family = slot ? `${slot.family} ${slot.depth}` : 'Platform';
		return (
			`<tr><td><code>${app.id}</code></td><td>${esc(app.name)}</td><td>${esc(family)}</td>` +
			`<td>${swatch(figure.from, figure.to)}${pairText(figure.from, figure.to)}</td>` +
			`<td>${figure.onDark ? `${swatch(figure.onDark.from, figure.onDark.to)}${pairText(figure.onDark.from, figure.onDark.to)}` : '—'}</td>` +
			`<td class="num">${figure.onLight.toFixed(1)}</td><td class="num">${figure.onDarkShown.toFixed(1)}</td></tr>`
		);
	}).join('\n');
}

const closestLight = result.lightPairs[0];
const closestDark = result.darkPairs[0];
const withDarkPair = result.figures.filter((figure) => figure.onDark).length;
const today = new Date().toISOString().slice(0, 10);
const markCss = readFileSync(join(root, 'src/mark/mark.css'), 'utf8');
const switcherCss = readFileSync(join(root, 'src/app-switcher/styles.css'), 'utf8');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ever figure palette</title>
<style>
${markCss}
${switcherCss}
/* The sheet's own page. */
:root { color-scheme: light; }
* { box-sizing: border-box; }
body { margin: 0; background: #f6f6f7; color: #0b0b0f; font: 15px/1.55 system-ui, 'Segoe UI', sans-serif; }
main { max-width: 1180px; margin: 0 auto; padding: 40px 24px 96px; }
h1 { margin: 0 0 6px; font-size: 30px; line-height: 1.2; letter-spacing: -0.02em; }
h2 { margin: 56px 0 6px; font-size: 20px; line-height: 1.3; letter-spacing: -0.01em; }
p { margin: 0 0 12px; max-width: 72ch; }
.lede { color: #52525b; }
code { font: 12px/1.4 ui-monospace, 'Cascadia Mono', Consolas, monospace; }
.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 1px; margin: 24px 0 0; padding: 0; border: 1px solid #e4e4e7; border-radius: 12px; background: #e4e4e7; overflow: hidden; list-style: none; }
.facts li { padding: 14px 16px; background: #fff; }
.facts b { display: block; font-size: 22px; line-height: 1.2; font-variant-numeric: tabular-nums; }
.facts span { color: #52525b; font-size: 13px; }
.still { display: inline-flex; align-items: center; gap: 8px; margin-top: 20px; font-size: 14px; cursor: pointer; }
body:has(#still:checked) .ever-mark { animation: none; }
.card { margin-top: 16px; border: 1px solid #e4e4e7; border-radius: 12px; background: #fff; overflow: hidden; }
.scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th, td { padding: 8px 12px; border-bottom: 1px solid #ececee; text-align: left; vertical-align: middle; }
tr:last-child > * { border-bottom: 0; }
thead th { position: sticky; top: 0; z-index: 1; background: #fafafa; color: #52525b; font-size: 12px; font-weight: 600; white-space: nowrap; }
tbody th { font-weight: 400; white-space: nowrap; }
.name { display: block; font-weight: 600; }
.slot { display: block; color: #6b6b74; font-size: 12px; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
.hex { white-space: nowrap; }
.pair { display: flex; align-items: center; gap: 8px; }
.pair.same { color: #6b6b74; font-size: 12px; }
.swatch { display: inline-block; flex: none; width: 44px; height: 14px; margin-right: 8px; border-radius: 4px; vertical-align: -2px; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 8%); }
.pair .swatch { margin-right: 0; }
td.on-light, td.on-dark { width: 72px; text-align: center; line-height: 0; }
.on-light { background: #fff; color: #0b0b0f; }
.on-dark { background: #000; color: #fff; }
td.on-dark { border-bottom-color: #1c1c1f; }
thead th.group-light { background: #fff; }
thead th.group-dark { background: #000; color: #a1a1ab; }
.bars { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; margin-top: 16px; }
.bar-card { margin: 0; border: 1px solid #e4e4e7; border-radius: 12px; background: #fff; overflow: hidden; }
.bar { display: flex; align-items: center; gap: 8px; height: 60px; padding: 0 16px; }
.bar.on-light { border-bottom: 1px solid #ececee; }
.wordmark { font-size: 24px; font-weight: 700; letter-spacing: -0.02em; }
.bar-card figcaption { padding: 6px 16px 8px; color: #52525b; font-size: 12px; }
.popups { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(34rem, 100%), 1fr)); gap: 16px; margin-top: 16px; }
.popup-stage { padding: 6px; border: 1px solid #e4e4e7; border-radius: 12px; }
.popup-stage.on-light { background: #fff; }
.popup-stage .ever-sw-panel { position: static; width: 100%; max-width: 34rem; margin: 0 auto; }
.popup-stage .ever-sw-cell { cursor: default; }
.tabs { display: flex; flex-wrap: wrap; gap: 4px; padding: 10px 10px 0; }
.tabs.on-light { background: #dfe1e5; }
.tabs.on-dark { background: #1f2023; }
.tab { display: inline-flex; align-items: center; gap: 8px; width: 168px; height: 34px; padding: 0 10px; border-radius: 8px 8px 0 0; font-size: 12px; white-space: nowrap; }
.tabs.on-light .tab { background: #fff; color: #1f1f23; }
.tabs.on-dark .tab { background: #35363a; color: #e8e8ea; }
.pairs { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 12px; margin-top: 16px; }
.pair-card { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; padding: 16px; border: 1px solid #e4e4e7; border-radius: 12px; }
.pair-card.on-dark { border-color: #000; }
.pair-card .trio { display: flex; align-items: center; gap: 12px; }
.pair-card .ever-sw-tile { display: flex; flex: none; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; background: #fff; box-shadow: 0 0 0 1px rgb(128 128 128 / 30%); }
.pair-card .name { margin-top: 8px; font-size: 13px; }
.pair-card .delta { grid-column: 1 / -1; margin: 8px 0 0; font-size: 12px; opacity: 0.72; }
.notes { margin: 16px 0 0; padding-left: 20px; max-width: 78ch; }
.notes li { margin-bottom: 6px; }
@media (prefers-color-scheme: dark) { :root { color-scheme: light; } }
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="fig" fill-rule="evenodd" clip-rule="evenodd" d="${MARK_PATH}"/></defs></svg>
<main>
<h1>Ever figure palette</h1>
<p class="lede">App switcher v2 · built ${today} from <code>tokens/palette.json</code> in <code>ever-co/ui</code> · for the owner's approval.</p>
<p>Every Ever product gets the Ever figure in its own colours. Ever Platform keeps today's pink to cyan. Every other product takes one slot from four families (violet, magenta, pink, rose), each family in five or six depths. No figure uses blue, and no two products share a slot. This page shows each figure where people will see it.</p>
<ul class="facts">
<li><b>${EVER_APPS.length}</b><span>products, each with its own slot</span></li>
<li><b>${result.errors.length === 0 ? 'Pass' : `${result.errors.length} errors`}</b><span>palette check (<code>pnpm check:palette</code>)</span></li>
<li><b>ΔE ${closestLight.mid.toFixed(1)}</b><span>closest two on light: ${esc(appById[closestLight.a].shortName)} and ${esc(appById[closestLight.b].shortName)} (floor ${RULES.midDeltaE})</span></li>
<li><b>ΔE ${closestDark.mid.toFixed(1)}</b><span>closest two on dark: ${esc(appById[closestDark.a].shortName)} and ${esc(appById[closestDark.b].shortName)} (floor ${RULES.darkMidDeltaE})</span></li>
<li><b>${result.freeSlots.length}</b><span>free slots for new apps: ${result.freeSlots.map(esc).join(', ') || 'none'}${
	Object.keys(result.reservedSlots).length
		? `; held: ${Object.entries(result.reservedSlots)
				.map(([slot, holder]) => `${esc(slot)} for ${esc(holder)}`)
				.join(', ')}`
		: ''
}</span></li>
</ul>
<label class="still"><input type="checkbox" id="still"> Stop the turning</label>

<h2>1. Every figure, four sizes, light and dark</h2>
<p>The 32 and 64 px figures turn once in nine seconds, as in a header. The 16 and 24 px ones stand still and carry a little extra line weight, as the favicon and the list's tiles do. ${withDarkPair} of the ${EVER_APPS.length} figures are too dark to read on a black header, so they have a second, paler pair for dark backgrounds; the list always shows the first pair on a white tile.</p>
<div class="card scroll">
<table>
<thead>
<tr><th rowspan="2">Product</th><th rowspan="2">Colours</th><th rowspan="2">On dark backgrounds</th><th colspan="4" class="group-light">On white</th><th colspan="4" class="group-dark">On black</th></tr>
<tr><th class="group-light">16</th><th class="group-light">24</th><th class="group-light">32</th><th class="group-light">64</th><th class="group-dark">16</th><th class="group-dark">24</th><th class="group-dark">32</th><th class="group-dark">64</th></tr>
</thead>
<tbody>
${sizeRows()}
</tbody>
</table>
</div>

<h2>2. In a header, next to the wordmark</h2>
<p>The figure at 32 px in front of "ever", on a light and on a dark header.</p>
<div class="bars">
${headers()}
</div>

<h2>3. In the list</h2>
<p>The list as the package draws it, two columns, every figure on a white tile in both themes. Ever Platform is shown as the current product.</p>
<div class="popups">
${popup('light')}
${popup('dark')}
</div>

<h2>4. As a favicon</h2>
<p>The 16 px picture in a browser tab. <code>favicon.svg</code> follows the browser's light or dark look, so the paler pair shows on dark tabs.</p>
<div class="card">
${tabs('light')}
${tabs('dark')}
</div>

<h2>5. The pairs that are most alike</h2>
<p>These are the closest pairs the check found. If two of them look like the same product to you, say which, and one of them moves to a free slot.</p>
<div class="pairs">
${pairCards(result.lightPairs.slice(0, 8), 'light', { mid: RULES.midDeltaE, from: RULES.fromDeltaE })}
</div>
<p style="margin-top:24px">On a black header, with the paler pairs:</p>
<div class="pairs">
${pairCards(result.darkPairs.slice(0, 6), 'dark', { mid: RULES.darkMidDeltaE, from: RULES.darkFromDeltaE })}
</div>

<h2>6. Assignment</h2>
<div class="card scroll">
<table>
<thead><tr><th>Id</th><th>Product</th><th>Slot</th><th>Colours</th><th>On dark backgrounds</th><th class="num">Contrast on white</th><th class="num">Contrast on black</th></tr></thead>
<tbody>
${assignment()}
</tbody>
</table>
</div>
<ul class="notes">
<li>The rules the check enforces: Platform stays exactly <code>${RULES.platform.from}</code> → <code>${RULES.platform.to}</code>; no gradient stop between ${RULES.blueBand[0]}° and ${RULES.blueBand[1]}° of hue (Platform's cyan is the one exception); any two figures at least ΔE ${RULES.midDeltaE} apart at their mid-colour and ${RULES.fromDeltaE} at their first stop; at least ${RULES.contrast}:1 contrast on white and on black (Platform's ${byId.platform.onLight.toFixed(1)}:1 on white is today's rendering and stays).</li>
<li>The plan's first grid of five hues in four depths failed its own distance rule on ${22} pairs and had a blue column, so the palette was packed again: four families between 297° and 364° of hue, with lightness doing most of the separating. The deep rose slots read as wine and burgundy.</li>
<li>Contrast is measured on the mid-colour of each pair.</li>
</ul>
</main>
</body>
</html>
`;

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, html);
console.log(`wrote ${outFile} (${(html.length / 1024).toFixed(0)} kB, ${count} figures)`);
