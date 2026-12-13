/**
 * The first-visit sequence on public sites (PLAN §2.6): a drawn pointer glides to the figure, presses it, the
 * figure bumps, the list opens, stays and closes. It shows where the list comes from. This file is the state
 * machine and the once-per-visitor gate; `intro-dom.ts` draws it.
 */
import { systemTimers, type TimerApi } from './timers.js';

/** Milliseconds from the moment the page is visible with the figure on screen. */
export const INTRO_TIMING = {
	/** The pointer appears (fades in over `pointerFadeMs`). */
	pointerAt: 900,
	pointerFadeMs: 120,
	/** It glides to the figure, ease-out, on a slightly curved path. */
	glideMs: 600,
	/** It presses: 1 → 0.88 → 1, and a ring ripples out from its tip. */
	pressAt: 1500,
	pressMs: 120,
	/** The figure bumps: 1 → 1.18 → 1 in 250 ms; the turn goes on. */
	bumpAt: 1560,
	/** The list opens at the bump's peak. Focus does not move. */
	openAt: 1680,
	/** It stays this long, as the bare peek did. */
	holdMs: 2500,
	/** The pointer drifts away and fades just before the list closes. */
	leaveMs: 200,
	closeAt: 4180,
	/** Reduced motion: a still ring around the figure for this long, and nothing else. */
	ringMs: 3000
} as const;

/** Where the pointer starts, relative to the figure's centre. */
export const INTRO_POINTER_START = { x: 120, y: 90 } as const;

export const INTRO_RIPPLE_SIZE = 24;

export const INTRO_DRIFT_PX = 16;

/** Scrolling further than this cancels the sequence. */
export const INTRO_SCROLL_CANCEL_PX = 40;

export const INTRO_STORAGE_KEY = 'ever-switcher-intro-seen';

/**
 * What may cover the place where the list opens: a consent box, a dialog. While one is on screen there, the
 * sequence waits. A site marks any other layer with `data-ever-sw-defer`, or names it in `introDeferWhile`. A
 * box with `position: fixed` over that place counts without a mark; `data-ever-sw-defer="false"` on a fixed bar
 * of the site's own says that it is no reason to wait.
 */
export const INTRO_DEFER_SELECTOR =
	'[data-ever-sw-defer]:not([data-ever-sw-defer=false]),[role=dialog],[role=alertdialog],[aria-modal=true],dialog[open]';

/** How often a waiting sequence looks whether the layer has gone, and how long it keeps looking. */
export const INTRO_DEFER_POLL_MS = 400;
export const INTRO_DEFER_LIMIT_MS = 300_000;

/** The room the list takes under the figure, for telling whether a layer covers it. */
export const INTRO_PANEL_ROOM = { width: 544, height: 640 } as const;

/**
 * A page address with `?ever-intro=1` shows the sequence on that load whether or not the visitor has seen it,
 * and writes nothing: a way to look at it again on any site.
 */
export const INTRO_REPLAY_PARAM = 'ever-intro';

export type IntroPhase = 'idle' | 'approach' | 'press' | 'open' | 'hold' | 'close' | 'ring' | 'done' | 'cancelled';

/** `pointer`: mouse devices. `touch`: a tap dot on the figure instead of an arrow. `ring`: reduced motion. */
export type IntroVariant = 'pointer' | 'touch' | 'ring';

/**
 * Why a running sequence stops. `pointer`: the visitor moved the mouse over the header. `taken`: the visitor
 * hovered or pressed the open list, which is theirs from then on.
 */
export type IntroCancelReason = 'pointer' | 'scroll' | 'key' | 'touch' | 'hidden' | 'offscreen' | 'layer' | 'taken' | 'dispose';

