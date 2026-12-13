/**
 * Draws the first-visit sequence in a browser: the pointer, its press ripple, the still ring of reduced motion,
 * and the listeners that cancel it the moment the visitor does anything. Framework-free; the React renderer
 * and the custom element both call `startIntro`.
 */
import { bump } from '../mark/index.js';
import {
	createIntroMachine,
	INTRO_DEFER_LIMIT_MS,
	INTRO_DEFER_POLL_MS,
	INTRO_DEFER_SELECTOR,
	INTRO_DRIFT_PX,
	INTRO_PANEL_ROOM,
	INTRO_POINTER_START,
	INTRO_RIPPLE_SIZE,
	INTRO_SCROLL_CANCEL_PX,
	INTRO_TIMING,
	type IntroCancelReason,
	type IntroGate,
	type IntroPhase,
	pageIntroGate,
	pickIntroVariant
} from './intro.js';
import { systemTimers, type TimerApi } from './timers.js';

export interface IntroHost {
	/** The button that opens the list. */
	trigger: HTMLElement;
	/** The figure inside it: the pointer aims at its centre and it bumps. */
	mark(): Element | null;
	/** The open list, so a touch inside it is told from a touch elsewhere. */
	panel(): Element | null;
	/** Opens the list without moving focus; false when it is open already. */
	open(): boolean;
	/** Closes the list unless the visitor took it over. */
	close(): void;
	/** True once the visitor opened the list. The sequence's own showing does not count: after a box sent it back
	 * to waiting with the list open, it runs again once the box is answered. */
	hasShown(): boolean;
	/**
	 * The area whose mouse movement cancels the sequence: an element, or a selector (the figure's closest ancestor
	 * that matches, else the first match in the page). Default: the closest ancestor marked
	 * `data-ever-sw-cancel-zone`, else the header the figure is in (`<header>` or `role="banner"`, else the closest
	 * `<nav>`), else the figure's parent.
	 */
	cancelZone?: Element | string | null | undefined;
	/**
	 * A selector for layers that may cover the list's place, besides the built-in ones (a `data-ever-sw-defer`
	 * mark, dialogs): while one of them is on screen there, the sequence waits.
	 */
	deferWhile?: string | null | undefined;
	gate?: IntroGate;
	timers?: TimerApi;
	onPhase?: (phase: IntroPhase) => void;
}

export interface IntroHandle {
	/** The visitor hovered or pressed the open list: the pointer goes, the list is theirs. */
	taken(): void;
	dispose(): void;
}

const NO_INTRO: IntroHandle = { taken() {}, dispose() {} };

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

// The tip of the arrow is at 2, 1.5 of its 22 × 26 box.
const POINTER_SVG =
	'<svg class="ever-sw-intro-pointer" width="22" height="26" viewBox="0 0 22 26" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 1.5v19.2l5.1-4.6 3.5 8.1 3.2-1.4-3.4-7.9 6.8-.3L2 1.5Z" fill="#14141a" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';

function isOnScreen(element: HTMLElement): boolean {
	const isRendered = element.getClientRects().length > 0;
	const { top, bottom } = element.getBoundingClientRect();
	return isRendered && bottom > 0 && top < window.innerHeight;
}

function isPageVisible(): boolean {
	return document.visibilityState === 'visible';
}

function matches(query: string): boolean {
	return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

/** Points on a gentle arc from the pointer's start to the figure, as transform keyframes. */
function glideFrames(): Keyframe[] {
	const start = INTRO_POINTER_START;
	const control = { x: start.x * 0.62, y: start.y * 0.16 };
	const frames: Keyframe[] = [];
	const steps = 6;
	for (let step = 0; step <= steps; step += 1) {
		const t = step / steps;
		const x = (1 - t) ** 2 * start.x + 2 * (1 - t) * t * control.x;
		const y = (1 - t) ** 2 * start.y + 2 * (1 - t) * t * control.y;
		frames.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, offset: t });
	}
	return frames;
}

function animate(element: Element | null, frames: Keyframe[], options: KeyframeAnimationOptions): void {
	if (element && typeof element.animate === 'function') {
		element.animate(frames, { fill: 'forwards', ...options });
	}
}

/**
 * Starts the first-visit sequence for one figure, if this is the visitor's first page load on this site and no
 * other figure on the page took it. Runs on public sites only: the caller does not call it in an app. Returns
 * a handle to stop it; stopping removes everything it drew.
 */
