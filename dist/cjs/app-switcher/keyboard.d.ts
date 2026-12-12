/**
 * The keyboard model of the switcher's grid (PLAN §2.4). The grid is one tab stop; inside it the arrows move by
 * cell: Left and Right within a row, Up and Down within a column, Home and End to the ends. Nothing wraps.
 */
export type GridKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End';
export declare function isGridKey(key: string): key is GridKey;
/** The cell a key leads to from `index`, in a grid of `count` cells filled left to right, then down. */
export declare function moveInGrid(key: GridKey, index: number, count: number, columns: number): number;
/** True for a key that types one letter or digit (and no shortcut is being pressed). */
export declare function isTypeaheadKey(event: {
    key: string;
    ctrlKey?: boolean;
    metaKey?: boolean;
    altKey?: boolean;
}): boolean;
/** The next cell after `index` whose name starts with `letter`, going round once. `index` when there is none. */
export declare function typeaheadIndex(letter: string, index: number, names: ReadonlyArray<string>): number;
/** How many columns a grid shows, read from where its cells sit: the cells on the first cell's row. */
export declare function countColumns(tops: ReadonlyArray<number>): number;
