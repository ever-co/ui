import { type MarkColorInput, markHtml } from '../../mark/index.js';
import { type IntroHandle, startIntro } from '../intro-dom.js';
import { isGridKey, isTypeaheadKey, moveInSections, typeaheadIndex } from '../keyboard.js';
import {
	type BrowseItem,
	type LinkOverrides,
	resolveAddItem,
	resolveBrowseItem,
	resolveEntries,
	resolveYourApps,
	type SwitcherApp,
	type SwitcherContext,
	type SwitcherEntry,
	type SwitcherEnvironment,
	type YourApp
} from '../links.js';
import { createOpenController, type OpenState } from '../open-controller.js';
import { placePanel } from '../position.js';
import type { LauncherPrefs } from '../prefs.js';
import { resolveSections, type SwitcherSection } from '../sections.js';
import { SWITCHER_STRINGS_EN, type SwitcherStrings } from '../strings.js';
import { attrs, esc, ICON, nextBlockId, tileHtml } from './html.js';
import type { NavigateDetail } from './rail.js';

const CLOSE_ANIMATION_MS = 160;
const TILE_SIZE = 32;
const TILE_MARK_WEIGHT = 0.8;
const TILE_PICTURE_SIZE = 22;

export interface SwitcherOptions {
	/** The apps to list, in order: `EVER_APPS` on Ever's sites and apps, a deployment's own list elsewhere. */
	apps: ReadonlyArray<SwitcherApp>;
	/** The id of the site or app the person is in. */
	current?: string | undefined;
	/** `site` (default): a public website. `app`: inside an app. */
	context?: SwitcherContext | undefined;
	environment?: SwitcherEnvironment | undefined;
	links?: LinkOverrides;
	lines?: Readonly<Record<string, string | undefined>> | undefined;
	strings?: Partial<SwitcherStrings> | undefined;
	platformUrl?: string | null | undefined;
	organizationHandle?: string | null | undefined;
	settingsHref?: string | null | undefined;
	addHref?: string | undefined;
	/** On a site: where "Browse All Apps" leads (default: `/apps` on Ever's website). `false` leaves it out. */
	browseHref?: string | false | null | undefined;
	unlinked?: 'soon' | 'hide' | undefined;
	exclude?: ReadonlyArray<string> | undefined;
	/** In an app: the person's own apps, and what they hid, pinned and moved. */
	yourApps?: ReadonlyArray<YourApp> | null | undefined;
	prefs?: Pick<LauncherPrefs, 'hidden' | 'pinned' | 'order'> | null | undefined;
	/** The first-visit sequence. Default: on for `site`, and always off for `app`. */
	intro?: boolean | undefined;
	/** The area whose mouse movement ends it: an element or a selector. Default: the header the figure is in. */
	cancelZone?: Element | string | null | undefined;
	/** A selector for layers that may cover the list's place (a consent box): while one is there, it waits. */
	introDeferWhile?: string | null | undefined;
	theme?: 'light' | 'dark' | undefined;
	/** The header figure's size in pixels. Default 32. */
	markSize?: number | undefined;
	/** The header figure's colours, when the current app is not an Ever product. */
	mark?: MarkColorInput | undefined;
	/** A class on the figure button, and one on the popup. */
	className?: string | undefined;
	panelClassName?: string | undefined;
	/** Inline style for the popup: the place for `--ever-sw-*` properties when they are not on `:root`. */
	panelStyle?: string | undefined;
	/** Called before a link is followed. `event.preventDefault()` takes the navigation over. */
	onNavigate?: ((detail: NavigateDetail, event: MouseEvent) => void) | undefined;
	onOpenChange?: ((state: OpenState) => void) | undefined;
	idPrefix?: string | undefined;
}

interface Model {
	strings: SwitcherStrings;
	context: SwitcherContext;
	sections: SwitcherSection[];
	entries: SwitcherEntry[];
	add: { label: string; ariaLabel: string; href: string };
	browse: BrowseItem | null;
}