export function startIntro(host: IntroHost): IntroHandle {
	if (typeof window === 'undefined' || typeof document === 'undefined') {
		return NO_INTRO;
	}
	// A visitor who has seen it has nothing to wait for.
	if ((host.gate ?? pageIntroGate()).isOpen?.() === false) {
		return NO_INTRO;
	}
	const timers = host.timers ?? systemTimers;
	let started: IntroHandle | null = null;
	let layer: Element | undefined;
	let timer: unknown;
	let looks = 0;

	// Nothing is decided, and the once-per-visitor flag is not written, while the page cannot be seen (a tab
	// opened in the background) or a layer covers the place where the list opens (a consent box). A tab closed
	// unseen, or a visitor who goes on without closing the box, has not spent the one showing.
	const stop = () => {
		timers.clear(timer);
		document.removeEventListener('visibilitychange', look);
		for (const type of ACTS) {
			document.removeEventListener(type, onAct, true);
		}
	};
	const wait = () => {
		document.addEventListener('visibilitychange', look);
		for (const type of ACTS) {
			document.addEventListener(type, onAct, true);
		}
		look();
	};
	const look = () => {
		timers.clear(timer);
		if (!isPageVisible()) {
			return;
		}
		// The visitor opened the list while the layer was up, or it never went: nothing runs, nothing is written.
		if ((layer && host.hasShown()) || looks * INTRO_DEFER_POLL_MS > INTRO_DEFER_LIMIT_MS) {
			stop();
			return;
		}
		layer = layerInTheWay(host);
		if (layer) {
			looks += 1;
			timer = timers.set(look, INTRO_DEFER_POLL_MS);
			return;
		}
		stop();
		// A layer that comes up after this, before the pointer shows, sends the sequence back to waiting.
		started = run(host, () => {
			started = null;
			wait();
		});
	};
	// A press, a key or the wheel anywhere but in the layer: the visitor went on with the page. Tab is how a
	// keyboard gets to the layer.
	const onAct = (event: Event) => {
		if (layer && (event as KeyboardEvent).key !== 'Tab' && !(event.target instanceof Node && layer.contains(event.target))) {
			stop();
		}
	};
	wait();
	return {
		taken: () => started?.taken(),
		dispose() {
			stop();
			started?.dispose();
		}
	};
}

/** The area around the figure: its header, or what the host names. A mouse that moves in it ends the sequence. */
function zoneOf(host: IntroHost): Element | null {
	const { trigger } = host;
	const given = host.cancelZone;
	if (given instanceof Element) {
		return given;
	}
	if (typeof given === 'string' && given.trim() !== '') {
		try {
			const found = trigger.closest(given) ?? document.querySelector(given);
			if (found) {
				return found;
			}
		} catch {
			// Not a selector: the default applies.
		}
	}
	return (
		trigger.closest('[data-ever-sw-cancel-zone]') ??
		trigger.closest('header, [role="banner"]') ??
		trigger.closest('nav') ??
		trigger.parentElement
	);
}

const ACTS = ['pointerdown', 'keydown', 'wheel'] as const;

/**
 * A layer over the place where the list is about to open that nothing marks as one: a box with `position:
 * fixed` (a cookie box, a sheet), found by looking at what is on top at twelve points of that place. Two points
 * make a layer, so a chat button or a "to top" button is none. Not a layer: the header the figure is in, this
 * package's own list, a sticky part of the page, and anything inside `data-ever-sw-defer="false"` or
 * `aria-hidden="true"`.
 */
function fixedLayer(host: IntroHost, left: number, top: number): Element | undefined {
	const width = Math.min(INTRO_PANEL_ROOM.width, window.innerWidth - left);
	const height = Math.min(INTRO_PANEL_ROOM.height, window.innerHeight - top);
	const zone = zoneOf(host);
	const seen = new Set<Element>();
	for (const row of [0.08, 0.38, 0.68, 0.97]) {
		for (const column of [0.1, 0.5, 0.9]) {
			let node = topmostBelowOurs(left + column * width, top + row * height);
			for (; node && !node.contains(host.trigger) && !zone?.contains(node); node = node.parentElement) {
				if (getComputedStyle(node).position === 'fixed') {
					// The drawn pointer takes no clicks, so it is never what is found at a point.
					if (node.closest('.ever-sw-panel,[data-ever-sw-defer=false],[aria-hidden=true]')) {
						break;
					}
					if (seen.has(node)) {
						return node;
					}
					seen.add(node);
					break;
				}
			}
		}
	}
	return undefined;
}

/**
 * What is on top at a point once this package's own list and pointer are left out: a box that comes up under
 * the open list is found too.
 */
function topmostBelowOurs(x: number, y: number): Element | null {
	if (typeof document.elementsFromPoint !== 'function') {
		return document.elementFromPoint(x, y);
	}
	return document.elementsFromPoint(x, y).find((element) => !element.closest('.ever-sw-panel,.ever-sw-intro')) ?? null;
}