/** What the machine asks its host to do. Every call is transform or opacity only: nothing shifts. */
export interface IntroEffects {
	/**
	 * Asked just before the pointer appears, and again just before the press: figure on screen, page visible,
	 * list never opened yet, nothing over the place where it opens.
	 */
	canRun(): boolean;
	showPointer(variant: 'pointer' | 'touch'): void;
	press(): void;
	bump(): void;
	/** Opens the list without moving focus. False when it is open already: the sequence then ends. */
	open(): boolean;
	/** The pointer drifts away and fades. */
	leavePointer(): void;
	/** Closes the list unless the visitor took it over. */
	close(): void;
	/** Takes the pointer away at once. */
	removePointer(): void;
	showRing(): void;
	hideRing(): void;
}

export interface IntroMachine {
	phase(): IntroPhase;
	/** t = 0. Does nothing when it already ran. */
	start(): void;
	cancel(reason: IntroCancelReason): void;
}

const CLOSING_REASONS: ReadonlySet<IntroCancelReason> = new Set(['scroll', 'key', 'touch', 'hidden', 'offscreen', 'layer', 'dispose']);

/** `idle → approach → press → open → hold → close → done`, or `idle → ring → done` under reduced motion. */
export function createIntroMachine(options: {
	variant: IntroVariant;
	effects: IntroEffects;
	timers?: TimerApi;
	onPhase?: (phase: IntroPhase) => void;
}): IntroMachine {
	const { variant, effects } = options;
	const timers = options.timers ?? systemTimers;
	let phase: IntroPhase = 'idle';
	let handles: unknown[] = [];

	const setPhase = (next: IntroPhase) => {
		phase = next;
		options.onPhase?.(next);
	};
	const at = (delayMs: number, callback: () => void) => {
		handles.push(timers.set(callback, delayMs));
	};
	const clearAll = () => {
		for (const handle of handles) {
			timers.clear(handle);
		}
		handles = [];
	};
	const isLive = () => phase !== 'done' && phase !== 'cancelled';

	const stopBeforeOpen = () => {
		clearAll();
		effects.removePointer();
		setPhase('cancelled');
	};

	const runRing = () => {
		at(INTRO_TIMING.pointerAt, () => {
			if (!effects.canRun()) {
				setPhase('cancelled');
				return;
			}
			setPhase('ring');
			effects.showRing();
			at(INTRO_TIMING.ringMs, () => {
				effects.hideRing();
				setPhase('done');
			});
		});
	};

	const runSequence = (shown: 'pointer' | 'touch') => {
		at(INTRO_TIMING.pointerAt, () => {
			if (!effects.canRun()) {
				setPhase('cancelled');
				return;
			}
			setPhase('approach');
			effects.showPointer(shown);
		});
		at(INTRO_TIMING.pressAt, () => {
			if (phase !== 'approach') {
				return;
			}
			if (!effects.canRun()) {
				stopBeforeOpen();
				return;
			}
			setPhase('press');
			effects.press();
		});
		at(INTRO_TIMING.bumpAt, () => {
			if (phase === 'press') {
				effects.bump();
			}
		});
		at(INTRO_TIMING.openAt, () => {
			if (phase !== 'press') {
				return;
			}
			if (!effects.open()) {
				stopBeforeOpen();
				return;
			}
			setPhase('open');
			setPhase('hold');
		});
		at(INTRO_TIMING.closeAt - INTRO_TIMING.leaveMs, () => {
			if (phase === 'hold') {
				effects.leavePointer();
			}
		});
		at(INTRO_TIMING.closeAt, () => {
			if (phase !== 'hold') {
				return;
			}
			setPhase('close');
			effects.close();
			effects.removePointer();
			setPhase('done');
		});
	};

	return {
		phase: () => phase,
		start() {
			if (phase !== 'idle' || handles.length > 0) {
				return;
			}
			if (variant === 'ring') {
				runRing();
			} else {
				runSequence(variant);
			}
		},
		cancel(reason) {
			if (!isLive()) {
				return;
			}
			if (phase === 'ring') {
				clearAll();
				effects.hideRing();
				setPhase('cancelled');
				return;
			}
			const isListOpen = phase === 'open' || phase === 'hold';
			if (!isListOpen) {
				stopBeforeOpen();
				return;
			}
			// The list is open. The pointer goes at once; the list closes now, or stays for the visitor.
			effects.removePointer();
			if (reason === 'pointer') {
				// The mouse is near: keep the list until its normal close, unless the visitor takes it over.
				return;
			}
			clearAll();
			if (CLOSING_REASONS.has(reason)) {
				effects.close();
			}
			setPhase('cancelled');
		}
	};
}

