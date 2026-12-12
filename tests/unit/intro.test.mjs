import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
	createIntroGate,
	createIntroMachine,
	INTRO_SCROLL_CANCEL_PX,
	INTRO_STORAGE_KEY,
	INTRO_TIMING,
	pickIntroVariant
} from '../../dist/esm/app-switcher/index.js';
import { fakeTimers } from './helpers.mjs';

function setup(variant = 'pointer', overrides = {}) {
	const clock = fakeTimers();
	const log = [];
	const state = { canRun: true, openResult: true, ...overrides };
	const stamp = (name) => log.push(`${clock.now()} ${name}`);
	const effects = {
		canRun: () => state.canRun,
		showPointer: (shown) => stamp(`showPointer:${shown}`),
		press: () => stamp('press'),
		bump: () => stamp('bump'),
		open: () => {
			stamp('open');
			return state.openResult;
		},
		leavePointer: () => stamp('leavePointer'),
		close: () => stamp('close'),
		removePointer: () => stamp('removePointer'),
		showRing: () => stamp('showRing'),
		hideRing: () => stamp('hideRing')
	};
	const phases = [];
	const machine = createIntroMachine({ variant, effects, timers: clock.api, onPhase: (phase) => phases.push(phase) });
	return { clock, log, state, phases, machine };
}

test("the timings are the plan's (§2.6)", () => {
	assert.deepEqual(
		{ ...INTRO_TIMING },
		{
			pointerAt: 900,
			pointerFadeMs: 120,
			glideMs: 600,
			pressAt: 1500,
			pressMs: 120,
			bumpAt: 1560,
			openAt: 1680,
			holdMs: 2500,
			leaveMs: 200,
			closeAt: 4180,
			ringMs: 3000
		}
	);
	assert.equal(INTRO_TIMING.pointerAt + INTRO_TIMING.glideMs, INTRO_TIMING.pressAt, 'the pointer arrives as it presses');
	assert.equal(INTRO_TIMING.openAt + INTRO_TIMING.holdMs, INTRO_TIMING.closeAt);
	assert.equal(INTRO_SCROLL_CANCEL_PX, 40);
	assert.equal(INTRO_STORAGE_KEY, 'ever-switcher-intro-seen');
});

test('the full sequence: pointer, press, bump, open, hold, leave, close', () => {
	const { clock, log, phases, machine } = setup();
	machine.start();
	clock.advance(899);
	assert.deepEqual(log, []);
	assert.equal(machine.phase(), 'idle');
	clock.advance(10_000);
	assert.deepEqual(log, [
		'900 showPointer:pointer',
		'1500 press',
		'1560 bump',
		'1680 open',
		'3980 leavePointer',
		'4180 close',
		'4180 removePointer'
	]);
	assert.deepEqual(phases, ['approach', 'press', 'open', 'hold', 'close', 'done']);
	machine.start();
	clock.advance(10_000);
	assert.equal(log.length, 7, 'it never runs twice');
});

test('touch devices get a tap dot, same timings', () => {
	const { clock, log, machine } = setup('touch');
	machine.start();
	clock.advance(5000);
	assert.equal(log[0], '900 showPointer:touch');
	assert.equal(log.at(-1), '4180 removePointer');
});

test('reduced motion: a still ring for three seconds, no pointer, no bump, the list stays shut', () => {
	const { clock, log, phases, machine } = setup('ring');
	machine.start();
	clock.advance(10_000);
	assert.deepEqual(log, ['900 showRing', '3900 hideRing']);
	assert.deepEqual(phases, ['ring', 'done']);
});

test('it does not start when the figure is off screen, the page hidden or the list already used', () => {
	const { clock, log, phases, machine } = setup('pointer', { canRun: false });
	machine.start();
	clock.advance(10_000);
	assert.deepEqual(log, []);
	assert.deepEqual(phases, ['cancelled']);
	const ring = setup('ring', { canRun: false });
	ring.machine.start();
	ring.clock.advance(10_000);
	assert.deepEqual(ring.log, []);
});

test('the visitor moves the mouse while the pointer glides: the pointer goes, the list never opens', () => {
	const { clock, log, machine } = setup();
	machine.start();
	clock.advance(1200);
	machine.cancel('pointer');
	clock.advance(10_000);
	assert.deepEqual(log, ['900 showPointer:pointer', '1200 removePointer']);
	assert.equal(machine.phase(), 'cancelled');
});

test('any cancel before the pointer shows means nothing is ever drawn', () => {
	for (const reason of ['pointer', 'scroll', 'key', 'touch', 'hidden', 'offscreen']) {
		const { clock, log, machine } = setup();
		machine.start();
		clock.advance(400);
		machine.cancel(reason);
		clock.advance(10_000);
		assert.deepEqual(log, ['400 removePointer'], reason);
	}
});

test('a cancel during the press, before the list opens, stops there', () => {
	const { clock, log, machine } = setup();
	machine.start();
	clock.advance(1600);
	machine.cancel('key');
	clock.advance(10_000);
	assert.deepEqual(log, ['900 showPointer:pointer', '1500 press', '1560 bump', '1600 removePointer']);
});

test('scroll, a key, a touch elsewhere or a hidden page while the list is open: pointer gone and list closed at once', () => {
	for (const reason of ['scroll', 'key', 'touch', 'hidden', 'offscreen']) {
		const { clock, log, machine } = setup();
		machine.start();
		clock.advance(2000);
		machine.cancel(reason);
		clock.advance(10_000);
		assert.deepEqual(log.slice(4), ['2000 removePointer', '2000 close'], reason);
		assert.equal(machine.phase(), 'cancelled');
	}
});

