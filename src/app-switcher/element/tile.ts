import { tileSvg } from '../../mark/index.js';
import { tileOfApp } from '../../tokens/index.js';
import type { EverTile } from '../../tokens/types.js';
import { attribute, type Block, defineOnce, number, property, type Read, type Setting } from './base.js';

export const EVER_APP_TILE_TAG = 'ever-app-tile';

const TILE: ReadonlyArray<Setting> = [
	attribute('app'),
	property('tile'),
	attribute('size', number),
	attribute('weight', number),
	attribute('label')
];

function mountTileElement(host: HTMLElement, read: Read): Block {
	let drawn = '';
	const draw = () => {
		const { app, tile, size, weight, label } = read();
		// A gradient id differs on every call: compare what was asked for instead of the markup.
		const asked = JSON.stringify(read());
		if (asked === drawn) {
			return;
		}
		drawn = asked;
		host.innerHTML = tileSvg({
			tile: tile && typeof tile === 'object' ? (tile as EverTile) : tileOfApp(typeof app === 'string' ? app : undefined),
			...(typeof size === 'number' ? { size } : {}),
			...(typeof weight === 'number' ? { weight } : {}),
			...(label ? { title: String(label) } : {})
		});
	};
	draw();
	return {
		update: draw,
		destroy() {
			host.innerHTML = '';
			drawn = '';
		}
	};
}

/**
 * Registers `<ever-app-tile app="gauzy" size="48">`: a product's tile as lists draw it (its near-black rounded
 * square, a light hairline, the figure in white; Ever Platform's is black with its gradient figure). Does nothing
 * on a server. Not part of `defineEverElements()`: a page that shows tiles calls this itself.
 */
export function defineEverAppTile(): boolean {
	return defineOnce(EVER_APP_TILE_TAG, TILE, mountTileElement);
}

/** `<ever-app-tile>` as TypeScript sees it. */
export interface EverAppTileElement extends HTMLElement {
	/** A catalog id: that product's tile. An id the palette does not know gets the neutral tile. */
	app?: string;
	/** The tile's colours, for an entry that is not in the catalog. Wins over `app`. */
	tile?: EverTile | null;
	/** Width and height in pixels. Default 32. */
	size?: number;
	weight?: number;
	/** An accessible name. Without one the tile is hidden from assistive technology. */
	label?: string;
}
