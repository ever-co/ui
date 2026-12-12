import {
	type LinkOverrides,
	resolveAddItem,
	resolveEntries,
	resolveYourApps,
	SETTINGS_ADD_ANCHOR,
	type SwitcherApp,
	type SwitcherEntry,
	type SwitcherEnvironment,
	safeAddress,
	siteLink,
	type YourApp
} from '../links.js';
import { EMPTY_PREFS, hasPrefs, type LauncherPlacement, type LauncherPrefs } from '../prefs.js';
import type { PrefsChange, PrefsStatus } from '../prefs-session.js';
import {
	moveEntry,
	moveEntryBy,
	PIN_LIMIT,
	resetPrefs,
	type SettingsRow,
	setHidden,
	setPinned,
	setPlacement,
	settingsRows
} from '../settings.js';
import { fillString, SETTINGS_STRINGS_EN, type SettingsStrings } from '../settings-strings.js';
import { SWITCHER_STRINGS_EN, type SwitcherStrings } from '../strings.js';
import { attrs, esc, SETTINGS_ICON as ICON, ICON as LIST_ICON, nextBlockId, tileHtml } from './html.js';
import type { NavigateDetail } from './rail.js';

const ROW_TILE_SIZE = 32;
const DRAWER_TILE_SIZE = 40;
const MARK_WEIGHT = 0.8;
const EDGE_SCROLL_ZONE = 48;
const EDGE_SCROLL_STEP = 12;

/** The blocks of the Apps settings page (PLAN §2.8), in the order they are drawn. */
export type SettingsPart = 'list' | 'placement' | 'add' | 'reset';

export const SETTINGS_PARTS: ReadonlyArray<SettingsPart> = ['list', 'placement', 'add', 'reset'];

/** What the person did, told with every change. */
export interface SettingsChange {
	kind: 'show' | 'pin' | 'move' | 'placement' | 'reset';
	id?: string;
}

export interface SettingsOptions {
	/** The apps to list, in order: `EVER_APPS` in Ever's apps, a deployment's own list elsewhere. */
	apps: ReadonlyArray<SwitcherApp>;
	/** The id of the app the person is in. It cannot be hidden. */
	current?: string | undefined;
	environment?: SwitcherEnvironment | undefined;
	links?: LinkOverrides;
	lines?: Readonly<Record<string, string | undefined>> | undefined;
	/** The switcher's own strings (chips, section names) and the settings page's. */
	strings?: Partial<SwitcherStrings> | undefined;
	settingsStrings?: Partial<SettingsStrings> | undefined;
	platformUrl?: string | null | undefined;
	organizationHandle?: string | null | undefined;
	/** Where "Add an app" leads. Default: Ever Platform's add page when `platformUrl` is set. */
	addHref?: string | undefined;
	unlinked?: 'soon' | 'hide' | undefined;
	exclude?: ReadonlyArray<string> | undefined;
	yourApps?: ReadonlyArray<YourApp> | null | undefined;
	/** The person's set, as the store gave it. */
	prefs?: LauncherPrefs | null | undefined;
	/** `offline` shows a note that changes stay in this browser for now. */
	status?: PrefsStatus | undefined;
	/** The places this app can show the switcher in. With fewer than two, "Where it shows" is not drawn. */
	placements?: ReadonlyArray<LauncherPlacement> | undefined;
	/** The place it has until the person chooses. Default: the first of `placements`. */
	defaultPlacement?: LauncherPlacement | undefined;
	/** The docs page on how apps are created. Without it the link is not drawn. */
	docsHref?: string | null | undefined;
	/** Translated `about` texts by app id. English from the catalog where one is missing. */
	about?: Readonly<Record<string, string | undefined>> | undefined;
	/** Which blocks to draw. Default: all four. */
	parts?: ReadonlyArray<SettingsPart> | undefined;
	/** The level of the blocks' headings. Default 2 (the page's own title is level 1). */
	headingLevel?: number | undefined;
	theme?: 'light' | 'dark' | undefined;
	/** The person changed something: store it (`session.update(change)`), then pass the new `prefs`. */
	onChange?: ((change: PrefsChange, what: SettingsChange) => void) | undefined;
	/** The person asked for the default and confirmed (`session.reset()`). */
	onReset?: (() => void) | undefined;
	/** Called before "Add an app" or "Open app" is followed. Without an add address it is the only thing that happens. */
	onNavigate?: ((detail: NavigateDetail, event: MouseEvent) => void) | undefined;
	idPrefix?: string | undefined;
}

