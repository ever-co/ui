// Builds docs/palette-sheet.html: one self-contained page (no external file, no script) that shows every
// product's figure and tile where they will be seen, so the palette can be judged by eye. Run after the build.
//   node tools/build-palette-sheet.mjs [--out <file>] [--meta <name>=<content>]
// --meta adds one <meta> line to the page's head, for a copy that is kept where pages are indexed by one.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { EVER_APP_GROUPS, EVER_APPS } from '../dist/esm/catalog/index.js';
import { MARK_GRADIENT, MARK_PATH, MARK_VIEW_BOX, markColors, markStyle, tileBox } from '../dist/esm/mark/index.js';
import { checkPalette, RULES, TILE_RULES } from './check-palette.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFlag = process.argv.indexOf('--out');
const outFile = outFlag > 0 ? resolve(process.argv[outFlag + 1]) : join(root, 'docs/palette-sheet.html');
const metaFlag = process.argv.indexOf('--meta');
const metaText = metaFlag > 0 ? process.argv[metaFlag + 1] : '';

const palette = JSON.parse(readFileSync(join(root, 'tokens/palette.json'), 'utf8'));
const result = checkPalette();
const byId = Object.fromEntries(result.figures.map((figure) => [figure.id, figure]));
const appById = Object.fromEntries(EVER_APPS.map((app) => [app.id, app]));
const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const metaLine = metaText.includes('=')
	? `<meta name="${esc(metaText.slice(0, metaText.indexOf('=')))}" content="${esc(metaText.slice(metaText.indexOf('=') + 1))}">\n`
	: '';
const tileById = Object.fromEntries(result.tiles.map((tile) => [tile.id, tile]));

/** Line weights the package uses below 28 px (the favicon at 16, small figures at 22–24). */
const WEIGHT = { 16: 1.9, 22: 0.8, 24: 0.8 };
/** The figure on a tile carries a little extra weight under 40 px, as in the list. */
const TILE_WEIGHT = 0.8;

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

/**
 * One product's tile, as `tileSvg` draws it: the near-black rounded square, the light hairline and the figure in
 * white (Ever Platform: its gradient on black). The figure's path is the one defined at the top of the page.
 */
function tile(app, size) {
	const { bg, border, figure } = appById[app].tile;
	const box = tileBox(size);
	let paint = '#fff';
	let defs = '';
	if (figure === 'gradient') {
		count += 1;
		const id = `g${count.toString(36)}`;
		const { x1, y1, x2, y2 } = MARK_GRADIENT;
		defs = `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse"><stop stop-color="${RULES.platform.from}"/><stop offset="1" stop-color="${RULES.platform.to}"/></linearGradient></defs>`;
		paint = `url(#${id})`;
	}
	const stroke = size < 40 ? ` stroke="${paint}" stroke-width="${TILE_WEIGHT}" stroke-linejoin="round"` : '';
	return (
		`<svg class="tile" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" aria-hidden="true">` +
		`<rect x="0.5" y="0.5" width="${size - 1}" height="${size - 1}" rx="${box.corner - 0.5}" fill="${bg}" stroke="${border}"/>` +
		`<svg x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" viewBox="${MARK_VIEW_BOX}" overflow="visible">${defs}<use href="#fig" fill="${paint}"${stroke}/></svg></svg>`
	);
}

const swatch = (from, to) => `<span class="swatch" style="background:linear-gradient(90deg,${from},${to})"></span>`;
const chipOf = (bg) => `<span class="swatch flat" style="background:${bg}"></span>`;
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
	const cell = (app, index) => {
		const chip = app.status === 'live' ? '' : '<span class="ever-sw-chip">Soon</span>';
		const check =
			index === 1
				? '<svg class="ever-sw-check" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
				: '';
		return (
			`<li class="ever-sw-item"><span class="ever-sw-cell"><span class="ever-sw-tile">${tile(app.id, 32)}</span>` +
			`<span class="ever-sw-text"><span class="ever-sw-name">${esc(app.shortName)}</span> <span class="ever-sw-line">${esc(app.line)}</span> ${chip}</span>${check}</span></li>`
		);
	};
	let index = 0;
	const grids = EVER_APP_GROUPS.map((group) => {
		const cells = group.apps.map((id) => {
			index += 1;
			return cell(appById[id], index - 1);
		});
		return `<div class="ever-sw-section" data-section="${group.id}"><ul class="ever-sw-grid">${cells.join('')}</ul></div>`;
	}).join('');
	return (
		`<div class="popup-stage on-${theme}"${theme === 'dark' ? ' data-theme="dark"' : ''}><div class="ever-sw-panel"${theme === 'dark' ? ' data-theme="dark"' : ''}>` +
		`<div class="ever-sw-title">Ever Platforms &amp; Apps</div><div class="ever-sw-scroll"><div class="ever-sw-body">${grids}</div></div>` +
		'<div class="ever-sw-footer"><span class="ever-sw-add"><svg class="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3.25v9.5M3.25 8h9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Add your own apps in Ever Platform</span></span>' +
		'<span class="ever-sw-browse"><span>Browse All Apps</span><svg class="ever-sw-icon" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m4.5 2.5 3.5 3.5-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>' +
		'</div></div>'
	);
}