function resolve(options: SwitcherOptions): Model {
	const strings = { ...SWITCHER_STRINGS_EN, ...options.strings };
	const context = options.context ?? 'site';
	const shared = { current: options.current, strings };
	const ever = resolveEntries({
		apps: options.apps,
		context,
		environment: options.environment,
		links: options.links,
		lines: options.lines,
		unlinked: options.unlinked,
		exclude: options.exclude,
		...shared
	});
	const own = context === 'app' ? resolveYourApps(options.yourApps, shared) : [];
	const sections = resolveSections({ entries: [...ever, ...own], context, prefs: options.prefs, strings });
	const add = resolveAddItem({
		apps: options.apps,
		context,
		environment: options.environment,
		platformUrl: options.platformUrl,
		organizationHandle: options.organizationHandle,
		settingsHref: options.settingsHref,
		strings
	});
	return {
		strings,
		context,
		sections,
		entries: sections.flatMap((section) => section.entries),
		add: { label: add.label, ariaLabel: add.ariaLabel, href: options.addHref || add.href },
		browse: resolveBrowseItem({ apps: options.apps, context, environment: options.environment, browseHref: options.browseHref, strings })
	};
}

function markOf(options: SwitcherOptions, id: string): string {
	return markHtml({ app: options.current, ...options.mark, size: options.markSize ?? 32, theme: options.theme, id });
}

/**
 * The figure button as a string, for a server that draws the first paint. Put it inside the host element;
 * `mountSwitcher` takes it over as it is.
 */
export function triggerHtml(options: SwitcherOptions): string {
	const strings = { ...SWITCHER_STRINGS_EN, ...options.strings };
	const prefix = options.idPrefix ?? 'ever-sw';
	const button = attrs({
		type: 'button',
		class: options.className ? `ever-sw-trigger ${options.className}` : 'ever-sw-trigger',
		'aria-label': strings.triggerLabel,
		'aria-haspopup': 'dialog',
		'aria-expanded': 'false',
		'data-state': 'closed'
	});
	return `<button${button}>${markOf(options, `${prefix}-mark`)}</button>`;
}

function cellHtml(entry: SwitcherEntry, index: number, isActive: boolean, prefix: string): string {
	const link = attrs({
		class: 'ever-sw-cell',
		href: entry.href,
		role: entry.href ? null : 'link',
		'aria-disabled': entry.href ? null : 'true',
		'aria-current': entry.isCurrent ? 'page' : null,
		'aria-label': entry.ariaLabel,
		'data-state': entry.href ? null : entry.isCurrent ? 'current' : 'soon',
		'data-ever-sw-cell': index,
		'data-id': entry.id,
		tabindex: isActive ? 0 : -1
	});
	// In the page the order is name, line, chip: the order of the accessible name, so the words on screen are
	// found in it by a voice command. The spaces keep the words apart in that text.
	return (
		`<li class="ever-sw-item"><a${link}>` +
		tileHtml('ever-sw-tile', entry, TILE_SIZE, TILE_MARK_WEIGHT, TILE_PICTURE_SIZE, `${prefix}-m-${entry.id}`) +
		// One line, whatever its length: every row is the same height. The whole line is in the title.
		`<span class="ever-sw-text"><span class="ever-sw-name">${esc(entry.shortName)}</span> <span${attrs({ class: 'ever-sw-line', title: entry.line || null })}>${esc(entry.line)}</span> ` +
		`${entry.chipLabel ? `<span class="ever-sw-chip">${esc(entry.chipLabel)}</span>` : ''}` +
		// The check sits where a chip goes, at the right of the name, so the line keeps the row's whole width.
		`${entry.isCurrent ? ICON.check : ''}</span></a></li>`
	);
}