interface Model {
	strings: SwitcherStrings;
	text: SettingsStrings;
	entries: SwitcherEntry[];
	rows: SettingsRow[];
	prefs: LauncherPrefs;
	placements: LauncherPlacement[];
	placement: LauncherPlacement | undefined;
	add: { href: string | undefined; isPlatform: boolean };
	parts: ReadonlyArray<SettingsPart>;
	level: number;
}

function resolve(options: SettingsOptions): Model {
	const strings = { ...SWITCHER_STRINGS_EN, ...options.strings };
	const text = { ...SETTINGS_STRINGS_EN, ...options.settingsStrings };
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
	const prefs = options.prefs ?? EMPTY_PREFS;
	const placements = [...new Set(options.placements ?? [])];
	const add = resolveAddItem({
		apps: options.apps,
		context: 'app',
		environment: options.environment,
		platformUrl: options.platformUrl,
		organizationHandle: options.organizationHandle,
		strings
	});
	// On its own, the switcher's add item leads to this very block: here the host gives the address or handles the press.
	const addHref = safeAddress(options.addHref) ?? (add.target === 'platform' ? add.href : undefined);
	return {
		strings,
		text,
		entries,
		rows: settingsRows(entries, prefs),
		prefs,
		placements,
		placement:
			placements.length > 1
				? prefs.placement && placements.includes(prefs.placement)
					? prefs.placement
					: (options.defaultPlacement ?? placements[0])
				: undefined,
		add: { href: addHref, isPlatform: add.target === 'platform' },
		parts: options.parts ?? SETTINGS_PARTS,
		level: Math.min(Math.max(Math.round(options.headingLevel ?? 2), 1), 5)
	};
}

const heading = (level: number, id: string, className: string, title: string) =>
	`<h${level} class="${className}" id="${id}">${esc(title)}</h${level}>`;

