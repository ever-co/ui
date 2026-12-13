import { systemTimers, type TimerApi } from './timers.js';

/** Why the list is open. `press` pins it; `hover` and `intro` never move focus. */
export type OpenReason = 'hover' | 'intro' | 'press';

export const HOVER_OPEN_DELAY_MS = 120;

export const HOVER_CLOSE_DELAY_MS = 200;

export interface OpenState {
	open: boolean;
	reason: OpenReason;
}

export interface OpenController {
	state(): OpenState;
	/** True once the list has been shown for any reason on this controller. */
	hasShown(): boolean;
	/**
	 * True once the visitor opened the list (hover, press, key) or took over the first-visit sequence's: the
	 * sequence's own showing does not count.
	 */
	hasVisitorShown(): boolean;
	/** A pointer came over the figure or the list. Only a mouse opens on hover. */
	pointerEnter(pointerType: string): void;
	pointerLeave(pointerType: string): void;
	/** A click, a tap or Enter/Space on the figure: opens and pins; on a pinned list, closes. */
	triggerClick(): void;
	/** Escape, a click outside, or a picked cell. */
	dismiss(): void;
	/** The first-visit sequence opens the list. False when it is already open. */
	showIntro(): boolean;
	/** The sequence's hold is over: closes the list unless the visitor took it over meanwhile. */
	endIntro(): void;
	dispose(): void;
}

/**
 * The open state of the switcher, as on ever.co today: a mouse over the figure opens the list after 120 ms and
 * leaving closes it after 200 ms; a click or tap pins it until the next click, Escape or a click outside; a
 * click on a list that hover opened pins it instead of closing it.
 */
export function createOpenController(onChange: (state: OpenState) => void, timers: TimerApi = systemTimers): OpenController {
	let open = false;
	let reason: OpenReason = 'press';
	let shown = false;
	let visitorShown = false;
	let timer: unknown;

	const clearTimer = () => {
		timers.clear(timer);
		timer = undefined;
	};
	const emit = () => {
		if (open && reason !== 'intro') {
			visitorShown = true;
		}
		onChange({ open, reason });
	};
	const show = (why: OpenReason) => {
		shown = true;
		reason = why;
		open = true;
		emit();
	};
	const close = () => {
		clearTimer();
		if (!open) {
			return;
		}
		open = false;
		emit();
	};

	return {
		state: () => ({ open, reason }),
		hasShown: () => shown,
		hasVisitorShown: () => visitorShown,
		pointerEnter(pointerType) {
			if (pointerType !== 'mouse') {
				return;
			}
			clearTimer();
			if (!open) {
				timer = timers.set(() => show('hover'), HOVER_OPEN_DELAY_MS);
				return;
			}
			if (reason === 'intro') {
				reason = 'hover';
				emit();
			}
		},
		pointerLeave(pointerType) {
			if (pointerType !== 'mouse') {
				return;
			}
			clearTimer();
			if (reason === 'press') {
				return;
			}
			timer = timers.set(close, HOVER_CLOSE_DELAY_MS);
		},
		triggerClick() {
			clearTimer();
			if (!open) {
				show('press');
				return;
			}
			if (reason === 'press') {
				close();
				return;
			}
			reason = 'press';
			emit();
		},
		dismiss: close,
		showIntro() {
			if (open) {
				return false;
			}
			clearTimer();
			show('intro');
			return true;
		},
		endIntro() {
			if (open && reason === 'intro') {
				close();
			}
		},
		dispose: clearTimer
	};
}