/** Every tile at three sizes on the three surfaces it is seen on: black, the dark list, the light list. */
function tileRows() {
	return EVER_APPS.map((app) => {
		const row = tileById[app.id];
		const cells = (surface) => [24, 32, 48].map((size) => `<td class="on-${surface}">${tile(app.id, size)}</td>`).join('');
		return (
			`<tr><th scope="row"><span class="name">${esc(app.name)}</span><span class="slot">${esc(row.tile)}</span></th>` +
			`<td class="hex"><div class="pair">${chipOf(row.bg)}<code>${row.bg}</code></div></td>` +
			`${cells('black')}${cells('panel-dark')}${cells('panel-light')}` +
			`<td class="num">${row.nearest ? `${esc(appById[row.nearest].shortName)} · ${row.nearestDeltaE.toFixed(1)}` : '—'}</td></tr>`
		);
	}).join('\n');
}

/** The tiles that are most alike, side by side on the dark list, where they are hardest to tell apart. */
function tilePairCards(list) {
	return list
		.map((pair) => {
			const side = (id) =>
				`<div class="side"><div class="trio">${tile(id, 48)}${tile(id, 32)}${tile(id, 24)}</div><span class="name">${esc(appById[id].name)} <code>${tileById[id].bg}</code></span></div>`;
			const both = (surface) => `<div class="tile-pair on-${surface}">${side(pair.a)}${side(pair.b)}</div>`;
			return `<div class="tile-card">${both('panel-dark')}${both('panel-light')}<p class="delta">ΔE ${pair.deltaE.toFixed(2)} between the two backgrounds (floor ${TILE_RULES.deltaE})</p></div>`;
		})
		.join('\n');
}

/** Ever Gauzy's blue beside the figures it must not be taken for: Platform's cyan end and the violets. */
function blueCards() {
	const others = ['platform', 'teams', 'traduora', 'ops', 'async'].filter((id) => appById[id]);
	const bar = (id, theme) =>
		`<div class="bar on-${theme}"${theme === 'dark' ? ' data-theme="dark"' : ''}>${fig(id, 32, { spin: true })}<span class="wordmark">ever</span><span class="sizes">${fig(id, 64)}${fig(id, 24)}${fig(id, 16)}</span></div>`;
	return ['gauzy', ...others]
		.map((id) => {
			const figure = byId[id];
			const dark = figure.onDark ? ` · on dark ${figure.onDark.from} → ${figure.onDark.to}` : '';
			return `<figure class="bar-card${id === 'gauzy' ? ' is-new' : ''}">${bar(id, 'light')}${bar(id, 'dark')}<figcaption><b>${esc(appById[id].name)}</b> ${figure.from} → ${figure.to}${dark}</figcaption></figure>`;
		})
		.join('\n');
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
				`<div class="side"><div class="trio">${fig(id, 64)}${fig(id, 32)}${fig(id, 16)}</div><span class="name">${esc(appById[id].name)}</span></div>`;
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
		const row = tileById[app.id];
		return (
			`<tr><td><code>${app.id}</code></td><td>${esc(app.name)}</td><td>${esc(family)}</td>` +
			`<td>${swatch(figure.from, figure.to)}${pairText(figure.from, figure.to)}</td>` +
			`<td>${figure.onDark ? `${swatch(figure.onDark.from, figure.onDark.to)}${pairText(figure.onDark.from, figure.onDark.to)}` : '—'}</td>` +
			`<td class="num">${figure.onLight.toFixed(1)}</td><td class="num">${figure.onDarkShown.toFixed(1)}</td>` +
			`<td>${chipOf(row.bg)}${esc(row.tile)} <code>${row.bg}</code></td></tr>`
		);
	}).join('\n');
}