function rowHtml(row: SettingsRow, model: Model, prefix: string): string {
	const { entry } = row;
	const { text } = model;
	const named = (template: string) => fillString(template, { name: entry.name, count: PIN_LIMIT });
	const pinReason = row.isHidden ? `${prefix}-pin-hidden` : `${prefix}-pin-limit`;
	const grip = attrs({
		type: 'button',
		class: 'ever-set-grip',
		'data-act': 'grip',
		'data-key': `grip:${entry.id}`,
		'aria-label': named(text.reorderName),
		'aria-describedby': `${prefix}-grip-hint`
	});
	const pin = attrs({
		type: 'button',
		class: 'ever-set-pin',
		'data-act': 'pin',
		'data-key': `pin:${entry.id}`,
		'aria-pressed': String(row.isPinned),
		'aria-label': named(text.pinName),
		'aria-disabled': row.canPin ? null : 'true',
		'aria-describedby': row.canPin ? null : pinReason
	});
	const show = attrs({
		type: 'button',
		role: 'switch',
		class: 'ever-set-switch',
		'data-act': 'show',
		'data-key': `show:${entry.id}`,
		'aria-checked': String(!row.isHidden),
		'aria-label': named(text.showName),
		'aria-disabled': row.canHide ? null : 'true',
		'aria-describedby': row.canHide ? null : `${prefix}-show-current`
	});
	const move = (direction: 'up' | 'down', isPossible: boolean) =>
		`<button${attrs({
			type: 'button',
			class: 'ever-set-move',
			'data-act': direction,
			'data-key': `${direction}:${entry.id}`,
			'aria-label': named(direction === 'up' ? text.moveUpName : text.moveDownName),
			'aria-disabled': isPossible ? null : 'true'
		})}>${ICON[direction]}</button>`;
	const details = attrs({
		type: 'button',
		class: 'ever-set-details',
		'data-act': 'details',
		'data-key': `details:${entry.id}`,
		'aria-label': named(text.detailsName),
		'aria-haspopup': 'dialog'
	});
	const note = entry.isCurrent
		? `<span class="ever-set-here">${esc(text.youAreHere)}</span>`
		: entry.chipLabel
			? `<span class="ever-set-chip">${esc(entry.chipLabel)}</span>`
			: '';
	return (
		`<li${attrs({ class: 'ever-set-row', 'data-id': entry.id, 'data-hidden': row.isHidden })}>` +
		`<button${grip}>${ICON.grip}</button>` +
		tileHtml('ever-set-tile', entry, ROW_TILE_SIZE, MARK_WEIGHT, ROW_TILE_SIZE, `${prefix}-m-${entry.id}`) +
		`<span class="ever-set-text"><span class="ever-set-name">${esc(entry.name)}</span> ${note} <span class="ever-set-line">${esc(entry.line)}</span></span>` +
		'<span class="ever-set-controls">' +
		`<button${pin}>${ICON.pin}<span>${esc(text.pin)}</span></button>` +
		`<button${show}><span class="ever-set-track" aria-hidden="true"><span class="ever-set-knob"></span></span><span>${esc(text.show)}</span></button>` +
		`${move('up', row.canMoveUp)}${move('down', row.canMoveDown)}` +
		`<button${details}>${esc(text.details)}</button>` +
		'</span></li>'
	);
}

function listHtml(model: Model, options: SettingsOptions, prefix: string): string {
	const { text, strings, level } = model;
	const groups = (['ever', 'more', 'yours'] as const)
		.map((group) => ({ group, rows: model.rows.filter((row) => row.list === group) }))
		.filter(({ rows }) => rows.length > 0);
	// Ever's second list sits under the first one, behind a divider: it has no heading of its own.
	const titled = groups.filter(({ group }) => group !== 'more');
	const lists = groups
		.map(({ group, rows }) => {
			const titleId = `${prefix}-g-${group}`;
			// One group needs no heading of its own: the block's title names the list.
			if (group === 'more') {
				return `<ul${attrs({ class: 'ever-set-list', 'data-group': group, 'aria-label': strings.moreApps })}>${rows.map((row) => rowHtml(row, model, prefix)).join('')}</ul>`;
			}
			const title =
				titled.length > 1 ? heading(level + 1, titleId, 'ever-set-group', group === 'ever' ? strings.everApps : strings.yourApps) : '';
			const label = titled.length > 1 ? titleId : `${prefix}-list-title`;
			return `${title}<ul${attrs({ class: 'ever-set-list', 'data-group': group, 'aria-labelledby': label })}>${rows.map((row) => rowHtml(row, model, prefix)).join('')}</ul>`;
		})
		.join('');
	const hints =
		`<p hidden id="${prefix}-grip-hint">${esc(text.reorderHint)}</p>` +
		`<p hidden id="${prefix}-show-current">${esc(text.showCurrent)}</p>` +
		`<p hidden id="${prefix}-pin-hidden">${esc(text.pinHidden)}</p>` +
		`<p hidden id="${prefix}-pin-limit">${esc(fillString(text.pinLimit, { count: PIN_LIMIT }))}</p>`;
	const offline = options.status === 'offline' ? `<p class="ever-set-note">${esc(text.offline)}</p>` : '';
	return (
		`<section class="ever-set-section" data-part="list" aria-labelledby="${prefix}-list-title">` +
		`${heading(level, `${prefix}-list-title`, 'ever-set-title', text.listTitle)}<p class="ever-set-help">${esc(text.listHelp)}</p>${offline}${lists}${hints}</section>`
	);
}

