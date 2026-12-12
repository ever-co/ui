// Renders every product's site icons into dist/icons/<id>/ (run after the build: it reads dist/esm).
//   favicon.svg            the figure; follows the browser's light or dark chrome when it has a dark pair
//   favicon.ico            16, 32 and 48 px, lines thickened so the figure survives at 16 px
//   apple-touch-icon.png   180 px, on a white tile (iOS paints transparent corners black)
//   icon-192.png, icon-512.png            transparent, for a web app manifest ("any")
//   icon-maskable-512.png  on a white tile with the figure inside the safe zone ("maskable")
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { Resvg } from '@resvg/resvg-js';
import { EVER_APPS } from '../dist/esm/catalog/index.js';
import { markSvg } from '../dist/esm/mark/index.js';
import { svgFile, writeBrandNotice } from './brand-notice.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist/icons');

/** Extra line weight by pixel size: the figure is line art, and below 48 px its lines fall under one pixel. */
const WEIGHT = { 16: 1.9, 32: 1.1, 48: 0.6 };

const png = (svg, size) => new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();

/** The figure centred on a white square, taking `share` of its side. */
function onTile(app, size, share) {
	const inner = Math.round(size * share);
	const offset = (size - inner) / 2;
	const figure = markSvg({ app, size: inner, weight: size <= 180 ? 0.4 : 0 }).replace('<svg ', `<svg x="${offset}" y="${offset}" `);
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="#fff"/>${figure}</svg>`;
}

/** An .ico file whose pictures are PNGs (every current browser and Windows read these). */
function ico(pictures) {
	const header = Buffer.alloc(6);
	header.writeUInt16LE(1, 2);
	header.writeUInt16LE(pictures.length, 4);
	let offset = 6 + 16 * pictures.length;
	const entries = pictures.map(({ size, data }) => {
		const entry = Buffer.alloc(16);
		entry.writeUInt8(size === 256 ? 0 : size, 0);
		entry.writeUInt8(size === 256 ? 0 : size, 1);
		entry.writeUInt16LE(1, 4);
		entry.writeUInt16LE(32, 6);
		entry.writeUInt32LE(data.length, 8);
		entry.writeUInt32LE(offset, 12);
		offset += data.length;
		return entry;
	});
	return Buffer.concat([header, ...entries, ...pictures.map((picture) => picture.data)]);
}

rmSync(out, { recursive: true, force: true });
let bytes = 0;
for (const app of EVER_APPS) {
	const dir = join(out, app.id);
	mkdirSync(dir, { recursive: true });
	const files = {
		'favicon.svg': Buffer.from(svgFile(markSvg({ app: app.id, size: 32, adaptive: true, weight: WEIGHT[32], title: app.name }))),
		'favicon.ico': ico([16, 32, 48].map((size) => ({ size, data: png(markSvg({ app: app.id, size, weight: WEIGHT[size] }), size) }))),
		'apple-touch-icon.png': png(onTile(app.id, 180, 0.72), 180),
		'icon-192.png': png(markSvg({ app: app.id, size: 192 }), 192),
		'icon-512.png': png(markSvg({ app: app.id, size: 512 }), 512),
		'icon-maskable-512.png': png(onTile(app.id, 512, 0.56), 512)
	};
	for (const [name, data] of Object.entries(files)) {
		writeFileSync(join(dir, name), data);
		bytes += data.length;
	}
}
writeBrandNotice(out);
console.log(`wrote dist/icons (${EVER_APPS.length} products, ${(bytes / 1024).toFixed(0)} kB)`);