function panelHtml(model: Model, options: SwitcherOptions, prefix: string, activeIndex: number): string {
	const { strings } = model;
	let index = 0;
	const grids = model.sections
		.map((section) => {
			const headingId = section.title ? `${prefix}-${section.id}` : null;
			const heading = section.title ? `<div class="ever-sw-heading" id="${headingId}">${esc(section.title)}</div>` : '';
			const cells = section.entries
				.map((entry) => {
					const html = cellHtml(entry, index, index === activeIndex, prefix);
					index += 1;
					return html;
				})
				.join('');
			return `<div class="ever-sw-section" data-section="${section.id}">${heading}<ul${attrs({ class: 'ever-sw-grid', 'aria-labelledby': headingId, 'aria-label': headingId ? null : section.label })}>${cells}</ul></div>`;
		})
		.join('');
	const browse = model.browse
		? `<a class="ever-sw-browse" href="${esc(model.browse.href)}"><span>${esc(model.browse.label)}</span>${ICON.next}</a>`
		: '';
	const gear =
		model.context === 'app' && options.settingsHref
			? `<a${attrs({ class: 'ever-sw-gear', href: options.settingsHref, 'aria-label': strings.settings, title: strings.settings })}>${ICON.gear}</a>`
			: '';
	return (
		`<div class="ever-sw-title" aria-hidden="true">${esc(strings.title)}</div>` +
		`<div class="ever-sw-scroll"><nav class="ever-sw-body" aria-label="${esc(strings.listLabel)}">${grids}</nav>` +
		'<span class="ever-sw-cue ever-sw-cue-top" aria-hidden="true"></span>' +
		`<span class="ever-sw-cue ever-sw-cue-bottom" aria-hidden="true">${ICON.more}</span></div>` +
		`<div class="ever-sw-footer"><a${attrs({ class: 'ever-sw-add', href: model.add.href, 'aria-label': model.add.ariaLabel === model.add.label ? null : model.add.ariaLabel })}>${ICON.plus}<span>${esc(model.add.label)}</span></a>${browse}${gear}</div>`
	);
}