const PLACE_TEXT: Record<LauncherPlacement, [keyof SettingsStrings, keyof SettingsStrings]> = {
	sidebar: ['placementSidebar', 'placementSidebarLine'],
	header: ['placementHeader', 'placementHeaderLine'],
	rail: ['placementRail', 'placementRailLine']
};

function placementHtml(model: Model, prefix: string): string {
	if (model.placements.length < 2) {
		return '';
	}
	const { text, level } = model;
	const choices = model.placements
		.map((placement) => {
			const [name, line] = PLACE_TEXT[placement];
			const input = attrs({
				type: 'radio',
				class: 'ever-set-radio',
				name: `${prefix}-place`,
				value: placement,
				checked: placement === model.placement,
				'data-key': `place:${placement}`
			});
			return `<label class="ever-set-place"><input${input}><span class="ever-set-place-text"><span class="ever-set-place-name">${esc(text[name])}</span> <span class="ever-set-place-line">${esc(text[line])}</span></span></label>`;
		})
		.join('');
	return (
		`<section class="ever-set-section" data-part="placement" aria-labelledby="${prefix}-place-title">` +
		`${heading(level, `${prefix}-place-title`, 'ever-set-title', text.placementTitle)}<p class="ever-set-help" id="${prefix}-place-help">${esc(text.placementHelp)}</p>` +
		`<div class="ever-set-places" role="radiogroup" aria-labelledby="${prefix}-place-title" aria-describedby="${prefix}-place-help">${choices}</div></section>`
	);
}

function addHtml(model: Model, options: SettingsOptions, prefix: string): string {
	const { text, level } = model;
	const label = `${LIST_ICON.plus}<span>${esc(text.addButton)}</span>`;
	// With an address it is a link; on its own, without one, the host opens its own form when told of the press.
	const add = model.add.href
		? `<a${attrs({ class: 'ever-set-button', href: model.add.href, 'data-act': 'add', 'data-key': 'add' })}>${label}</a>`
		: `<button${attrs({ type: 'button', class: 'ever-set-button', 'data-act': 'add', 'data-key': 'add' })}>${label}</button>`;
	const docsHref = safeAddress(options.docsHref);
	const docs = docsHref ? `<a${attrs({ class: 'ever-set-link', href: docsHref, 'data-key': 'docs' })}>${esc(text.docsLink)}</a>` : '';
	return (
		`<section class="ever-set-section" data-part="add" id="${SETTINGS_ADD_ANCHOR.slice(1)}" aria-labelledby="${prefix}-add-title">` +
		`${heading(level, `${prefix}-add-title`, 'ever-set-title', text.addTitle)}<p class="ever-set-help">${esc(model.add.isPlatform ? text.addTextPlatform : text.addTextHere)}</p>` +
		`<p class="ever-set-actions">${add}${docs}</p></section>`
	);
}

function resetHtml(model: Model, prefix: string, isConfirming: boolean): string {
	const { text, level } = model;
	const canReset = hasPrefs(model.prefs);
	const actions = isConfirming
		? `<span class="ever-set-confirm" id="${prefix}-reset-ask">${esc(text.resetConfirm)}</span>` +
			`<button${attrs({ type: 'button', class: 'ever-set-button', 'data-act': 'reset-yes', 'data-key': 'reset-yes', 'aria-describedby': `${prefix}-reset-ask` })}>${esc(text.resetYes)}</button>` +
			`<button${attrs({ type: 'button', class: 'ever-set-button ever-set-quiet', 'data-act': 'reset-no', 'data-key': 'reset-no' })}>${esc(text.resetNo)}</button>`
		: `<button${attrs({ type: 'button', class: 'ever-set-button', 'data-act': 'reset', 'data-key': 'reset', 'aria-disabled': canReset ? null : 'true' })}>${esc(text.resetButton)}</button>`;
	return (
		`<section class="ever-set-section" data-part="reset" aria-labelledby="${prefix}-reset-title">` +
		`${heading(level, `${prefix}-reset-title`, 'ever-set-title', text.resetTitle)}<p class="ever-set-help">${esc(text.resetHelp)}</p>` +
		`<p class="ever-set-actions">${actions}</p></section>`
	);
}