/** A consent box or a dialog that is on screen where the list is about to open. */
function layerInTheWay(host: IntroHost): Element | undefined {
	const box = host.trigger.getBoundingClientRect();
	// A figure that is not shown (the copy for the other screen size) has no place to look at.
	if (!box.width) {
		return undefined;
	}
	const left = Math.max(0, Math.min(box.left, window.innerWidth - INTRO_PANEL_ROOM.width));
	const find = (selector: string): Element | undefined =>
		Array.from(document.querySelectorAll(selector)).find((element) => {
			const rect = element.getBoundingClientRect();
			return (
				rect.width > 0 &&
				rect.height > 0 &&
				rect.bottom > box.bottom &&
				rect.top < box.bottom + INTRO_PANEL_ROOM.height &&
				rect.right > left &&
				rect.left < left + INTRO_PANEL_ROOM.width &&
				// An open list of this package is a dialog too, and is no reason to wait.
				!element.classList.contains('ever-sw-panel') &&
				element.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) !== false
			);
		});
	let marked: Element | undefined;
	try {
		marked = find(host.deferWhile ? `${INTRO_DEFER_SELECTOR},${host.deferWhile}` : INTRO_DEFER_SELECTOR);
	} catch {
		// Not a selector: the built-in ones apply.
		marked = find(INTRO_DEFER_SELECTOR);
	}
	return marked ?? fixedLayer(host, left, box.bottom);
}

