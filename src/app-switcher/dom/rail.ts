import { isTypeaheadKey, typeaheadIndex } from '../keyboard.js';
import {
	type LinkOverrides,
	resolveAddItem,
	resolveEntries,
	resolveYourApps,
	type SwitcherApp,
	type SwitcherEntry,
	type SwitcherEnvironment,
	type YourApp
} from '../links.js';
import type { LauncherPrefs } from '../prefs.js';
import { listOf, resolveRailZones } from '../sections.js';
import { SWITCHER_STRINGS_EN, type SwitcherStrings } from '../strings.js';
import { attrs, esc, ICON, nextBlockId, tileContent } from './html.js';
import { attachTooltips, type TooltipsHandle } from './tooltip.js';

/** The figure on a rail tile (PLAN §2.5: 40 px tiles, 24 px figure) and the line weight that suits that size. */
/** A rail tile, the line weight of the figure on it, and a person's own picture on its tile. */
export const RAIL_TILE_SIZE = 40;
const RAIL_MARK_WEIGHT = 0.5;
export const RAIL_MARK_SIZE = 24;

/** What a pick in the rail, the popup or the settings blocks leads to. */
export interface NavigateDetail {
	/** `app`: an entry. `add`: the add item. `settings`: the gear. `browse`: "Browse All Apps" (sites). */
	kind: 'app' | 'add' | 'settings' | 'browse';
	href: string;
	/** The entry's id, for `app`. */
	id?: string;
	entry?: SwitcherEntry;
}

export interface RailOptions {
	/** The apps to list, in order. On Ever's own apps `EVER_APPS`; elsewhere the deployment's list. */
	apps: ReadonlyArray<SwitcherApp>;
	/** The id of the app the person is in: it sits on top with the active ring, and is not a link. */
	current?: string | undefined;
	environment?: SwitcherEnvironment | undefined;
	links?: LinkOverrides;
	lines?: Readonly<Record<string, string | undefined>> | undefined;
	strings?: Partial<SwitcherStrings> | undefined;
	/** The Ever Platform this deployment is connected to. Absent: self-hosted, on its own. */
	platformUrl?: string | null | undefined;
	organizationHandle?: string | null | undefined;
	/** The Apps settings page: the gear leads there. Without it the rail has no gear. */
	settingsHref?: string | null | undefined;
	/** Replaces where the add tile leads. */
	addHref?: string | undefined;
	unlinked?: 'soon' | 'hide' | undefined;
	exclude?: ReadonlyArray<string> | undefined;
	/** The person's own apps, after Ever's. */
	yourApps?: ReadonlyArray<YourApp> | null | undefined;
	/** What the person hid, pinned and moved. */
	prefs?: Pick<LauncherPrefs, 'hidden' | 'pinned' | 'order'> | null | undefined;
	theme?: 'light' | 'dark' | undefined;
	/** Called before a link is followed. `event.preventDefault()` takes the navigation over. */
	onNavigate?: ((detail: NavigateDetail, event: MouseEvent) => void) | undefined;
	/** A prefix for the ids inside, when the same markup is drawn on a server and in the browser. */
	idPrefix?: string | undefined;
}

interface TilePlace {
	index: number;
	isTabStop: boolean;
	isGroupStart: boolean;
	prefix: string;
	currentWord: string;
}

function tile(entry: SwitcherEntry, { index, isTabStop, isGroupStart, prefix, currentWord }: TilePlace): string {
	// The name is the name; the line is its description, read after it. The tooltip shows both to the eye.
	const describedBy = entry.line ? `${prefix}-d-${entry.id}` : null;
	let label = entry.name;
	if (entry.chipLabel) {
		label += `, ${entry.chipLabel}`;
	}
	if (entry.isCurrent) {
		label += `, ${currentWord}`;
	}
	const tile = tileContent(entry, RAIL_TILE_SIZE, RAIL_MARK_WEIGHT, RAIL_MARK_SIZE, `${prefix}-m-${entry.id}`);
	const link = attrs({
		class: 'ever-rail-tile',
		'data-tile': tile.kind,
		href: entry.href,
		role: entry.href ? null : 'link',
		'aria-disabled': entry.href ? null : 'true',
		'aria-current': entry.isCurrent ? 'page' : null,
		'aria-label': label,
		'aria-describedby': describedBy,
		'data-state': entry.href ? null : entry.isCurrent ? 'current' : 'soon',
		'data-ever-rail-item': index,
		'data-id': entry.id,
		tabindex: isTabStop ? 0 : -1,
		'data-tip-title': entry.name,
		'data-tip-line': entry.line || null,
		'data-tip-chip': entry.chipLabel ?? null
	});
	const description = describedBy ? `<span hidden id="${esc(describedBy)}">${esc(entry.line)}</span>` : '';
	return `<li class="ever-rail-item"${isGroupStart ? ' data-group-start' : ''}><a${link}>${tile.html}</a>${description}</li>`;
}

interface RailModel {
	top: SwitcherEntry[];
	rest: SwitcherEntry[];
	html: string;
}