function bodyHtml(model: Model, options: SettingsOptions, prefix: string, isConfirming: boolean): string {
	return model.parts
		.map((part) =>
			part === 'list'
				? listHtml(model, options, prefix)
				: part === 'placement'
					? placementHtml(model, prefix)
					: part === 'add'
						? addHtml(model, options, prefix)
						: resetHtml(model, prefix, isConfirming)
		)
		.join('');
}

function drawerHtml(entry: SwitcherEntry, model: Model, options: SettingsOptions, prefix: string): string {
	const { text } = model;
	const app = entry.group === 'ever' ? options.apps.find((candidate) => candidate.id === entry.id) : undefined;
	const own = entry.group === 'yours' ? options.yourApps?.find((candidate) => candidate.id === entry.id) : undefined;
	const about = options.about?.[entry.id] ?? app?.about ?? own?.about ?? '';
	const status = entry.isCurrent
		? text.youAreHere
		: (entry.chipLabel ??
			(app ? (app.status === 'beta' ? text.statusBeta : app.status === 'soon' ? text.statusSoon : text.statusLive) : ''));
	const site = app ? siteLink(app, options.environment ?? 'prod') : undefined;
	const open = entry.href
		? `<a${attrs({ class: 'ever-set-button', href: entry.href, 'data-act': 'open', 'data-id': entry.id })}>${esc(text.openApp)}</a>`
		: '';
	const website = site && site !== entry.href ? `<a${attrs({ class: 'ever-set-link', href: site })}>${esc(text.website)}</a>` : '';
	return (
		'<div class="ever-set-drawer-head">' +
		tileHtml('ever-set-tile', entry, DRAWER_TILE_SIZE, 0.5, DRAWER_TILE_SIZE, `${prefix}-d-${entry.id}`) +
		`<div class="ever-set-drawer-names"><h2 class="ever-set-drawer-title" id="${prefix}-drawer-title">${esc(entry.name)}</h2><p class="ever-set-line">${esc(entry.line)}</p></div>` +
		`<button${attrs({ type: 'button', class: 'ever-set-close', 'data-act': 'close', 'aria-label': text.close })}>${ICON.close}</button></div>` +
		`${about ? `<p class="ever-set-about">${esc(about)}</p>` : ''}` +
		`${status ? `<p class="ever-set-status"><span class="ever-set-status-name">${esc(text.status)}</span> <span class="ever-set-chip">${esc(status)}</span></p>` : ''}` +
		`${open || website ? `<p class="ever-set-actions">${open}${website}</p>` : ''}`
	);
}

function shellHtml(body: string, prefix: string): string {
	return (
		`<div class="ever-set-body">${body}</div>` +
		`<dialog class="ever-set-drawer" aria-labelledby="${prefix}-drawer-title"></dialog>` +
		'<div class="ever-set-live" role="status" aria-live="polite"></div>'
	);
}

/** The blocks as a string, for a server that draws the first paint. `mountSettings` takes it over as it is. */
export function settingsHtml(options: SettingsOptions): string {
	const prefix = options.idPrefix ?? 'ever-set';
	return shellHtml(bodyHtml(resolve(options), options, prefix, false), prefix);
}

export interface SettingsHandle {
	update(options: SettingsOptions): void;
	destroy(): void;
}

/** The nearest ancestor that scrolls, or null when the page itself does. */
function scrollParent(element: HTMLElement): HTMLElement | null {
	for (let node = element.parentElement; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
		const overflow = getComputedStyle(node).overflowY;
		if ((overflow === 'auto' || overflow === 'scroll') && node.scrollHeight > node.clientHeight) {
			return node;
		}
	}
	return null;
}

