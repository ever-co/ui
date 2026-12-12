import type { SwitcherEntry } from '../links.js';
/** Text made safe for an HTML string, in content and inside a quoted attribute. */
export declare function esc(value: unknown): string;
/** ` name="value"` for every attribute that has a value; `true` writes the bare name, `false` and null nothing. */
export declare function attrs(map: Readonly<Record<string, string | number | boolean | null | undefined>>): string;
/** The signs the list and the rail use. */
export declare const ICON: {
    plus: string;
    check: string;
    gear: string;
    more: string;
    next: string;
};
/** The signs only the settings blocks use: kept apart, so a page that shows the list alone does not carry them. */
export declare const SETTINGS_ICON: {
    up: string;
    down: string;
    grip: string;
    pin: string;
    close: string;
};
/** The first letter of a name, for the tile of an app that has neither figure nor picture. */
export declare function firstLetter(name: string): string;
/** What an entry's tile holds, and which kind it is: a product's tile, a person's own picture, or a letter. */
export interface TileContent {
    html: string;
    /** `null`: a product's tile, a picture that fills its box. Else the box draws the tile around the content. */
    kind: 'picture' | 'letter' | null;
}
/**
 * An entry's tile. An Ever product: its near-black tile with the figure in white, the same in both themes (an
 * entry without a tile of its own gets the neutral one). A person's own app: its picture, or its first letter.
 */
export declare function tileContent(entry: SwitcherEntry, size: number, weight: number, pictureSize: number, id: string): TileContent;
/** The tile in a box of its own: `<span class="…">`. */
export declare function tileHtml(className: string, entry: SwitcherEntry, size: number, weight: number, pictureSize: number, id: string): string;
/** A prefix for the ids one mounted block gives its parts, unlike any other block's on the page. */
export declare function nextBlockId(kind: string): string;
