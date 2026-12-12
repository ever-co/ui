import type { EverTile } from '../../tokens/types.js';
export declare const EVER_APP_TILE_TAG = "ever-app-tile";
/**
 * Registers `<ever-app-tile app="gauzy" size="48">`: a product's tile as lists draw it (its near-black rounded
 * square, a light hairline, the figure in white; Ever Platform's is black with its gradient figure). Does nothing
 * on a server. Not part of `defineEverElements()`: a page that shows tiles calls this itself.
 */
export declare function defineEverAppTile(): boolean;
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