function build(options: RailOptions, prefix: string): RailModel {
	const strings = { ...SWITCHER_STRINGS_EN, ...options.strings };
	const shared = { current: options.current, strings };
	const entries = [
		...resolveEntries({
			apps: options.apps,
			context: 'app',
			environment: options.environment,
			links: options.links,
			lines: options.lines,
			unlinked: options.unlinked,
			exclude: options.exclude,
			...shared
		}),
		...resolveYourApps(options.yourApps, shared)
	];
	const { top, rest } = resolveRailZones(entries, options.prefs);
	const add = resolveAddItem({
		apps: options.apps,
		context: 'app',
		environment: options.environment,
		platformUrl: options.platformUrl,
		organizationHandle: options.organizationHandle,
		settingsHref: options.settingsHref,
		strings
	});
	const addHref = options.addHref || add.href;
	// A divider where a list starts: Ever's second list, and the person's own apps.
	const startsList = (index: number) => index > 0 && listOf(rest[index] as SwitcherEntry) !== listOf(rest[index - 1] as SwitcherEntry);
	const place = (index: number, isGroupStart: boolean): TilePlace => ({
		index,
		// One tab stop for each zone: its first tile, until the person moves in it.
		isTabStop: index === 0 || index === top.length,
		isGroupStart,
		prefix,
		currentWord: strings.current
	});
	const topHtml = top.length
		? `<ul class="ever-rail-top">${top.map((entry, index) => tile(entry, place(index, false))).join('')}</ul>`
		: '';
	const restHtml = rest.map((entry, index) => tile(entry, place(top.length + index, startsList(index)))).join('');
	const gear = options.settingsHref
		? `<a${attrs({ class: 'ever-rail-tile ever-rail-gear', href: options.settingsHref, 'aria-label': strings.settings, 'data-tip-title': strings.settings, 'data-ever-rail-kind': 'settings' })}>${ICON.gear}</a>`
		: '';
	const html =
		`<nav class="ever-rail-nav" aria-label="${esc(strings.listLabel)}">` +
		topHtml +
		`<div class="ever-rail-scroll"><ul class="ever-rail-list">${restHtml}</ul><span class="ever-rail-thumb" aria-hidden="true"></span></div>` +
		`<div class="ever-rail-bottom"><a${attrs({ class: 'ever-rail-tile ever-rail-add', href: addHref, 'aria-label': add.ariaLabel, 'data-tip-title': strings.addHere, 'data-ever-rail-kind': 'add' })}>${ICON.plus}</a>${gear}</div>` +
		'</nav>';
	return { top, rest, html };
}

/** The rail's markup as a string: what `mountRail` draws, for a server that renders the first paint. */
export function railHtml(options: RailOptions): string {
	return build(options, options.idPrefix ?? 'ever-rail').html;
}

export interface RailHandle {
	/** Draws the rail again when something it shows changed. */
	update(options: RailOptions): void;
	destroy(): void;
}

/**
 * The vertical bar (PLAN §2.5) inside `host`: a 56 px column of tiles in three zones. On top the app the person
 * is in and what they pinned; in the middle the rest, which scrolls (wheel, touch, arrow keys) and fades at an
 * edge that has more behind it; at the bottom, always in view, the add tile and the gear. Every tile has a
 * tooltip with the full name and the line. The tiles are one tab stop: Up, Down, Home, End and letters move in it.
 *
 * Needs `@ever-co/ui/app-switcher/rail.css`. The host element decides the height (give it the full height of the
 * app's shell).
 */
