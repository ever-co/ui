import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createOpenController, HOVER_CLOSE_DELAY_MS, HOVER_OPEN_DELAY_MS } from '../../dist/esm/app-switcher/index.js';
import { fakeTimers } from './helpers.mjs';

function setup() {
	const clock = fakeTimers();
	const changes = [];
	const controller = createOpenController((state) => changes.push(`${state.open ? 'open' : 'closed'}:${state.reason}`), clock.api);
	return { clock, changes, controller };
}

test('a mouse over the figure opens the list after 120 ms; leaving closes it after 200 ms', () => {
	const { clock, changes, controller } = setup();
	assert.equal(HOVER_OPEN_DELAY_MS, 120);
	assert.equal(HOVER_CLOSE_DELAY_MS, 200);
	controller.pointerEnter('mouse');
	clock.advance(119);
	assert.equal(controller.state().open, false);
	clock.advance(1);
	assert.deepEqual(controller.state(), { open: true, reason: 'hover' });
	controller.pointerLeave('mouse');
	clock.advance(199);
	assert.equal(controller.state().open, true);
	clock.advance(1);
	assert.equal(controller.state().open, false);
	assert.deepEqual(changes, ['open:hover', 'closed:hover']);
});

test('a mouse that only passes over the figure opens nothing', () => {
	const { clock, changes, controller } = setup();
	controller.pointerEnter('mouse');
	clock.advance(60);
	controller.pointerLeave('mouse');
	clock.advance(1000);
	assert.deepEqual(changes, []);
	assert.equal(controller.hasShown(), false);
});

test('moving from the figure into the list keeps it open', () => {
	const { clock, controller } = setup();
	controller.pointerEnter('mouse');
	clock.advance(120);
	controller.pointerLeave('mouse');
	clock.advance(150);
	controller.pointerEnter('mouse');
	clock.advance(1000);
	assert.equal(controller.state().open, true);
});

test('touch and pen never open on hover', () => {
	const { clock, controller } = setup();
	controller.pointerEnter('touch');
	controller.pointerEnter('pen');
	clock.advance(1000);
	assert.equal(controller.state().open, false);
});

test('a press pins the list: leaving does not close it, the next press does', () => {
	const { clock, controller } = setup();
	controller.triggerClick();
	assert.deepEqual(controller.state(), { open: true, reason: 'press' });
	controller.pointerEnter('mouse');
	controller.pointerLeave('mouse');
	clock.advance(1000);
	assert.equal(controller.state().open, true);
	controller.triggerClick();
	assert.equal(controller.state().open, false);
});

test('a press on a list that hover opened pins it instead of closing it', () => {
	const { clock, controller } = setup();
	controller.pointerEnter('mouse');
	clock.advance(120);
	controller.triggerClick();
	assert.deepEqual(controller.state(), { open: true, reason: 'press' });
	controller.pointerLeave('mouse');
	clock.advance(1000);
	assert.equal(controller.state().open, true);
});

test('Escape or a press outside closes it, whatever opened it', () => {
	const { clock, controller } = setup();
	controller.triggerClick();
	controller.dismiss();
	assert.equal(controller.state().open, false);
	controller.pointerEnter('mouse');
	clock.advance(120);
	controller.dismiss();
	assert.equal(controller.state().open, false);
	controller.dismiss();
	assert.equal(controller.state().open, false);
});

test('the first-visit sequence opens and closes the list itself; a visitor who hovers it takes it over', () => {
	const { clock, controller } = setup();
	assert.equal(controller.showIntro(), true);
	assert.deepEqual(controller.state(), { open: true, reason: 'intro' });
	assert.equal(controller.showIntro(), false, 'already open');
	controller.endIntro();
	assert.equal(controller.state().open, false);

	controller.showIntro();
	controller.pointerEnter('mouse');
	assert.deepEqual(controller.state(), { open: true, reason: 'hover' });
	controller.endIntro();
	assert.equal(controller.state().open, true, 'theirs now');
	controller.pointerLeave('mouse');
	clock.advance(200);
	assert.equal(controller.state().open, false);

	controller.showIntro();
	controller.triggerClick();
	controller.endIntro();
	assert.deepEqual(controller.state(), { open: true, reason: 'press' });
	assert.equal(controller.hasShown(), true);
});

test('dispose drops a pending timer', () => {
	const { clock, changes, controller } = setup();
	controller.pointerEnter('mouse');
	controller.dispose();
	clock.advance(1000);
	assert.deepEqual(changes, []);
});

test('the sequence’s own showing is not the visitor’s: hasVisitorShown turns true only when the visitor opens or takes the list', () => {
	const { clock, controller } = setup();
	controller.showIntro();
	controller.endIntro();
	assert.equal(controller.hasShown(), true);
	assert.equal(controller.hasVisitorShown(), false, 'a box that sends the sequence back to waiting does not stop its rerun');

	controller.showIntro();
	controller.pointerEnter('mouse');
	assert.equal(controller.hasVisitorShown(), true, 'hovering the sequence’s list takes it over');

	const fresh = setup();
	fresh.controller.pointerEnter('mouse');
	fresh.clock.advance(HOVER_OPEN_DELAY_MS);
	assert.equal(fresh.controller.hasVisitorShown(), true);
	clock.advance(1000);
});
