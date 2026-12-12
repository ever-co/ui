/**
 * The keyboard model of the switcher's grid (PLAN §2.4). The grid is one tab stop; inside it the arrows move by
 * cell: Left and Right within a row, Up and Down within a column, Home and End to the ends. Nothing wraps.
 */
export type GridKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End';

const GRID_KEYS: ReadonlySet<string> = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

export function isGridKey(key: string): key is GridKey {
	return GRID_KEYS.has(key);
}

/** The cell a key leads to from `index`, in a grid of `count` cells filled left to right, then down. */
export function moveInGrid(key: GridKey, index: number, count: number, columns: number): number {
	if (count <= 0) {
		return -1;
	}
	const width = Math.max(1, columns);
	const column = index % width;
	switch (key) {
		case 'ArrowLeft':
			return column > 0 ? index - 1 : index;
		case 'ArrowRight':
			return column < width - 1 && index + 1 < count ? index + 1 : index;
		case 'ArrowUp':
			return index - width >= 0 ? index - width : index;
		case 'ArrowDown':
			return index + width < count ? index + width : index;
		case 'Home':
			return 0;
		case 'End':
			return count - 1;
	}
}

/**
 * The same model over several grids stacked under each other (Pinned, Ever apps, Your apps): Left and Right stay
 * in a row, Up and Down keep the column and step from one grid into the next, Home and End go to the very ends.
 * `sizes` is the number of cells in each grid; `index` counts through all of them. With one grid this is
 * `moveInGrid`.
 */
export function moveInSections(key: GridKey, index: number, sizes: ReadonlyArray<number>, columns: number): number {
	const filled = sizes.filter((size) => size > 0);
	const count = filled.reduce((sum, size) => sum + size, 0);
	if (count <= 0) {
		return -1;
	}
	if (key === 'Home') {
		return 0;
	}
	if (key === 'End') {
		return count - 1;
	}
	const width = Math.max(1, columns);
	let start = 0;
	let section = 0;
	while (section < filled.length - 1 && index >= start + (filled[section] ?? 0)) {
		start += filled[section] ?? 0;
		section += 1;
	}
	const size = filled[section] ?? 0;
	const offset = Math.min(Math.max(index - start, 0), size - 1);
	const column = offset % width;
	switch (key) {
		case 'ArrowLeft':
			return column > 0 ? start + offset - 1 : start + offset;
		case 'ArrowRight':
			return column < width - 1 && offset + 1 < size ? start + offset + 1 : start + offset;
		case 'ArrowDown': {
			if (offset + width < size) {
				return start + offset + width;
			}
			const next = filled[section + 1];
			if (next === undefined) {
				return start + offset;
			}
			// The first row of the grid below, in the same column; its last cell when that row is shorter.
			return start + size + Math.min(column, next - 1);
		}
		case 'ArrowUp': {
			if (offset - width >= 0) {
				return start + offset - width;
			}
			const previous = filled[section - 1];
			if (previous === undefined) {
				return start + offset;
			}
			// The last row of the grid above, in the same column; its last cell when that row is shorter.
			const lastRow = Math.floor((previous - 1) / width) * width;
			return start - previous + Math.min(lastRow + column, previous - 1);
		}
	}
}

/** True for a key that types one letter or digit (and no shortcut is being pressed). */
export function isTypeaheadKey(event: { key: string; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean }): boolean {
	return event.key.length === 1 && /[\p{L}\p{N}]/u.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey;
}

/** The next cell after `index` whose name starts with `letter`, going round once. `index` when there is none. */
export function typeaheadIndex(letter: string, index: number, names: ReadonlyArray<string>): number {
	const wanted = letter.toLocaleLowerCase();
	for (let step = 1; step <= names.length; step += 1) {
		const candidate = (index + step) % names.length;
		if (names[candidate]?.toLocaleLowerCase().startsWith(wanted)) {
			return candidate;
		}
	}
	return index;
}

/** How many columns a grid shows, read from where its cells sit: the cells on the first cell's row. */
export function countColumns(tops: ReadonlyArray<number>): number {
	const first = tops[0];
	if (first === undefined) {
		return 1;
	}
	let columns = 0;
	for (const top of tops) {
		if (Math.abs(top - first) > 1) {
			break;
		}
		columns += 1;
	}
	return Math.max(1, columns);
}