function run(host: IntroHost, onLayer: () => void): IntroHandle {
	const gate = host.gate ?? pageIntroGate();
	if (!gate.isFirstLoad()) {
		return NO_INTRO;
	}

	const { trigger } = host;
	const variant = pickIntroVariant({
		reducedMotion: matches('(prefers-reduced-motion: reduce)'),
		coarsePointer: matches('(pointer: coarse)')
	});

	const timers = host.timers ?? systemTimers;
	let overlay: HTMLElement | null = null;
	let hasTaken = false;
	let watch: unknown;
	/** Where the window and each container around the figure stood when the sequence began. */
	const scrollStarts = new Map<EventTarget, number>();
	let isListening = false;

	const removePointer = () => {
		overlay?.remove();
		overlay = null;
	};

	const machine = createIntroMachine({
		variant,
		timers: host.timers,
		onPhase(phase) {
			host.onPhase?.(phase);
			if (phase === 'hold') {
				watchForLayer();
			}
			if (phase === 'done' || phase === 'cancelled') {
				timers.clear(watch);
				stopListening();
			}
		},
		effects: {
			canRun() {
				if (!isOnScreen(trigger) || !isPageVisible() || (!hasTaken && host.hasShown())) {
					return false;
				}
				// A box that came up after the page, as late as the moment before the press: back to waiting, and the
				// visitor keeps their one showing.
				if (layerInTheWay(host)) {
					gate.giveBack?.();
					hasTaken = false;
					onLayer();
					return false;
				}
				hasTaken ||= gate.take();
				return hasTaken;
			},
			showPointer(shown) {
				const target = (host.mark() ?? trigger).getBoundingClientRect();
				overlay = document.createElement('div');
				overlay.className = 'ever-sw-intro';
				overlay.setAttribute('aria-hidden', 'true');
				overlay.dataset.variant = shown;
				overlay.style.left = `${target.left + target.width / 2}px`;
				overlay.style.top = `${target.top + target.height / 2}px`;
				const drawing = shown === 'pointer' ? POINTER_SVG : '<span class="ever-sw-intro-tap"></span>';
				overlay.innerHTML = `<span class="ever-sw-intro-ripple"></span>${drawing}`;
				document.body.appendChild(overlay);
				if (shown === 'pointer') {
					const pointer = overlay.querySelector('.ever-sw-intro-pointer');
					animate(pointer, [{ opacity: 0 }, { opacity: 1 }], { duration: INTRO_TIMING.pointerFadeMs });
					animate(pointer, glideFrames(), { duration: INTRO_TIMING.glideMs, easing: EASE_OUT });
				} else {
					animate(
						overlay.querySelector('.ever-sw-intro-tap'),
						[
							{ opacity: 0, scale: '0.6' },
							{ opacity: 1, scale: '1' }
						],
						{
							duration: INTRO_TIMING.pointerFadeMs * 2,
							easing: EASE_OUT
						}
					);
				}
			},
			press() {
				const pointer = overlay?.querySelector('.ever-sw-intro-pointer, .ever-sw-intro-tap') ?? null;
				animate(pointer, [{ scale: '1' }, { scale: '0.88' }, { scale: '1' }], { duration: INTRO_TIMING.pressMs, fill: 'none' });
				animate(
					overlay?.querySelector('.ever-sw-intro-ripple') ?? null,
					[
						{ opacity: 0.55, scale: '0.35' },
						{ opacity: 0, scale: '1' }
					],
					{
						duration: 420,
						easing: EASE_OUT
					}
				);
			},
			bump() {
				bump(host.mark());
			},
			open: () => host.open(),
			leavePointer() {
				const pointer = overlay?.querySelector('.ever-sw-intro-pointer, .ever-sw-intro-tap') ?? null;
				const drift = (INTRO_DRIFT_PX * Math.SQRT1_2).toFixed(1);
				animate(
					pointer,
					[
						{ opacity: 1, translate: '0 0' },
						{ opacity: 0, translate: `${drift}px ${drift}px` }
					],
					{
						duration: INTRO_TIMING.leaveMs,
						easing: 'ease-in'
					}
				);
			},
			close: () => host.close(),
			removePointer,
			showRing: () => trigger.setAttribute('data-ever-intro', 'ring'),
			hideRing: () => trigger.removeAttribute('data-ever-intro')
		}
	});

	const cancel = (reason: IntroCancelReason) => machine.cancel(reason);

	// A box that comes up while the list is open (a cookie box that loads late): the list closes at once, the
	// visitor keeps their one showing, and the sequence waits for the box to be answered, as before the press.
	function watchForLayer() {
		watch = timers.set(() => {
			if (machine.phase() !== 'hold') {
				return;
			}
			if (layerInTheWay(host)) {
				cancel('layer');
				gate.giveBack?.();
				hasTaken = false;
				onLayer();
				return;
			}
			watchForLayer();
		}, INTRO_DEFER_POLL_MS);
	}

	const onPointerMove = (event: PointerEvent) => {
		const isMouseInZone = event.pointerType === 'mouse' && event.target instanceof Node && zoneOf(host)?.contains(event.target);
		if (isMouseInZone) {
			cancel('pointer');
		}
	};
	// The page does not always scroll the window: on some sites <body> or a wrapper is the scroll container, and
	// `window.scrollY` stays 0 there. So the distance is read from whatever scrolled, when the figure is inside it.
	// A list scrolling elsewhere on the page (the popup's own rows too) does not count.
	const scrollTopOf = (target: EventTarget | null): number | undefined => {
		if (target === document || target === window) {
			return window.scrollY;
		}
		return target instanceof Element && target.contains(trigger) ? target.scrollTop : undefined;
	};
	const onScroll = (event: Event) => {
		const now = scrollTopOf(event.target);
		if (now !== undefined) {
			const key = event.target === window ? document : (event.target as EventTarget);
			const start = scrollStarts.get(key);
			if (start === undefined) {
				// A container first seen now (it was added after the start): counted from here on.
				scrollStarts.set(key, now);
			} else if (Math.abs(now - start) > INTRO_SCROLL_CANCEL_PX) {
				cancel('scroll');
				return;
			}
		}
		if (!isOnScreen(trigger)) {
			cancel('offscreen');
		}
	};
	const onKeyDown = () => cancel('key');
	const onTouchStart = (event: TouchEvent) => {
		const target = event.target instanceof Node ? event.target : null;
		const isInsideList = target !== null && (trigger.contains(target) || host.panel()?.contains(target));
		cancel(isInsideList ? 'taken' : 'touch');
	};
	const onVisibility = () => {
		if (!isPageVisible()) {
			cancel('hidden');
		}
	};

	function listen() {
		isListening = true;
		scrollStarts.clear();
		scrollStarts.set(document, window.scrollY);
		for (let element = trigger.parentElement; element; element = element.parentElement) {
			scrollStarts.set(element, element.scrollTop);
		}
		document.addEventListener('pointermove', onPointerMove, { passive: true });
		window.addEventListener('scroll', onScroll, { passive: true, capture: true });
		document.addEventListener('keydown', onKeyDown, true);
		document.addEventListener('touchstart', onTouchStart, { passive: true });
		document.addEventListener('visibilitychange', onVisibility);
	}
	function stopListening() {
		if (!isListening) {
			return;
		}
		isListening = false;
		document.removeEventListener('pointermove', onPointerMove);
		window.removeEventListener('scroll', onScroll, true);
		document.removeEventListener('keydown', onKeyDown, true);
		document.removeEventListener('touchstart', onTouchStart);
		document.removeEventListener('visibilitychange', onVisibility);
	}

	listen();
	machine.start();

	return {
		taken: () => cancel('taken'),
		dispose() {
			cancel('dispose');
			stopListening();
			removePointer();
			trigger.removeAttribute('data-ever-intro');
		}
	};
}

export { INTRO_RIPPLE_SIZE };