export function mountRail(host: HTMLElement, initial: RailOptions): RailHandle {
	const prefix = initial.idPrefix ?? nextBlockId('rail');
	let options = initial;
	let model = build(options, prefix);
	let drawn = '';
	let tooltips: TooltipsHandle | null = null;
	let observer: ResizeObserver | null = null;

	const items = () => Array.from(host.querySelectorAll<HTMLElement>('[data-ever-rail-item]'));
	// The tile that Tab lands on in each zone: the one the person was on last. Kept by id across redraws.
	const stops: { top?: string; list?: string } = {};
	const zoneOf = (item: Element) => item.closest('.ever-rail-top, .ever-rail-list');
	const makeStop = (item: HTMLElement) => {
		const zone = zoneOf(item);
		if (!zone) {
			return;
		}
		for (const other of zone.querySelectorAll<HTMLElement>('[data-ever-rail-item]')) {
			other.tabIndex = other === item ? 0 : -1;
		}
		stops[zone.classList.contains('ever-rail-top') ? 'top' : 'list'] = item.getAttribute('data-id') ?? '';
	};
	const scroller = () => host.querySelector<HTMLElement>('.ever-rail-list');

	// The fades and the thin thumb: only on an edge that has more behind it, and only when the list overflows.
	const updateCue = () => {
		const list = scroller();
		const frame = list?.parentElement;
		const thumb = frame?.querySelector<HTMLElement>('.ever-rail-thumb');
		if (!list || !frame || !thumb) {
			return;
		}
		const overflow = list.scrollHeight - list.clientHeight;
		frame.toggleAttribute('data-more-above', list.scrollTop > 1);
		frame.toggleAttribute('data-more-below', list.scrollTop < overflow - 1);
		frame.toggleAttribute('data-scrolls', overflow > 1);
		if (overflow > 1) {
			const size = Math.max(24, (list.clientHeight * list.clientHeight) / list.scrollHeight);
			thumb.style.height = `${size}px`;
			thumb.style.transform = `translateY(${(list.scrollTop / overflow) * (list.clientHeight - size)}px)`;
		}
	};

	const draw = () => {
		if (model.html === drawn) {
			return;
		}
		const focused = host.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
		const focusedId = focused?.getAttribute('data-id');
		const focusedKind = focused?.getAttribute('data-ever-rail-kind');
		const scrollTop = scroller()?.scrollTop ?? 0;
		tooltips?.hide();
		host.innerHTML = model.html;
		drawn = model.html;
		const list = scroller();
		if (list) {
			list.scrollTop = scrollTop;
			list.addEventListener('scroll', updateCue, { passive: true });
			observer?.disconnect();
			if (typeof ResizeObserver === 'function') {
				observer = new ResizeObserver(updateCue);
				observer.observe(list);
			}
		}
		for (const id of [stops.top, stops.list]) {
			const item = id ? host.querySelector<HTMLElement>(`[data-ever-rail-item][data-id="${CSS.escape(id)}"]`) : null;
			if (item) {
				makeStop(item);
			}
		}
		// Focus stays where it was: on the same app's tile, or on the add tile or the gear.
		const again = focusedId
			? host.querySelector<HTMLElement>(`[data-id="${CSS.escape(focusedId)}"]`)
			: focusedKind
				? host.querySelector<HTMLElement>(`[data-ever-rail-kind="${focusedKind}"]`)
				: null;
		again?.focus({ preventScroll: true });
		updateCue();
	};

	const focusItem = (index: number) => {
		const list = items();
		const next = list[index];
		if (!next) {
			return;
		}
		makeStop(next);
		next.focus();
		// The fade covers 8 px of an edge: the focused tile is brought clear of it.
		next.scrollIntoView({ block: 'nearest' });
	};

	const onKeyDown = (event: KeyboardEvent) => {
		const active = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-ever-rail-item]') : null;
		if (!active) {
			return;
		}
		const list = items();
		const index = list.indexOf(active);
		const last = list.length - 1;
		let next = index;
		if (event.key === 'ArrowDown') {
			next = Math.min(index + 1, last);
		} else if (event.key === 'ArrowUp') {
			next = Math.max(index - 1, 0);
		} else if (event.key === 'Home') {
			next = 0;
		} else if (event.key === 'End') {
			next = last;
		} else if (event.key === ' ') {
			// Space follows a link here as Enter does.
			event.preventDefault();
			if (active.hasAttribute('href')) {
				active.click();
			}
			return;
		} else if (isTypeaheadKey(event)) {
			next = typeaheadIndex(
				event.key,
				index,
				[...model.top, ...model.rest].map((entry) => entry.shortName)
			);
			if (next === index) {
				return;
			}
		} else {
			return;
		}
		event.preventDefault();
		focusItem(next);
	};

	const onFocusIn = (event: FocusEvent) => {
		const active = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-ever-rail-item]') : null;
		if (active) {
			makeStop(active);
		}
	};

	const onClick = (event: MouseEvent) => {
		const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a.ever-rail-tile') : null;
		if (!link || !host.contains(link)) {
			return;
		}
		const href = link.getAttribute('href');
		if (!href) {
			// The app the person is in, or one that has no address here: nothing to follow.
			event.preventDefault();
			return;
		}
		tooltips?.hide();
		const kind = link.getAttribute('data-ever-rail-kind');
		if (kind === 'add' || kind === 'settings') {
			options.onNavigate?.({ kind, href }, event);
			return;
		}
		const id = link.getAttribute('data-id') ?? '';
		const entry = [...model.top, ...model.rest].find((candidate) => candidate.id === id);
		options.onNavigate?.({ kind: 'app', href, id, ...(entry ? { entry } : {}) }, event);
	};

	const applyTheme = () => {
		host.classList.add('ever-rail');
		if (options.theme) {
			host.setAttribute('data-theme', options.theme);
		} else {
			host.removeAttribute('data-theme');
		}
		tooltips?.setTheme(options.theme);
	};

	host.addEventListener('keydown', onKeyDown);
	host.addEventListener('focusin', onFocusIn);
	host.addEventListener('click', onClick);
	window.addEventListener('resize', updateCue);
	tooltips = attachTooltips(host, { theme: options.theme });
	applyTheme();
	draw();

	return {
		update(next) {
			options = next;
			model = build(options, prefix);
			applyTheme();
			draw();
		},
		destroy() {
			tooltips?.destroy();
			tooltips = null;
			observer?.disconnect();
			host.removeEventListener('keydown', onKeyDown);
			host.removeEventListener('focusin', onFocusIn);
			host.removeEventListener('click', onClick);
			window.removeEventListener('resize', updateCue);
		}
	};
}
