import { esc } from './html.js';

/** How long the mouse rests on a tile before its tooltip shows (PLAN §2.5). Focus shows it at once. */
export const TOOLTIP_DELAY_MS = 300;

const TOOLTIP_GAP = 8;
const TOOLTIP_EDGE = 8;

export interface TooltipPlacement {
	left: number;
	top: number;
	side: 'right' | 'left';
}

interface Box {
	left: number;
	top: number;
	right: number;
	bottom: number;
	height: number;
}

/**
 * Where a tooltip sits: right of its tile, centred on it; left of it when the right has no room (a bar on the
 * right edge); always inside the window.
 */
export function placeTooltip(
	anchor: Box,
	tip: { width: number; height: number },
	viewport: { width: number; height: number },
	prefer: 'right' | 'left' = 'right'
): TooltipPlacement {
	const fitsRight = anchor.right + TOOLTIP_GAP + tip.width <= viewport.width - TOOLTIP_EDGE;
	const fitsLeft = anchor.left - TOOLTIP_GAP - tip.width >= TOOLTIP_EDGE;
	let side = prefer;
	if (prefer === 'right' && !fitsRight && fitsLeft) {
		side = 'left';
	} else if (prefer === 'left' && !fitsLeft && fitsRight) {
		side = 'right';
	}
	const left = side === 'right' ? anchor.right + TOOLTIP_GAP : anchor.left - TOOLTIP_GAP - tip.width;
	const centred = anchor.top + anchor.height / 2 - tip.height / 2;
	const top = Math.min(Math.max(TOOLTIP_EDGE, centred), Math.max(TOOLTIP_EDGE, viewport.height - tip.height - TOOLTIP_EDGE));
	return { left: Math.max(TOOLTIP_EDGE, left), top, side };
}

export interface TooltipsOptions {
	theme?: 'light' | 'dark' | undefined;
	/** A class on the tooltip, for a host's own look. */
	className?: string | undefined;
}

export interface TooltipsHandle {
	hide(): void;
	setTheme(theme: 'light' | 'dark' | undefined): void;
	destroy(): void;
}

let tooltipCount = 0;

/**
 * Tooltips for every element under `root` that carries `data-tip-title` (and optionally `data-tip-line`,
 * `data-tip-chip`). A mouse resting for 300 ms shows one, keyboard focus shows it at once, Escape hides it. A
 * touch never shows one: a tap goes straight to the app. The tooltip is drawn at the end of <body>, so no scroll
 * area clips it, and the element it belongs to names it with `aria-describedby` while it shows.
 */
export function attachTooltips(root: HTMLElement, options: TooltipsOptions = {}): TooltipsHandle {
	tooltipCount += 1;
	const id = `ever-tip-${tooltipCount}`;
	let theme = options.theme;
	let tip: HTMLDivElement | null = null;
	let anchor: HTMLElement | null = null;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let waitingFor: HTMLElement | null = null;

	const target = (node: EventTarget | null): HTMLElement | null =>
		node instanceof Element ? (node.closest<HTMLElement>('[data-tip-title]') ?? null) : null;

	const hide = () => {
		clearTimeout(timer);
		timer = undefined;
		waitingFor = null;
		anchor?.removeAttribute('aria-describedby');
		anchor = null;
		tip?.remove();
		tip = null;
		document.removeEventListener('keydown', onKeyDown, true);
		window.removeEventListener('scroll', hide, true);
		window.removeEventListener('resize', hide);
	};

	const show = (element: HTMLElement) => {
		if (anchor === element && tip) {
			return;
		}
		hide();
		if (!element.isConnected) {
			return;
		}
		const title = element.getAttribute('data-tip-title') ?? '';
		const line = element.getAttribute('data-tip-line');
		const chip = element.getAttribute('data-tip-chip');
		const box = document.createElement('div');
		box.id = id;
		box.className = options.className ? `ever-tip ${options.className}` : 'ever-tip';
		box.setAttribute('role', 'tooltip');
		if (theme) {
			box.setAttribute('data-theme', theme);
		}
		// The element's own name already says the title: for assistive technology the tooltip adds the rest.
		box.innerHTML =
			`<span class="ever-tip-title" aria-hidden="true">${esc(title)}</span>` +
			(line ? `<span class="ever-tip-line">${esc(line)}</span>` : '') +
			(chip ? `<span class="ever-tip-chip">${esc(chip)}</span>` : '');
		document.body.append(box);
		const place = placeTooltip(
			element.getBoundingClientRect(),
			{ width: box.offsetWidth, height: box.offsetHeight },
			{ width: document.documentElement.clientWidth, height: window.innerHeight },
			getComputedStyle(element).direction === 'rtl' ? 'left' : 'right'
		);
		box.style.left = `${place.left}px`;
		box.style.top = `${place.top}px`;
		box.setAttribute('data-side', place.side);
		tip = box;
		anchor = element;
		element.setAttribute('aria-describedby', id);
		document.addEventListener('keydown', onKeyDown, true);
		window.addEventListener('scroll', hide, { capture: true, passive: true });
		window.addEventListener('resize', hide);
	};

	function onKeyDown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			hide();
		}
	}
	const onPointerOver = (event: PointerEvent) => {
		const element = target(event.target);
		if (!element || event.pointerType === 'touch' || element === anchor || element === waitingFor) {
			return;
		}
		clearTimeout(timer);
		waitingFor = element;
		timer = setTimeout(() => show(element), TOOLTIP_DELAY_MS);
	};
	const onPointerOut = (event: PointerEvent) => {
		const element = target(event.target);
		if (element && !(event.relatedTarget instanceof Node && element.contains(event.relatedTarget))) {
			hide();
		}
	};
	const onFocusIn = (event: FocusEvent) => {
		const element = target(event.target);
		// Focus from the keyboard only: a tap or a click focuses too, and must not leave a tooltip behind.
		if (element?.matches(':focus-visible')) {
			show(element);
		}
	};
	const onFocusOut = () => hide();
	const onPointerDown = () => hide();

	root.addEventListener('pointerover', onPointerOver);
	root.addEventListener('pointerout', onPointerOut);
	root.addEventListener('focusin', onFocusIn);
	root.addEventListener('focusout', onFocusOut);
	root.addEventListener('pointerdown', onPointerDown);

	return {
		hide,
		setTheme(next) {
			theme = next;
		},
		destroy() {
			hide();
			root.removeEventListener('pointerover', onPointerOver);
			root.removeEventListener('pointerout', onPointerOut);
			root.removeEventListener('focusin', onFocusIn);
			root.removeEventListener('focusout', onFocusOut);
			root.removeEventListener('pointerdown', onPointerDown);
		}
	};
}
