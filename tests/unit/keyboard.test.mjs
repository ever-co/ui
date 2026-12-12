import assert from 'node:assert/strict';
import { test } from 'node:test';

import { countColumns, isGridKey, isTypeaheadKey, moveInGrid, placePanel, typeaheadIndex } from '../../dist/esm/app-switcher/index.js';

test('two columns: Left and Right stay in the row, Up and Down in the column, nothing wraps', () => {
	const count = 7; // rows: 0 1 / 2 3 / 4 5 / 6
	assert.equal(moveInGrid('ArrowRight', 0, count, 2), 1);
	assert.equal(moveInGrid('ArrowRight', 1, count, 2), 1, 'end of the row');
	assert.equal(moveInGrid('ArrowLeft', 1, count, 2), 0);
	assert.equal(moveInGrid('ArrowLeft', 2, count, 2), 2, 'start of the row');
	assert.equal(moveInGrid('ArrowDown', 0, count, 2), 2);
	assert.equal(moveInGrid('ArrowDown', 4, count, 2), 6);
	assert.equal(moveInGrid('ArrowDown', 5, count, 2), 5, 'no cell below in that column');
	assert.equal(moveInGrid('ArrowDown', 6, count, 2), 6);
	assert.equal(moveInGrid('ArrowUp', 6, count, 2), 4);
	assert.equal(moveInGrid('ArrowUp', 1, count, 2), 1, 'top row');
	assert.equal(moveInGrid('ArrowRight', 6, count, 2), 6, 'the last row has one cell');
	assert.equal(moveInGrid('Home', 5, count, 2), 0);
	assert.equal(moveInGrid('End', 0, count, 2), 6);
});

test('one column (phones): Up and Down walk the list, Left and Right do nothing', () => {
	assert.equal(moveInGrid('ArrowDown', 0, 5, 1), 1);
	assert.equal(moveInGrid('ArrowUp', 1, 5, 1), 0);
	assert.equal(moveInGrid('ArrowDown', 4, 5, 1), 4);
	assert.equal(moveInGrid('ArrowRight', 2, 5, 1), 2);
	assert.equal(moveInGrid('ArrowLeft', 2, 5, 1), 2);
	assert.equal(moveInGrid('End', 0, 0, 1), -1);
});

test('grid keys and letters are told apart; shortcuts are left alone', () => {
	assert.ok(isGridKey('ArrowDown') && isGridKey('Home') && isGridKey('End'));
	assert.ok(!isGridKey('Enter') && !isGridKey('Tab') && !isGridKey('a'));
	assert.ok(isTypeaheadKey({ key: 'g' }));
	assert.ok(isTypeaheadKey({ key: 'Ж' }));
	assert.ok(!isTypeaheadKey({ key: 'g', ctrlKey: true }));
	assert.ok(!isTypeaheadKey({ key: 'g', metaKey: true }));
	assert.ok(!isTypeaheadKey({ key: ' ' }));
	assert.ok(!isTypeaheadKey({ key: 'Enter' }));
});

test('a letter jumps to the next entry starting with it, round once', () => {
	const names = ['Platform', 'Works', 'Teams', 'Gauzy', 'Demand', 'Rec', 'Traduora', 'Tech', 'Pay'];
	assert.equal(typeaheadIndex('t', 0, names), 2);
	assert.equal(typeaheadIndex('T', 2, names), 6);
	assert.equal(typeaheadIndex('t', 6, names), 7);
	assert.equal(typeaheadIndex('t', 7, names), 2, 'goes round');
	assert.equal(typeaheadIndex('p', 0, names), 8);
	assert.equal(typeaheadIndex('p', 8, names), 0);
	assert.equal(typeaheadIndex('x', 3, names), 3, 'no match: stays');
	assert.equal(typeaheadIndex('g', 3, names), 3, 'only itself: stays');
});

test('the number of columns is read from where the cells sit', () => {
	assert.equal(countColumns([10, 10, 66, 66, 122]), 2);
	assert.equal(countColumns([10, 66, 122]), 1);
	assert.equal(countColumns([10.2, 10.4, 10, 66]), 3);
	assert.equal(countColumns([]), 1);
});

test('the popup sits under the figure, inside the window, as tall as the room allows', () => {
	const trigger = { left: 40, top: 16, right: 72, bottom: 48, width: 32, height: 32 };
	const placed = placePanel(trigger, { width: 1470, height: 695 }, { width: 544, height: 900 });
	assert.equal(placed.side, 'bottom');
	assert.equal(placed.left, 40);
	assert.equal(placed.top, 56);
	assert.equal(placed.maxHeight, 695 - 48 - 8 - 8);
	assert.equal(placed.originX, 16, "the figure's centre: where the list unfolds from");
	assert.equal(placed.originY, -24);
	assert.equal(placed.anchored, true);

	const phone = placePanel(
		{ left: 20, top: 16, right: 52, bottom: 48, width: 32, height: 32 },
		{ width: 375, height: 812 },
		{ width: 351, height: 700 }
	);
	assert.equal(phone.left, 12, 'a near-full-width sheet with equal margins');

	const atRight = placePanel(
		{ left: 1400, top: 16, right: 1432, bottom: 48, width: 32, height: 32 },
		{ width: 1470, height: 695 },
		{ width: 544, height: 400 }
	);
	assert.equal(atRight.left, 1470 - 544 - 12);

	const low = placePanel(
		{ left: 10, top: 640, right: 42, bottom: 672, width: 32, height: 32 },
		{ width: 1470, height: 695 },
		{ width: 544, height: 400 }
	);
	assert.equal(low.side, 'top');
	assert.equal(low.top, 640 - 8 - 400);

	const gone = placePanel(
		{ left: 40, top: -90, right: 72, bottom: -58, width: 32, height: 32 },
		{ width: 1470, height: 695 },
		{ width: 544, height: 400 }
	);
	assert.equal(gone.anchored, false, 'a header that slid away takes the list with it');
});