test('the mouse comes near while the list is open: the pointer goes, the list stays until its normal close', () => {
	const { clock, log, machine } = setup();
	machine.start();
	clock.advance(2000);
	machine.cancel('pointer');
	assert.equal(machine.phase(), 'hold');
	clock.advance(10_000);
	assert.deepEqual(log.slice(4), ['2000 removePointer', '3980 leavePointer', '4180 close', '4180 removePointer']);
	assert.equal(machine.phase(), 'done');
});

test('the visitor hovers or presses the open list: it is theirs, the sequence never closes it', () => {
	const { clock, log, machine } = setup();
	machine.start();
	clock.advance(2000);
	machine.cancel('taken');
	clock.advance(10_000);
	assert.deepEqual(log.slice(4), ['2000 removePointer']);
	assert.equal(machine.phase(), 'cancelled');
});

test('if the visitor opened the list first, the press ends the sequence without touching it', () => {
	const { clock, log, machine } = setup('pointer', { openResult: false });
	machine.start();
	clock.advance(10_000);
	assert.deepEqual(log, ['900 showPointer:pointer', '1500 press', '1560 bump', '1680 open', '1680 removePointer']);
	assert.equal(machine.phase(), 'cancelled');
});

test('the figure leaves the screen just before the press: no press, no list', () => {
	const { clock, log, state, machine } = setup();
	machine.start();
	clock.advance(1000);
	state.canRun = false;
	clock.advance(10_000);
	assert.deepEqual(log, ['900 showPointer:pointer', '1500 removePointer']);
});

test('cancelling the ring hides it', () => {
	const { clock, log, machine } = setup('ring');
	machine.start();
	clock.advance(1500);
	machine.cancel('dispose');
	clock.advance(10_000);
	assert.deepEqual(log, ['900 showRing', '1500 hideRing']);
});

test('which variant: reduced motion wins, then touch', () => {
	assert.equal(pickIntroVariant({ reducedMotion: false, coarsePointer: false }), 'pointer');
	assert.equal(pickIntroVariant({ reducedMotion: false, coarsePointer: true }), 'touch');
	assert.equal(pickIntroVariant({ reducedMotion: true, coarsePointer: true }), 'ring');
	assert.equal(pickIntroVariant({ reducedMotion: true, coarsePointer: false }), 'ring');
});

function memoryStorage(initial = false) {
	let seen = initial;
	let writes = 0;
	return {
		storage: {
			get: () => seen,
			set: () => {
				seen = true;
				writes += 1;
				return true;
			}
		},
		writes: () => writes
	};
}

test('once per visitor: the first page load runs it, and the flag is written at that moment', () => {
	const memory = memoryStorage();
	const first = createIntroGate(memory.storage);
	assert.equal(first.isFirstLoad(), true);
	assert.equal(memory.writes(), 1, 'written when the first load is known, not when the sequence ends');
	assert.equal(first.isFirstLoad(), true, 'every figure on that page gets the same answer');
	assert.equal(memory.writes(), 1);

	const nextLoad = createIntroGate(memory.storage);
	assert.equal(nextLoad.isFirstLoad(), false);
	assert.equal(nextLoad.take(), false);
});

test('one figure per page takes the sequence', () => {
	const gate = createIntroGate(memoryStorage().storage);
	assert.equal(gate.take(), false, 'not before the first-load check');
	gate.isFirstLoad();
	assert.equal(gate.take(), true);
	assert.equal(gate.take(), false, 'the second copy of the header never runs it');
});

test('a layer over the list’s place: the flag is given back while nobody took the sequence, and the load can be first again', () => {
	let seen = false;
	const storage = {
		get: () => seen,
		set: () => {
			seen = true;
			return true;
		},
		clear: () => {
			seen = false;
		}
	};
	const gate = createIntroGate(storage);
	assert.equal(gate.isOpen(), true, 'asking writes nothing');
	assert.equal(seen, false);
	assert.equal(gate.isFirstLoad(), true);
	assert.equal(seen, true);
	gate.giveBack();
	assert.equal(seen, false, 'the visitor has not spent the one showing');
	assert.equal(gate.take(), false, 'nothing to take until the load is decided again');
	assert.equal(gate.isOpen(), true);
	assert.equal(gate.isFirstLoad(), true, 'the same load, once the layer has gone');
	assert.equal(gate.take(), true);
	// The box came up while the pointer was on its way: the figure that took the sequence gives it back too.
	gate.giveBack();
	assert.equal(seen, false);
	assert.equal(gate.take(), false, 'nothing to take until the load is decided again');
	assert.equal(gate.isFirstLoad(), true);
	assert.equal(gate.take(), true);
	assert.equal(gate.take(), false, 'and still one figure only');

	const later = createIntroGate(storage);
	assert.equal(later.isOpen(), false, 'a visitor who has seen it has nothing to wait for');
	later.giveBack();
	assert.equal(seen, true, 'and a later load gives nothing back');
	assert.equal(createIntroGate({ get: () => null, set: () => true }).isOpen(), false, 'unreadable storage: nothing will run');
	// A storage that cannot take the flag away still works: the load is decided again, the flag stays.
	const plain = createIntroGate(memoryStorage().storage);
	plain.isFirstLoad();
	plain.giveBack();
	assert.equal(plain.isFirstLoad(), false, 'the flag is still there, so it is no first load any more');
});

test('no storage, no sequence: unreadable or unwritable storage never runs it', () => {
	const unreadable = createIntroGate({ get: () => null, set: () => true });
	assert.equal(unreadable.isFirstLoad(), false);
	assert.equal(unreadable.take(), false);
	const unwritable = createIntroGate({ get: () => false, set: () => false });
	assert.equal(unwritable.isFirstLoad(), false, 'it would otherwise run on every visit');
	assert.equal(unwritable.take(), false);
});