const closestTiles = result.tilePairs[0];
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
${metaLine}<style>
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
.swatch.flat { width: 28px; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 18%), 0 0 0 1px rgb(0 0 0 / 12%); }
.tile { display: block; flex: none; }
td .tile { margin: 0 auto; }
td.on-black, td.on-panel-dark, td.on-panel-light { width: 64px; text-align: center; line-height: 0; }
.on-black { background: #000; color: #fff; }
.on-panel-dark { background: #0d0d11; color: #fff; }
.on-panel-light { background: #fff; color: #0b0b0f; }
td.on-black, td.on-panel-dark { border-bottom-color: #1c1c1f; }
thead th.group-black { background: #000; color: #a1a1ab; }
thead th.group-panel-dark { background: #0d0d11; color: #a1a1ab; }
.tile-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 12px; margin-top: 16px; }
.tile-card { border: 1px solid #e4e4e7; border-radius: 12px; background: #fff; overflow: hidden; }
.tile-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 14px 16px; }
.tile-pair .trio { display: flex; align-items: center; gap: 10px; }
.tile-pair .name { margin-top: 8px; font-size: 12px; font-weight: 400; }
.tile-card .delta { margin: 0; padding: 8px 16px 10px; border-top: 1px solid #ececee; color: #52525b; font-size: 12px; }
.bar .sizes { display: flex; align-items: center; gap: 12px; margin-left: auto; }
.blue .bar { height: 84px; }
.bars.blue { grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); }
.bar-card.is-new { border-color: #005dca; box-shadow: 0 0 0 1px #005dca; }
.changes td:first-child { white-space: nowrap; }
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
.popup-stage .ever-sw-cell, .popup-stage .ever-sw-browse { cursor: default; }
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
<h1>Ever figure and tile palette</h1>
<p class="lede">App switcher v2 · built ${today} from <code>tokens/palette.json</code> in <code>ever-co/ui</code> · for the owner's approval.</p>
<p>Every Ever product gets the Ever figure in its own colours, and its own near-black tile in the list. Ever Platform keeps today's pink to cyan. Every other product takes one slot from four families (violet, magenta, pink, rose), each family in five or six depths, and no two products share a slot. One figure is blue: Ever Gauzy's, by the owner's choice; no other figure uses blue. This page shows each figure and each tile where people will see it.</p>
<ul class="facts">
<li><b>${EVER_APPS.length}</b><span>products, each with its own slot</span></li>
<li><b>${result.errors.length === 0 ? 'Pass' : `${result.errors.length} errors`}</b><span>palette check (<code>pnpm check:palette</code>)</span></li>
<li><b>ΔE ${closestLight.mid.toFixed(1)}</b><span>closest two on light: ${esc(appById[closestLight.a].shortName)} and ${esc(appById[closestLight.b].shortName)} (floor ${RULES.midDeltaE})</span></li>
<li><b>ΔE ${closestDark.mid.toFixed(1)}</b><span>closest two on dark: ${esc(appById[closestDark.a].shortName)} and ${esc(appById[closestDark.b].shortName)} (floor ${RULES.darkMidDeltaE})</span></li>
<li><b>ΔE ${closestTiles.deltaE.toFixed(1)}</b><span>closest two tiles: ${esc(appById[closestTiles.a].shortName)} and ${esc(appById[closestTiles.b].shortName)} (floor ${TILE_RULES.deltaE})</span></li>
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
<p>The list as the package draws it: two columns, the figure in white on the product's own near-black tile, the same tile in both themes. Ever Platform's tile is black with its gradient figure, and Platform is shown as the current product. The products under the line are the second group.</p>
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

<h2>5. Every tile, three sizes, on black and on both lists</h2>
<p>Each product's tile at 24, 32 and 48 px: on pure black, on the dark list (<code>#0D0D11</code>) and on the light list (white). The list draws it at 32 px, the rail at 40. All tiles are near-black tints from green through blue to plum; none is red, rose, maroon or brown, none is light, and only Ever Platform's is black. The last column names the tile that is nearest to it and how far apart the two are.</p>
<div class="card scroll">
<table>
<thead>
<tr><th rowspan="2">Product</th><th rowspan="2">Tile</th><th colspan="3" class="group-black">On black</th><th colspan="3" class="group-panel-dark">On the dark list</th><th colspan="3" class="group-light">On the light list</th><th rowspan="2" class="num">Nearest tile · ΔE</th></tr>
<tr><th class="group-black">24</th><th class="group-black">32</th><th class="group-black">48</th><th class="group-panel-dark">24</th><th class="group-panel-dark">32</th><th class="group-panel-dark">48</th><th class="group-light">24</th><th class="group-light">32</th><th class="group-light">48</th></tr>
</thead>
<tbody>
${tileRows()}
</tbody>
</table>
</div>

<h2>6. The tiles that are most alike</h2>
<p>The eight closest pairs of tile backgrounds, on the dark and on the light list. Near-black colours leave little room: these pairs are told apart by hue more than by lightness, and in the list the name stands beside every tile. If two look like the same tile to you, say which.</p>
<div class="tile-cards">
${tilePairCards(result.tilePairs.slice(0, 8))}
</div>
<p style="margin-top:24px">Moved since the first tiles, to open the three pairs that were closest (5.7, 5.8 and 5.9):</p>
<div class="card scroll">
<table class="changes">
<thead><tr><th>Product</th><th>Before</th><th>Now</th><th>What it did</th></tr></thead>
<tbody>
<tr><td>One</td><td>${chipOf('#110F17')}ink <code>#110F17</code></td><td>${chipOf(tileById.one.bg)}${esc(tileById.one.tile)} <code>${tileById.one.bg}</code></td><td>Demand / One went from 5.7 and Platform / One from 5.8 to ${tileById.one.nearestDeltaE.toFixed(1)} from its nearest tile (${esc(appById[tileById.one.nearest].shortName)}). One no longer reads as a second black tile beside Platform.</td></tr>
<tr><td>Open</td><td>${chipOf('#040A20')}midnight <code>#040A20</code></td><td>${chipOf(tileById.open.bg)}${esc(tileById.open.tile)} <code>${tileById.open.bg}</code></td><td>SI / Open went from 5.9 to ${tileById.open.nearestDeltaE.toFixed(1)} from its nearest tile (${esc(appById[tileById.open.nearest].shortName)}).</td></tr>
</tbody>
</table>
</div>

<h2>7. Ever Gauzy's blue figure</h2>
<p>Ever Gauzy left the rose family: its figure is a deep blue on light headers (<code>${byId.gauzy.from}</code> → <code>${byId.gauzy.to}</code>, ${byId.gauzy.onLight.toFixed(1)}:1 on white) and a brighter blue on dark ones (<code>${byId.gauzy.onDark.from}</code> → <code>${byId.gauzy.onDark.to}</code>, ${byId.gauzy.onDarkShown.toFixed(1)}:1 on black), and its tile stays the navy <code>${tileById.gauzy.bg}</code>. Below it stands beside the figures it must not be taken for: Ever Platform, whose gradient ends in cyan, and the violets.</p>
<div class="bars blue">
${blueCards()}
</div>

<h2>8. The figures that are most alike</h2>
<p>These are the closest pairs the check found. If two of them look like the same product to you, say which, and one of them moves to a free slot.</p>
<div class="pairs">
${pairCards(result.lightPairs.slice(0, 8), 'light', { mid: RULES.midDeltaE, from: RULES.fromDeltaE })}
</div>
<p style="margin-top:24px">On a black header, with the paler pairs:</p>
<div class="pairs">
${pairCards(result.darkPairs.slice(0, 6), 'dark', { mid: RULES.darkMidDeltaE, from: RULES.darkFromDeltaE })}
</div>

<h2>9. Assignment</h2>
<div class="card scroll">
<table>
<thead><tr><th>Id</th><th>Product</th><th>Slot</th><th>Colours</th><th>On dark backgrounds</th><th class="num">Contrast on white</th><th class="num">Contrast on black</th><th>Tile</th></tr></thead>
<tbody>
${assignment()}
</tbody>
</table>
</div>
<ul class="notes">
<li>The rules the check enforces: Platform stays exactly <code>${RULES.platform.from}</code> → <code>${RULES.platform.to}</code>; no gradient stop between ${RULES.blueBand[0]}° and ${RULES.blueBand[1]}° of hue, with two exceptions: Platform's cyan, and Ever Gauzy's one blue, which must stay between ${RULES.blueFigure.hue[0]}° and ${RULES.blueFigure.hue[1]}°; any two figures at least ΔE ${RULES.midDeltaE} apart at their mid-colour and ${RULES.fromDeltaE} at their first stop; at least ${RULES.contrast}:1 contrast on white and on black (Platform's ${byId.platform.onLight.toFixed(1)}:1 on white is today's rendering and stays).</li>
<li>The plan's first grid of five hues in four depths failed its own distance rule on ${22} pairs and had a blue column, so the palette was packed again: four families between 297° and 364° of hue, with lightness doing most of the separating. The deep rose slots read as wine and burgundy.</li>
<li>Contrast is measured on the mid-colour of each pair.</li>
<li>The tile rules the check enforces: every tile but Platform's is a dark tint and not black (lightness ${TILE_RULES.lightness[0]} to ${TILE_RULES.lightness[1]} in OKLCH, chroma at most ${TILE_RULES.maxChroma}); no hue between ${TILE_RULES.redBand[0]}° and ${TILE_RULES.redBand[1]}° (red, rose, maroon, brown-red); any two tiles at least ΔE ${TILE_RULES.deltaE} apart; a white figure has at least ${TILE_RULES.figureContrast}:1 on its tile; the hairline is white at ${TILE_RULES.borderAlpha[0]} to ${TILE_RULES.borderAlpha[1]} alpha.</li>
</ul>
</main>
</body>
</html>
`;

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, html);
console.log(`wrote ${outFile} (${(html.length / 1024).toFixed(0)} kB, ${count} figures)`);