/**
 * The Apps settings blocks without a framework: "Your switcher" (show, pin, reorder by drag, by buttons and by
 * the arrow keys, details), "Where it shows", "Add an app" and "Reset to default". It draws what `prefs` says
 * and reports every change through `onChange`; the host stores it and passes the new `prefs` back with `update`.
 *
 * Needs `@ever-co/ui/app-switcher/settings.css` (or `@ever-co/ui/app.css`).
 */
export function mountSettings(host: HTMLElement, initial: SettingsOptions): SettingsHandle {
	const prefix = initial.idPrefix ?? nextBlockId('set');
	let options = initial;
	let model = resolve(options);
	let isConfirming = false;
	let drawn = '';
	let isDragging = false;
	let isStale = false;
	let endDrag: ((isCommitted: boolean) => void) | null = null;

	host.classList.add('ever-set');
	if (!host.querySelector(':scope > .ever-set-body')) {
		host.innerHTML = shellHtml('', prefix);
	} else {
		// Markup from a server: what it shows is what the same options draw here.
		drawn = host.querySelector(':scope > .ever-set-body')?.innerHTML ?? '';
	}
	const body = host.querySelector(':scope > .ever-set-body') as HTMLElement;
	const drawer = host.querySelector(':scope > .ever-set-drawer') as HTMLDialogElement;
	const live = host.querySelector(':scope > .ever-set-live') as HTMLElement;

	const announce = (message: string) => {
		// The same words twice in a row are still read: the region is emptied first.
		live.textContent = '';
		requestAnimationFrame(() => {
			live.textContent = message;
		});
	};

	const draw = (focusKey?: string) => {
		if (isDragging) {
			isStale = true;
			return;
		}
		if (options.theme) {
			host.setAttribute('data-theme', options.theme);
		} else {
			host.removeAttribute('data-theme');
		}
		const html = bodyHtml(model, options, prefix, isConfirming);
		if (html !== drawn) {
			const active = document.activeElement;
			const key = focusKey ?? (active instanceof HTMLElement && body.contains(active) ? active.getAttribute('data-key') : null);
			body.innerHTML = html;
			drawn = html;
			if (key) {
				body.querySelector<HTMLElement>(`[data-key="${key.replace(/["\\]/g, '\\$&')}"]`)?.focus({ preventScroll: true });
			}
		} else if (focusKey) {
			body.querySelector<HTMLElement>(`[data-key="${focusKey}"]`)?.focus({ preventScroll: true });
		}
	};

	const change = (make: PrefsChange, what: SettingsChange) => options.onChange?.(make, what);
	const rowOf = (id: string) => model.rows.find((row) => row.entry.id === id);

	const announceMove = (id: string, position: number) => {
		const row = rowOf(id);
		if (row) {
			announce(fillString(model.text.moved, { name: row.entry.name, position, count: row.groupSize }));
		}
	};

	const moveBy = (id: string, delta: number) => {
		const row = rowOf(id);
		if (!row || (delta < 0 ? !row.canMoveUp : !row.canMoveDown)) {
			return;
		}
		const { entries } = model;
		announceMove(id, row.position + delta);
		change((prefs) => moveEntryBy(prefs, id, delta, entries), { kind: 'move', id });
	};

	const openDrawer = (id: string) => {
		const entry = model.entries.find((candidate) => candidate.id === id);
		if (!entry) {
			return;
		}
		drawer.innerHTML = drawerHtml(entry, model, options, prefix);
		if (typeof drawer.showModal === 'function' && !drawer.open) {
			drawer.showModal();
		}
	};

	const onClick = (event: MouseEvent) => {
		const control = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-act]') : null;
		if (!control || !host.contains(control)) {
			return;
		}
		const act = control.getAttribute('data-act');
		const id = control.closest('[data-id]')?.getAttribute('data-id') ?? '';
		const row = rowOf(id);
		const { entries, text } = model;
		if (act === 'add' || act === 'open') {
			const href = control.getAttribute('href') ?? '';
			const entry = act === 'open' ? model.entries.find((candidate) => candidate.id === id) : undefined;
			options.onNavigate?.(act === 'add' ? { kind: 'add', href } : { kind: 'app', href, id, ...(entry ? { entry } : {}) }, event);
			return;
		}
		if (act === 'close') {
			drawer.close();
			return;
		}
		if (act === 'reset') {
			if (hasPrefs(model.prefs)) {
				isConfirming = true;
				draw('reset-no');
			}
			return;
		}
		if (act === 'reset-no' || act === 'reset-yes') {
			isConfirming = false;
			if (act === 'reset-yes') {
				announce(text.resetDone);
				if (options.onReset) {
					options.onReset();
				} else {
					change(resetPrefs, { kind: 'reset' });
				}
			}
			draw('reset');
			return;
		}
		if (!row) {
			return;
		}
		if (act === 'show') {
			if (row.canHide) {
				change((prefs) => setHidden(prefs, id, !row.isHidden, entries), { kind: 'show', id });
			} else {
				announce(text.showCurrent);
			}
		} else if (act === 'pin') {
			if (row.canPin) {
				change((prefs) => setPinned(prefs, id, !row.isPinned, entries), { kind: 'pin', id });
			} else {
				announce(row.isHidden ? text.pinHidden : fillString(text.pinLimit, { count: PIN_LIMIT }));
			}
		} else if (act === 'up' || act === 'down') {
			moveBy(id, act === 'up' ? -1 : 1);
		} else if (act === 'details') {
			openDrawer(id);
		}
	};

	const onKeyDown = (event: KeyboardEvent) => {
		const grip = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-act="grip"]') : null;
		if (!grip) {
			return;
		}
		if (event.key === 'Escape' && isDragging) {
			endDrag?.(false);
			return;
		}
		if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
			event.preventDefault();
			moveBy(grip.closest('[data-id]')?.getAttribute('data-id') ?? '', event.key === 'ArrowUp' ? -1 : 1);
		}
	};

	const onInput = (event: Event) => {
		const input = event.target;
		if (!(input instanceof HTMLInputElement) || input.type !== 'radio' || !input.checked) {
			return;
		}
		const placement = model.placements.find((candidate) => candidate === input.value);
		if (placement) {
			change((prefs) => setPlacement(prefs, placement), { kind: 'placement' });
		}
	};

	// Drag by the handle: the row follows the pointer, the rows it passes make room, and letting go stores the place.
	const onPointerDown = (event: PointerEvent) => {
		const grip = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-act="grip"]') : null;
		const row = grip?.closest<HTMLElement>('.ever-set-row');
		const list = row?.parentElement;
		if (!grip || !row || !list || isDragging || (event.pointerType === 'mouse' && event.button !== 0)) {
			return;
		}
		const rows = Array.from(list.children) as HTMLElement[];
		const from = rows.indexOf(row);
		const tops = rows.map((item) => item.offsetTop);
		const heights = rows.map((item) => item.offsetHeight);
		const last = rows.length - 1;
		const gap = last > 0 ? (tops[1] ?? 0) - (tops[0] ?? 0) - (heights[0] ?? 0) : 0;
		const span = (heights[from] ?? 0) + gap;
		const id = row.getAttribute('data-id') ?? '';
		const scroller = scrollParent(list);
		const startInList = event.clientY - list.getBoundingClientRect().top;
		let pointerY = event.clientY;
		let to = from;
		let frame = 0;

		event.preventDefault();
		grip.focus({ preventScroll: true });
		grip.setPointerCapture?.(event.pointerId);
		isDragging = true;
		row.setAttribute('data-dragging', '');
		list.setAttribute('data-sorting', '');

		const apply = () => {
			const wanted = pointerY - list.getBoundingClientRect().top - startInList;
			const lowest = (tops[0] ?? 0) - (tops[from] ?? 0);
			const highest = (tops[last] ?? 0) + (heights[last] ?? 0) - (heights[from] ?? 0) - (tops[from] ?? 0);
			const offset = Math.min(Math.max(wanted, lowest), highest);
			const middle = (tops[from] ?? 0) + offset + (heights[from] ?? 0) / 2;
			to = from;
			rows.forEach((_, index) => {
				const itsMiddle = (tops[index] ?? 0) + (heights[index] ?? 0) / 2;
				if (index > from && middle >= itsMiddle) {
					to = Math.max(to, index);
				} else if (index < from && middle <= itsMiddle) {
					to = Math.min(to, index);
				}
			});
			// Held against the list's first or last place, the row goes there. The middles alone do not say so: there
			// the row's middle is the end row's middle, give or take the pixel of a row's border.
			if (wanted <= lowest) {
				to = 0;
			} else if (wanted >= highest) {
				to = last;
			}
			rows.forEach((item, index) => {
				if (index === from) {
					item.style.transform = `translateY(${offset}px)`;
				} else if (index > from && index <= to) {
					item.style.transform = `translateY(${-span}px)`;
				} else if (index < from && index >= to) {
					item.style.transform = `translateY(${span}px)`;
				} else {
					item.style.transform = '';
				}
			});
		};

		// Near the top or bottom edge of what scrolls, the list scrolls on while the row is held there.
		const tick = () => {
			const bounds = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
			const step =
				pointerY < bounds.top + EDGE_SCROLL_ZONE ? -EDGE_SCROLL_STEP : pointerY > bounds.bottom - EDGE_SCROLL_ZONE ? EDGE_SCROLL_STEP : 0;
			if (step !== 0) {
				(scroller ?? window).scrollBy(0, step);
				apply();
			}
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);

		const onMove = (moveEvent: PointerEvent) => {
			pointerY = moveEvent.clientY;
			apply();
		};
		const finish = (isCommitted: boolean) => {
			cancelAnimationFrame(frame);
			grip.removeEventListener('pointermove', onMove);
			grip.removeEventListener('pointerup', onUp);
			grip.removeEventListener('pointercancel', onCancel);
			grip.releasePointerCapture?.(event.pointerId);
			for (const item of rows) {
				item.style.transform = '';
			}
			row.removeAttribute('data-dragging');
			list.removeAttribute('data-sorting');
			isDragging = false;
			endDrag = null;
			if (isCommitted && to !== from) {
				const { entries } = model;
				announceMove(id, to + 1);
				change((prefs) => moveEntry(prefs, id, to + 1, entries), { kind: 'move', id });
			}
			if (isStale) {
				isStale = false;
				draw();
			}
		};
		const onUp = () => finish(true);
		const onCancel = () => finish(false);
		endDrag = finish;
		grip.addEventListener('pointermove', onMove);
		grip.addEventListener('pointerup', onUp);
		grip.addEventListener('pointercancel', onCancel);
	};

	// A press on the dimmed page beside the drawer closes it, as Escape does.
	const onDrawerClick = (event: MouseEvent) => {
		if (event.target === drawer) {
			drawer.close();
		}
	};

	host.addEventListener('click', onClick);
	host.addEventListener('keydown', onKeyDown);
	host.addEventListener('change', onInput);
	host.addEventListener('pointerdown', onPointerDown);
	drawer.addEventListener('click', onDrawerClick);
	draw();
	// A link that ends in #add-an-app (the add tile of a rail) arrives before these blocks are drawn, so the
	// browser found nothing to scroll to. Now there is.
	if (location.hash === '#add-an-app') {
		host.querySelector('#add-an-app')?.scrollIntoView({ block: 'start' });
	}

	return {
		update(next) {
			options = next;
			model = resolve(options);
			draw();
		},
		destroy() {
			endDrag?.(false);
			host.removeEventListener('click', onClick);
			host.removeEventListener('keydown', onKeyDown);
			host.removeEventListener('change', onInput);
			host.removeEventListener('pointerdown', onPointerDown);
			drawer.removeEventListener('click', onDrawerClick);
			if (drawer.open) {
				drawer.close();
			}
			host.classList.remove('ever-set');
			host.replaceChildren();
		}
	};
}