function prefersReducedMotion(): boolean {
	return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface SwitcherHandle {
	update(options: SwitcherOptions): void;
	/** Opens and pins the list, as a press on the figure does; `close` is Escape. */
	open(): void;
	close(): void;
	destroy(): void;
}

/**
 * The Ever app switcher without a framework: the turning figure inside `host`, and the list it opens at the end
 * of <body>. The same behaviour as the React component: hover with a mouse, a press pins, Escape and a press
 * outside close, arrows move in the list, and on a public site the first-visit sequence runs once per visitor.
 *
 * Needs `@ever-co/ui/styles.css`.
 */
export function mountSwitcher(host: HTMLElement, initial: SwitcherOptions): SwitcherHandle {
	const prefix = initial.idPrefix ?? nextBlockId('sw');
	const panelId = `${prefix}-panel`;
	let options = initial;
	let model = resolve(options);
	let state: OpenState = { open: false, reason: 'press' };
	let panel: HTMLDivElement | null = null;
	let activeIndex = Math.max(
		model.entries.findIndex((entry) => entry.isCurrent),
		0
	);
	let closeTimer: ReturnType<typeof setTimeout> | undefined;
	let frame = 0;
	let intro: IntroHandle | null = null;
	let drawnMark = '';

	const adopted = host.querySelector<HTMLButtonElement>(':scope > button.ever-sw-trigger');
	const trigger = adopted ?? document.createElement('button');
	if (!adopted) {
		trigger.type = 'button';
		host.append(trigger);
	}

	const controller = createOpenController((next) => onState(next));

	const cells = () => Array.from(panel?.querySelectorAll<HTMLElement>('[data-ever-sw-cell]') ?? []);
	const body = () => panel?.querySelector<HTMLElement>('.ever-sw-body') ?? null;

	const drawTrigger = () => {
		trigger.className = options.className ? `ever-sw-trigger ${options.className}` : 'ever-sw-trigger';
		trigger.setAttribute('aria-label', model.strings.triggerLabel);
		trigger.setAttribute('aria-haspopup', 'dialog');
		trigger.setAttribute('aria-expanded', String(state.open));
		trigger.setAttribute('data-state', state.open ? 'open' : 'closed');
		const mark = markOf(options, `${prefix}-mark`);
		// The figure is drawn again only when it changed: it keeps turning from where it was.
		if (mark !== drawnMark && !(adopted && drawnMark === '' && trigger.querySelector('svg.ever-mark') && sameFigure(trigger, options))) {
			trigger.innerHTML = mark;
		}
		drawnMark = mark;
	};

	// The scroll cue: a fade (and a small arrow at the bottom) on the edge that has more rows behind it.
	const updateCue = () => {
		const list = body();
		const scroll = list?.parentElement;
		if (!list || !scroll) {
			return;
		}
		scroll.toggleAttribute('data-more-above', list.scrollTop > 1);
		scroll.toggleAttribute('data-more-below', list.scrollTop + list.clientHeight < list.scrollHeight - 1);
	};

	// Under the figure, inside the window, as tall as the room below allows.
	const place = () => {
		if (!panel) {
			return;
		}
		const placement = placePanel(
			trigger.getBoundingClientRect(),
			{ width: document.documentElement.clientWidth, height: window.innerHeight },
			{ width: panel.offsetWidth, height: panel.offsetHeight }
		);
		panel.style.left = `${placement.left}px`;
		panel.style.top = `${placement.top}px`;
		panel.style.maxHeight = `${placement.maxHeight}px`;
		panel.style.transformOrigin = `${placement.originX}px ${placement.originY}px`;
		panel.style.visibility = placement.anchored ? '' : 'hidden';
		panel.setAttribute('data-side', placement.side);
		updateCue();
	};
	const schedulePlace = () => {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(place);
	};

	const focusCell = (index: number) => {
		const list = cells();
		const next = list[index];
		if (!next) {
			return;
		}
		activeIndex = index;
		for (const cell of list) {
			cell.tabIndex = cell === next ? 0 : -1;
		}
		next.focus();
	};

	const close = (returnFocus: boolean) => {
		if (returnFocus) {
			trigger.focus({ preventScroll: true });
		}
		controller.dismiss();
	};

	const isInside = (node: EventTarget | null) => node instanceof Node && (panel?.contains(node) || trigger.contains(node));

	const onDocumentPointerDown = (event: PointerEvent) => {
		if (isInside(event.target)) {
			return;
		}
		const hadFocus = panel?.contains(document.activeElement) ?? false;
		controller.dismiss();
		if (hadFocus) {
			// After the press has had its own effect on focus: only when it landed on nothing.
			setTimeout(() => {
				if (!document.activeElement || document.activeElement === document.body) {
					trigger.focus({ preventScroll: true });
				}
			}, 0);
		}
	};
	const onDocumentKeyDown = (event: KeyboardEvent) => {
		if (event.key === 'Escape') {
			close(isInside(document.activeElement) === true);
		}
	};

	const onPanelKeyDown = (event: KeyboardEvent) => {
		const list = cells();
		const inGrid = event.target instanceof Element && event.target.closest('.ever-sw-body') !== null;
		if (inGrid && isGridKey(event.key)) {
			event.preventDefault();
			// Every grid has the same columns: read them from the stylesheet, so a grid with one cell does not mislead.
			const grid = panel?.querySelector('.ever-sw-grid');
			const columns = grid ? getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length : 1;
			focusCell(
				moveInSections(
					event.key,
					Math.min(activeIndex, list.length - 1),
					model.sections.map((section) => section.entries.length),
					columns
				)
			);
			return;
		}
		if (inGrid && event.key === ' ') {
			// Space follows a link here as Enter does; on a cell that is not a link it does nothing.
			event.preventDefault();
			const cell = list[activeIndex];
			if (cell instanceof HTMLAnchorElement && cell.hasAttribute('href')) {
				cell.click();
			}
			return;
		}
		if (inGrid && isTypeaheadKey(event)) {
			const next = typeaheadIndex(
				event.key,
				activeIndex,
				model.entries.map((entry) => entry.shortName)
			);
			if (next !== activeIndex) {
				event.preventDefault();
				focusCell(next);
			}
			return;
		}
		if (event.key !== 'Tab' || !panel) {
			return;
		}
		// Tab walks grid → footer row → on, past the figure; Shift+Tab from the grid goes back to the figure.
		const stops = Array.from(panel.querySelectorAll<HTMLElement>('a[href], [tabindex="0"]')).filter((element) => element.tabIndex === 0);
		const position = stops.indexOf(document.activeElement as HTMLElement);
		if (event.shiftKey && position <= 0) {
			event.preventDefault();
			trigger.focus();
			return;
		}
		if (!event.shiftKey && position === stops.length - 1) {
			// Focus goes to the figure and the browser's own Tab then moves on from there: the page order holds.
			trigger.focus();
			close(false);
		}
	};

	const onPanelFocusIn = (event: FocusEvent) => {
		const cell = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-ever-sw-cell]') : null;
		if (cell) {
			activeIndex = Number(cell.getAttribute('data-ever-sw-cell'));
		}
	};

	const onPanelClick = (event: MouseEvent) => {
		const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a') : null;
		if (!link || !panel?.contains(link)) {
			return;
		}
		const href = link.getAttribute('href');
		if (!href) {
			event.preventDefault();
			return;
		}
		if (link.classList.contains('ever-sw-cell')) {
			const id = link.getAttribute('data-id') ?? '';
			const entry = model.entries.find((candidate) => candidate.id === id);
			options.onNavigate?.({ kind: 'app', href, id, ...(entry ? { entry } : {}) }, event);
		} else {
			const kind = link.classList.contains('ever-sw-gear') ? 'settings' : link.classList.contains('ever-sw-browse') ? 'browse' : 'add';
			options.onNavigate?.({ kind, href }, event);
		}
		controller.dismiss();
	};

	const drawPanel = () => {
		if (!panel) {
			return;
		}
		const scrollTop = body()?.scrollTop ?? 0;
		const hadFocus = panel.contains(document.activeElement);
		panel.className = options.panelClassName ? `ever-sw-panel ${options.panelClassName}` : 'ever-sw-panel';
		panel.setAttribute('aria-label', model.strings.title);
		panel.setAttribute('data-context', model.context);
		if (options.theme) {
			panel.setAttribute('data-theme', options.theme);
		} else {
			panel.removeAttribute('data-theme');
		}
		activeIndex = Math.min(activeIndex, Math.max(model.entries.length - 1, 0));
		panel.innerHTML = panelHtml(model, options, prefix, activeIndex);
		const list = body();
		if (list) {
			list.scrollTop = scrollTop;
			list.addEventListener('scroll', updateCue, { passive: true });
		}
		if (hadFocus) {
			cells()[activeIndex]?.focus();
		}
	};

	const removePanel = () => {
		clearTimeout(closeTimer);
		cancelAnimationFrame(frame);
		window.removeEventListener('resize', schedulePlace);
		window.removeEventListener('scroll', schedulePlace, true);
		panel?.remove();
		panel = null;
		trigger.removeAttribute('aria-controls');
	};

	const createPanel = () => {
		const element = document.createElement('div');
		element.id = panelId;
		element.setAttribute('role', 'dialog');
		if (options.panelStyle) {
			element.style.cssText = options.panelStyle;
		}
		element.style.left = '0px';
		element.style.top = '0px';
		element.style.visibility = 'hidden';
		element.addEventListener('pointerenter', (event) => controller.pointerEnter(event.pointerType));
		element.addEventListener('pointerleave', (event) => controller.pointerLeave(event.pointerType));
		element.addEventListener('keydown', onPanelKeyDown);
		element.addEventListener('focusin', onPanelFocusIn);
		element.addEventListener('click', onPanelClick);
		panel = element;
		// Each time the list opens, the app the person is in is where the keyboard starts.
		activeIndex = Math.max(
			model.entries.findIndex((entry) => entry.isCurrent),
			0
		);
		drawPanel();
		document.body.append(element);
		window.addEventListener('resize', schedulePlace);
		window.addEventListener('scroll', schedulePlace, { capture: true, passive: true });
	};

	function onState(next: OpenState) {
		state = next;
		trigger.setAttribute('aria-expanded', String(next.open));
		trigger.setAttribute('data-state', next.open ? 'open' : 'closed');
		if (next.open) {
			clearTimeout(closeTimer);
			if (!panel) {
				createPanel();
			}
			if (panel) {
				panel.setAttribute('data-state', 'open');
				trigger.setAttribute('aria-controls', panelId);
				place();
				document.addEventListener('pointerdown', onDocumentPointerDown, true);
				document.addEventListener('keydown', onDocumentKeyDown);
				if (next.reason !== 'intro') {
					// The visitor hovered or pressed: the drawn pointer goes, the list is theirs.
					intro?.taken();
				}
				// A press moves focus into the list; hover and the first-visit sequence never do.
				if (next.reason === 'press' && !panel.contains(document.activeElement)) {
					cells()[activeIndex]?.focus();
				}
			}
		} else {
			document.removeEventListener('pointerdown', onDocumentPointerDown, true);
			document.removeEventListener('keydown', onDocumentKeyDown);
			if (panel) {
				// The list stays in the page while it folds back into the figure, then leaves it.
				panel.setAttribute('data-state', 'closed');
				if (prefersReducedMotion()) {
					removePanel();
				} else {
					clearTimeout(closeTimer);
					closeTimer = setTimeout(removePanel, CLOSE_ANIMATION_MS);
				}
			}
		}
		options.onOpenChange?.(next);
	}

	const onTriggerClick = () => {
		const wasPinned = state.open && state.reason === 'press';
		controller.triggerClick();
		if (wasPinned) {
			trigger.focus({ preventScroll: true });
		}
	};
	const onTriggerKeyDown = (event: KeyboardEvent) => {
		if (event.key === 'ArrowDown' && !(state.open && state.reason === 'press')) {
			event.preventDefault();
			controller.triggerClick();
			return;
		}
		if (event.key === 'Tab' && !event.shiftKey && state.open) {
			// The list sits at the end of the page; Tab from the figure enters it all the same.
			const active = panel?.querySelector<HTMLElement>('[data-ever-sw-cell][tabindex="0"]');
			if (active) {
				event.preventDefault();
				active.focus();
			}
		}
	};
	const onTriggerEnter = (event: PointerEvent) => controller.pointerEnter(event.pointerType);
	const onTriggerLeave = (event: PointerEvent) => controller.pointerLeave(event.pointerType);

	// The first-visit sequence: public sites only, once per visitor, never in an app.
	const syncIntro = () => {
		const isOn = model.context === 'site' && options.intro !== false;
		if (isOn && !intro) {
			intro = startIntro({
				trigger,
				mark: () => trigger.querySelector('svg'),
				panel: () => panel,
				open: () => controller.showIntro(),
				close: () => controller.endIntro(),
				hasShown: () => controller.hasVisitorShown(),
				get cancelZone() {
					return options.cancelZone;
				},
				get deferWhile() {
					return options.introDeferWhile;
				}
			});
		} else if (!isOn && intro) {
			intro.dispose();
			intro = null;
		}
	};

	trigger.addEventListener('click', onTriggerClick);
	trigger.addEventListener('keydown', onTriggerKeyDown);
	trigger.addEventListener('pointerenter', onTriggerEnter);
	trigger.addEventListener('pointerleave', onTriggerLeave);
	drawTrigger();
	syncIntro();

	return {
		update(next) {
			options = next;
			model = resolve(options);
			drawTrigger();
			syncIntro();
			if (panel) {
				drawPanel();
				place();
			}
		},
		open() {
			if (!(state.open && state.reason === 'press')) {
				controller.triggerClick();
			}
		},
		close() {
			close(false);
		},
		destroy() {
			intro?.dispose();
			intro = null;
			controller.dispose();
			document.removeEventListener('pointerdown', onDocumentPointerDown, true);
			document.removeEventListener('keydown', onDocumentKeyDown);
			removePanel();
			trigger.removeEventListener('click', onTriggerClick);
			trigger.removeEventListener('keydown', onTriggerKeyDown);
			trigger.removeEventListener('pointerenter', onTriggerEnter);
			trigger.removeEventListener('pointerleave', onTriggerLeave);
			if (!adopted) {
				trigger.remove();
			}
		}
	};
}

/** True when a server-drawn figure already shows what the options ask for: it is left alone, still turning. */
function sameFigure(trigger: HTMLElement, options: SwitcherOptions): boolean {
	const mark = trigger.querySelector('svg.ever-mark');
	return (
		(mark?.getAttribute('data-app') ?? undefined) === options.current && Number(mark?.getAttribute('width')) === (options.markSize ?? 32)
	);
}