/** The once-per-visitor flag. `get` answers null when storage cannot be read: then the sequence never runs. */
export interface IntroStorage {
	get(): boolean | null;
	/** True when the flag was written. */
	set(): boolean;
	/** Takes the flag away again, after a load on which the sequence could not be shown. */
	clear?(): void;
}

export function browserIntroStorage(key: string = INTRO_STORAGE_KEY): IntroStorage {
	return {
		get() {
			try {
				return window.localStorage.getItem(key) !== null;
			} catch {
				return null;
			}
		},
		set() {
			try {
				window.localStorage.setItem(key, '1');
				return window.localStorage.getItem(key) !== null;
			} catch {
				return false;
			}
		},
		clear() {
			try {
				window.localStorage.removeItem(key);
			} catch {
				// Storage that cannot be written was never written.
			}
		}
	};
}

export interface IntroGate {
	/**
	 * Asked by every figure on the page once the page can be seen (a page loaded in a background tab is asked
	 * when its tab is first looked at). True on a visitor's first page load only; the flag is written at that
	 * moment, so a later load never runs the sequence, whatever happened to this one.
	 */
	isFirstLoad(): boolean;
	/** False for a visitor who has had their first load, or whose storage cannot be read: nothing will run. */
	isOpen?(): boolean;
	/** The first figure that is on screen takes the sequence; a second copy (phone bar, menu) never runs it. */
	take(): boolean;
	/**
	 * Undoes `isFirstLoad` and `take`: a layer came up over the list's place before the list opened. The flag is
	 * taken away, so this load, or the next one, can still be the first. For the figure that runs the sequence,
	 * and only until its list opens.
	 */
	giveBack?(): void;
}

/** One gate per loaded page. */
export function createIntroGate(storage: IntroStorage): IntroGate {
	let decision: boolean | undefined;
	let taken = false;
	return {
		isFirstLoad() {
			if (decision === undefined) {
				const seen = storage.get();
				decision = seen === false && storage.set();
			}
			return decision;
		},
		isOpen() {
			return decision ?? storage.get() === false;
		},
		take() {
			if (taken || decision !== true) {
				return false;
			}
			taken = true;
			return true;
		},
		giveBack() {
			if (decision) {
				storage.clear?.();
				decision = undefined;
				taken = false;
			}
		}
	};
}

let pageGate: IntroGate | undefined;

/** A flag that is never set and never written: every load is a first load, and none leaves a trace. */
const REPLAY_STORAGE: IntroStorage = { get: () => false, set: () => true };

function isReplayAsked(): boolean {
	try {
		return new URLSearchParams(window.location.search).get(INTRO_REPLAY_PARAM) === '1';
	} catch {
		return false;
	}
}

/** The gate of this page load, backed by `localStorage`; with `?ever-intro=1` in the address, by nothing. */
export function pageIntroGate(): IntroGate {
	pageGate ??= createIntroGate(isReplayAsked() ? REPLAY_STORAGE : browserIntroStorage());
	return pageGate;
}

/** Which variant this device gets. */
export function pickIntroVariant(media: { reducedMotion: boolean; coarsePointer: boolean }): IntroVariant {
	if (media.reducedMotion) {
		return 'ring';
	}
	return media.coarsePointer ? 'touch' : 'pointer';
}
