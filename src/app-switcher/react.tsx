'use client';

import {
	type CSSProperties,
	type KeyboardEvent as ReactKeyboardEvent,
	type MouseEvent as ReactMouseEvent,
	type PointerEvent as ReactPointerEvent,
	useCallback,
	useEffect,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState
} from 'react';
import { createPortal } from 'react-dom';

import type { MarkColorInput } from '../mark/index.js';
import { EverMark, EverTilePicture } from '../mark/react.js';
import { DEFAULT_TILE } from '../tokens/palette.generated.js';
import { type IntroHandle, startIntro } from './intro-dom.js';
import { isGridKey, isTypeaheadKey, moveInSections, typeaheadIndex } from './keyboard.js';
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
} from './links.js';
import { createOpenController, type OpenController, type OpenState } from './open-controller.js';
import { type PanelPlacement, placePanel } from './position.js';
import type { LauncherPrefs } from './prefs.js';
import { resolveSections, type SwitcherSection } from './sections.js';
import { SWITCHER_STRINGS_EN, type SwitcherStrings } from './strings.js';

export interface EverAppSwitcherProps {
	/** The apps to list, in order: `EVER_APPS` from `@ever-co/ui/catalog` on Ever's sites, a host's own list elsewhere. */
	apps: ReadonlyArray<SwitcherApp>;
	/** The id of the site or app the person is in: it gets the check and the header figure takes its colours. */
	current?: string;
	/** `site` (default): a public website. `app`: inside an app (the gear shows, the first-visit sequence never runs). */
	context?: SwitcherContext;
	/** Picks each website's host for the environment. Default `prod`. */
	environment?: SwitcherEnvironment;
	/** Links from the host: `id=url` pairs in one string, or a map. They win over the catalog's. */
	links?: LinkOverrides;
	/** Translated lines by app id. */
	lines?: Readonly<Record<string, string | undefined>>;
	/** Translated interface strings. */
	strings?: Partial<SwitcherStrings>;
	/** In an app: the Ever Platform this deployment is connected to. Absent = self-hosted, on its own. */
	platformUrl?: string | null;
	/** Inside Ever Platform with an organization open. */
	organizationHandle?: string | null;
	/** In an app: the Apps settings page. The gear leads there. */
	settingsHref?: string | null;
	/** Replaces where the add item leads. */
	addHref?: string;
	/**
	 * On a site: where "Browse All Apps" leads. Default: `/apps` on Ever's website for the environment. A path on
	 * this host (`/apps`) or an http(s) address replaces it; `false` leaves the link out.
	 */
	browseHref?: string | false | null;
	/** In an app, an entry the deployment gives no link: listed as "Soon" (default) or left out. */
	unlinked?: 'soon' | 'hide';
	/** Ids this host never lists. */
	exclude?: ReadonlyArray<string>;
	/** In an app: the person's own apps, listed under "Your apps". */
	yourApps?: ReadonlyArray<YourApp>;
	/** In an app: what the person hid, pinned and moved (`createPrefsSession`, or the host's own state). */
	prefs?: Pick<LauncherPrefs, 'hidden' | 'pinned' | 'order'> | null;
	/** The first-visit sequence. Default: on for `site`, and always off for `app`. */
	intro?: boolean;
	/**
	 * The area whose mouse movement ends the first-visit sequence: an element or a selector. Default: the header
	 * the figure is in (`<header>` or `role="banner"`, else the closest `<nav>`).
	 */
	cancelZone?: Element | string | null;
	/**
	 * A selector for layers that may cover the place where the list opens (a consent box). While one is on screen
	 * there, the first-visit sequence waits. Dialogs and anything marked `data-ever-sw-defer` count without it.
	 */
	introDeferWhile?: string | null;
	/** Pins the light or dark look instead of following a `.dark` / `[data-theme="dark"]` ancestor. */
	theme?: 'light' | 'dark';
	/** The header figure's size in pixels. Default 32. */
	markSize?: number;
	/** The header figure's colours, when the current app is not an Ever product. */
	mark?: MarkColorInput;
	/** A class on the figure button. */
	className?: string;
	/** A class and a style on the popup: the place for the `--ever-sw-*` properties when they are not on `:root`. */
	panelClassName?: string;
	panelStyle?: CSSProperties;
	/** Called before a cell's link is followed. Call `event.preventDefault()` to take over (a desktop shell opening the system browser). */
	onNavigate?: (entry: SwitcherEntry, event: ReactMouseEvent<HTMLAnchorElement>) => void;
}

const CLOSE_ANIMATION_MS = 160;

/** A row's tile, the line weight that keeps the figure on it readable at that size, and a person's own picture. */
const TILE_SIZE = 32;
const TILE_MARK_WEIGHT = 0.8;
const TILE_PICTURE_SIZE = 22;

// useLayoutEffect warns on the server in React 18; the popup only exists in a browser.
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function prefersReducedMotion(): boolean {
	return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function PlusIcon() {
	return (
		<svg className="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
			<path d="M8 3.25v9.5M3.25 8h9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
		</svg>
	);
}

function CheckIcon() {
	return (
		<svg className="ever-sw-check" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
			<path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

// Eight flat teeth between radius 5 and 6.7 around a 16 px box, and the hub.
const GEAR_PATH =
	'M6.88 3.13l.25-1.77h1.74l.25 1.77 1.53 .63 1.43-1.08 1.24 1.24-1.08 1.43 .63 1.53 1.77 .25v1.74l-1.77 .25-.63 1.53 1.08 1.43-1.24 1.24-1.43-1.08-1.53 .63-.25 1.77h-1.74l-.25-1.77-1.53-.63-1.43 1.08-1.24-1.24 1.08-1.43-.63-1.53-1.77-.25v-1.74l1.77-.25 .63-1.53-1.08-1.43 1.24-1.24 1.43 1.08z';

function GearIcon() {
	return (
		<svg className="ever-sw-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
			<path d={GEAR_PATH} stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
			<circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.3" />
		</svg>
	);
}

/**
 * A row's tile. An Ever product: its near-black tile with the figure in white, the same in both themes. A
 * person's own app: its picture on a white tile, or its first letter on the neutral one.
 */
function Tile({ entry }: { entry: SwitcherEntry }) {
	if (entry.tile || entry.figure) {
		return (
			<span className="ever-sw-tile">
				<EverTilePicture tile={entry.tile ?? DEFAULT_TILE} size={TILE_SIZE} weight={TILE_MARK_WEIGHT} />
			</span>
		);
	}
	if (entry.icon) {
		return (
			<span className="ever-sw-tile" data-tile="picture">
				<img
					className="ever-sw-picture"
					src={entry.icon}
					alt=""
					width={TILE_PICTURE_SIZE}
					height={TILE_PICTURE_SIZE}
					loading="lazy"
					decoding="async"
				/>
			</span>
		);
	}
	return (
		<span className="ever-sw-tile" data-tile="letter">
			{/* Drawn by the style sheet from the attribute: decoration, not part of the link's visible label. */}
			<span className="ever-sw-letter" aria-hidden="true" data-letter={Array.from(entry.shortName.trim())[0]?.toLocaleUpperCase() ?? ''} />
		</span>
	);
}

interface CellProps {
	entry: SwitcherEntry;
	index: number;
	isActive: boolean;
	onPick: (entry: SwitcherEntry, event: ReactMouseEvent<HTMLAnchorElement>) => void;
	onFocusCell: (index: number) => void;
}

function Cell({ entry, index, isActive, onPick, onFocusCell }: CellProps) {
	// In the page the order is name, line, chip: the order of the accessible name, so the words on screen are found
	// in it by a voice command. The stylesheet puts the chip at the right of the name. The spaces keep the words apart
	// in that text; a grid draws none of them.
	const content = (
		<>
			<Tile entry={entry} />
			<span className="ever-sw-text">
				<span className="ever-sw-name">{entry.shortName}</span>{' '}
				{/* One line, whatever its length: every row is the same height. The whole line is in the title. */}
				<span className="ever-sw-line" title={entry.line || undefined}>
					{entry.line}
				</span>{' '}
				{entry.chipLabel ? <span className="ever-sw-chip">{entry.chipLabel}</span> : null}
				{/* The check sits where a chip goes, at the right of the name, so the line keeps the row's whole width. */}
				{entry.isCurrent ? <CheckIcon /> : null}
			</span>
		</>
	);
	const shared = {
		className: 'ever-sw-cell',
		'aria-label': entry.ariaLabel,
		'data-ever-sw-cell': index,
		tabIndex: isActive ? 0 : -1,
		onFocus: () => onFocusCell(index)
	};
	if (entry.href) {
		return (
			<a {...shared} href={entry.href} onClick={(event) => onPick(entry, event)}>
				{content}
			</a>
		);
	}
	// Not a link: the app the person is in, or one that has no address here yet. Still reachable with the arrows,
	// so a keyboard or screen reader user learns it is there.
	return (
		<a
			{...shared}
			role="link"
			aria-disabled="true"
			aria-current={entry.isCurrent ? 'page' : undefined}
			data-state={entry.isCurrent ? 'current' : 'soon'}
		>
			{content}
		</a>
	);
}

interface PanelProps {
	id: string;
	state: OpenState;
	sections: ReadonlyArray<SwitcherSection>;
	strings: SwitcherStrings;
	context: SwitcherContext;
	add: { label: string; ariaLabel: string; href: string };
	browse: BrowseItem | null;
	settingsHref: string | null | undefined;
	theme: 'light' | 'dark' | undefined;
	className: string | undefined;
	style: CSSProperties | undefined;
	trigger: () => HTMLButtonElement | null;
	setPanel: (element: HTMLDivElement | null) => void;
	controller: OpenController;
	onPick: (entry: SwitcherEntry, event: ReactMouseEvent<HTMLAnchorElement>) => void;
	onClose: (returnFocus: boolean) => void;
}

function Panel({
	id,
	state,
	sections,
	strings,
	context,
	add,
	browse,
	settingsHref,
	theme,
	className,
	style,
	trigger,
	setPanel,
	controller,
	onPick,
	onClose
}: PanelProps) {
	const panelRef = useRef<HTMLDivElement | null>(null);
	const bodyRef = useRef<HTMLElement | null>(null);
	const [placement, setPlacement] = useState<PanelPlacement | null>(null);
	const entries = useMemo(() => sections.flatMap((section) => section.entries), [sections]);
	const currentIndex = entries.findIndex((entry) => entry.isCurrent);
	const [activeIndex, setActiveIndex] = useState(Math.max(currentIndex, 0));

	const cells = useCallback(() => Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[data-ever-sw-cell]') ?? []), []);

	// Under the figure, inside the window, as tall as the room below allows. Re-placed on scroll and resize.
	useBrowserLayoutEffect(() => {
		let frame = 0;
		const place = () => {
			const panel = panelRef.current;
			const anchor = trigger();
			if (!panel || !anchor) {
				return;
			}
			setPlacement(
				placePanel(
					anchor.getBoundingClientRect(),
					{ width: document.documentElement.clientWidth, height: window.innerHeight },
					{ width: panel.offsetWidth, height: panel.offsetHeight }
				)
			);
		};
		const schedule = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(place);
		};
		place();
		window.addEventListener('resize', schedule);
		window.addEventListener('scroll', schedule, { capture: true, passive: true });
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('resize', schedule);
			window.removeEventListener('scroll', schedule, true);
		};
	}, [trigger]);

	// A press moves focus into the list; hover and the first-visit sequence never do.
	// It waits for the list to be placed: until then the list is hidden, and a hidden cell cannot take focus.
	const isPinned = state.open && state.reason === 'press';
	const isPlaced = placement !== null;
	// biome-ignore lint/correctness/useExhaustiveDependencies: runs when the list gets pinned; moving the active cell later must not pull focus back
	useEffect(() => {
		const panel = panelRef.current;
		if (!isPinned || !isPlaced || !panel || panel.contains(document.activeElement)) {
			return;
		}
		cells()[activeIndex]?.focus();
	}, [isPinned, isPlaced, cells]);

	// The scroll cue: a fade (and a small arrow at the bottom) on the edge that has more rows behind it.
	const updateCue = useCallback(() => {
		const body = bodyRef.current;
		const frame = body?.parentElement;
		if (!body || !frame) {
			return;
		}
		frame.toggleAttribute('data-more-above', body.scrollTop > 1);
		frame.toggleAttribute('data-more-below', body.scrollTop + body.clientHeight < body.scrollHeight - 1);
	}, []);
	const roomForRows = placement?.maxHeight;
	// biome-ignore lint/correctness/useExhaustiveDependencies: measured again when the room or the number of rows changes
	useEffect(updateCue, [updateCue, roomForRows, entries.length, sections.length]);

	const focusCell = (index: number) => {
		setActiveIndex(index);
		cells()[index]?.focus();
	};

	const handleGridKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
		const list = cells();
		if (isGridKey(event.key)) {
			event.preventDefault();
			// Every grid has the same columns: read them from the stylesheet, so a grid with one cell does not mislead.
			const grid = panelRef.current?.querySelector('.ever-sw-grid');
			const columns = grid ? getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length : 1;
			focusCell(
				moveInSections(
					event.key,
					Math.min(activeIndex, list.length - 1),
					sections.map((section) => section.entries.length),
					columns
				)
			);
			return;
		}
		if (event.key === ' ') {
			// Space follows a link here as Enter does; on a cell that is not a link it does nothing.
			event.preventDefault();
			const cell = list[activeIndex];
			if (cell instanceof HTMLAnchorElement && cell.href) {
				cell.click();
			}
			return;
		}
		if (isTypeaheadKey(event)) {
			const next = typeaheadIndex(
				event.key,
				activeIndex,
				entries.map((entry) => entry.shortName)
			);
			if (next !== activeIndex) {
				event.preventDefault();
				focusCell(next);
			}
		}
	};

	// Tab walks grid → footer row → on, past the figure; Shift+Tab from the grid goes back to the figure.
	const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
		if (event.key !== 'Tab') {
			return;
		}
		const panel = panelRef.current;
		if (!panel) {
			return;
		}
		const stops = Array.from(panel.querySelectorAll<HTMLElement>('a[href], [tabindex="0"]')).filter((element) => element.tabIndex === 0);
		const position = stops.indexOf(document.activeElement as HTMLElement);
		if (event.shiftKey && position <= 0) {
			event.preventDefault();
			trigger()?.focus();
			return;
		}
		if (!event.shiftKey && position === stops.length - 1) {
			// Focus goes to the figure and the browser's own Tab then moves on from there: the page order holds.
			trigger()?.focus();
			onClose(false);
		}
	};

	const position: CSSProperties = placement
		? {
				left: placement.left,
				top: placement.top,
				maxHeight: placement.maxHeight,
				transformOrigin: `${placement.originX}px ${placement.originY}px`,
				visibility: placement.anchored ? undefined : 'hidden'
			}
		: { left: 0, top: 0, visibility: 'hidden' };

	return (
		<div
			ref={(element) => {
				panelRef.current = element;
				setPanel(element);
			}}
			id={id}
			role="dialog"
			aria-label={strings.title}
			className={className ? `ever-sw-panel ${className}` : 'ever-sw-panel'}
			data-state={state.open ? 'open' : 'closed'}
			data-side={placement?.side}
			data-theme={theme}
			data-context={context}
			style={{ ...style, ...position }}
			onPointerEnter={(event) => controller.pointerEnter(event.pointerType)}
			onPointerLeave={(event) => controller.pointerLeave(event.pointerType)}
			onKeyDown={handlePanelKeyDown}
		>
			<div className="ever-sw-title" aria-hidden="true">
				{strings.title}
			</div>
			<div className="ever-sw-scroll">
				<nav ref={bodyRef} className="ever-sw-body" aria-label={strings.listLabel} onScroll={updateCue} onKeyDown={handleGridKeyDown}>
					{sections.map((section) => {
						const first = entries.indexOf(section.entries[0] as SwitcherEntry);
						const headingId = section.title ? `${id}-${section.id}` : undefined;
						return (
							<div key={section.id} className="ever-sw-section" data-section={section.id}>
								{section.title ? (
									<div className="ever-sw-heading" id={headingId}>
										{section.title}
									</div>
								) : null}
								<ul className="ever-sw-grid" aria-labelledby={headingId} aria-label={headingId ? undefined : section.label}>
									{section.entries.map((entry, offset) => (
										<li key={entry.id} className="ever-sw-item">
											<Cell
												entry={entry}
												index={first + offset}
												isActive={first + offset === Math.min(activeIndex, entries.length - 1)}
												onPick={onPick}
												onFocusCell={setActiveIndex}
											/>
										</li>
									))}
								</ul>
							</div>
						);
					})}
				</nav>
				<span className="ever-sw-cue ever-sw-cue-top" aria-hidden="true" />
				<span className="ever-sw-cue ever-sw-cue-bottom" aria-hidden="true">
					<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
						<path d="m2.5 4.5 3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
					</svg>
				</span>
			</div>
			<div className="ever-sw-footer">
				<a
					className="ever-sw-add"
					href={add.href}
					aria-label={add.ariaLabel === add.label ? undefined : add.ariaLabel}
					onClick={() => onClose(false)}
				>
					<PlusIcon />
					<span>{add.label}</span>
				</a>
				{browse ? (
					<a className="ever-sw-browse" href={browse.href} onClick={() => onClose(false)}>
						<span>{browse.label}</span>
						<svg className="ever-sw-icon" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
							<path d="m4.5 2.5 3.5 3.5-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					</a>
				) : null}
				{context === 'app' && settingsHref ? (
					<a
						className="ever-sw-gear"
						href={settingsHref}
						aria-label={strings.settings}
						title={strings.settings}
						onClick={() => onClose(false)}
					>
						<GearIcon />
					</a>
				) : null}
			</div>
		</div>
	);
}

/**
 * The Ever app switcher: the turning figure in front of a site's or an app's name, and the list it opens. Every
 * Ever platform and app in two columns, the one the person is in checked, an add item under them, and inside
 * apps a gear. A pick replaces the page in the same tab.
 *
 * Opens on hover with a mouse (120 ms in, 200 ms out), pins on click or tap, closes on Escape or a click
 * outside. On a visitor's first page load of a public site it shows itself once: a drawn pointer presses the
 * figure, the list opens for a moment and closes. Safe to render on the server: nothing touches `window` until
 * the browser runs its effects, and the list itself is only rendered once it opens.
 *
 * Needs `@ever-co/ui/styles.css`.
 */
export function EverAppSwitcher({
	apps,
	current,
	context = 'site',
	environment = 'prod',
	links,
	lines,
	strings: stringOverrides,
	platformUrl,
	organizationHandle,
	settingsHref,
	addHref,
	browseHref,
	unlinked,
	exclude,
	yourApps,
	prefs,
	intro,
	cancelZone,
	introDeferWhile,
	theme,
	markSize = 32,
	mark,
	className,
	panelClassName,
	panelStyle,
	onNavigate
}: EverAppSwitcherProps) {
	const [state, setState] = useState<OpenState>({ open: false, reason: 'press' });
	const [isLingering, setLingering] = useState(false);
	const triggerRef = useRef<HTMLButtonElement | null>(null);
	const markRef = useRef<SVGSVGElement | null>(null);
	const panelRef = useRef<HTMLDivElement | null>(null);
	const controllerRef = useRef<OpenController | null>(null);
	const introRef = useRef<IntroHandle | null>(null);
	const cancelZoneRef = useRef(cancelZone);
	cancelZoneRef.current = cancelZone;
	const deferWhileRef = useRef(introDeferWhile);
	deferWhileRef.current = introDeferWhile;
	const panelId = `ever-sw-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

	if (controllerRef.current === null) {
		controllerRef.current = createOpenController(setState);
	}
	const controller = controllerRef.current;

	const strings = useMemo(() => ({ ...SWITCHER_STRINGS_EN, ...stringOverrides }), [stringOverrides]);
	const sections = useMemo(() => {
		const entries = resolveEntries({ apps, context, environment, links, current, lines, unlinked, exclude, strings });
		const own = context === 'app' ? resolveYourApps(yourApps, { current, strings }) : [];
		return resolveSections({ entries: [...entries, ...own], context, prefs, strings });
	}, [apps, context, environment, links, current, lines, unlinked, exclude, strings, yourApps, prefs]);
	const add = useMemo(() => {
		const item = resolveAddItem({ apps, context, environment, platformUrl, organizationHandle, settingsHref, strings });
		return addHref ? { ...item, href: addHref } : item;
	}, [apps, context, environment, platformUrl, organizationHandle, settingsHref, strings, addHref]);
	const browse = useMemo(
		() => resolveBrowseItem({ apps, context, environment, browseHref, strings }),
		[apps, context, environment, browseHref, strings]
	);

	useEffect(() => () => controller.dispose(), [controller]);

	// The list stays in the page while it folds back into the figure, then leaves it.
	useEffect(() => {
		if (state.open) {
			setLingering(true);
			return;
		}
		if (prefersReducedMotion()) {
			setLingering(false);
			return;
		}
		const timer = setTimeout(() => setLingering(false), CLOSE_ANIMATION_MS);
		return () => clearTimeout(timer);
	}, [state.open]);

	const close = useCallback(
		(returnFocus: boolean) => {
			if (returnFocus) {
				triggerRef.current?.focus({ preventScroll: true });
			}
			controller.dismiss();
		},
		[controller]
	);

	// Escape and a press outside close the list. Focus returns to the figure when it was inside the list.
	useEffect(() => {
		if (!state.open) {
			return;
		}
		const isInside = (node: EventTarget | null) =>
			node instanceof Node && (panelRef.current?.contains(node) || triggerRef.current?.contains(node));
		const handlePointerDown = (event: PointerEvent) => {
			if (isInside(event.target)) {
				return;
			}
			const hadFocus = panelRef.current?.contains(document.activeElement) ?? false;
			controller.dismiss();
			if (hadFocus) {
				// After the press has had its own effect on focus: only when it landed on nothing.
				setTimeout(() => {
					if (!document.activeElement || document.activeElement === document.body) {
						triggerRef.current?.focus({ preventScroll: true });
					}
				}, 0);
			}
		};
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				close(isInside(document.activeElement) === true);
			}
		};
		document.addEventListener('pointerdown', handlePointerDown, true);
		document.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('pointerdown', handlePointerDown, true);
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [state.open, close, controller]);

	// The first-visit sequence: public sites only, once per visitor, never in an app.
	const isIntroOn = context === 'site' && intro !== false;
	useEffect(() => {
		const trigger = triggerRef.current;
		if (!isIntroOn || !trigger) {
			return;
		}
		const handle = startIntro({
			trigger,
			mark: () => markRef.current,
			panel: () => panelRef.current,
			open: () => controller.showIntro(),
			close: () => controller.endIntro(),
			hasShown: () => controller.hasVisitorShown(),
			// Read when the mouse moves, so a zone given later is the one that counts.
			get cancelZone() {
				return cancelZoneRef.current;
			},
			get deferWhile() {
				return deferWhileRef.current;
			}
		});
		introRef.current = handle;
		return () => {
			handle.dispose();
			introRef.current = null;
		};
	}, [isIntroOn, controller]);

	// The visitor hovered or pressed: the drawn pointer goes, the list is theirs.
	useEffect(() => {
		if (state.open && state.reason !== 'intro') {
			introRef.current?.taken();
		}
	}, [state]);

	const handleTriggerClick = () => {
		const wasPinned = state.open && state.reason === 'press';
		controller.triggerClick();
		if (wasPinned) {
			triggerRef.current?.focus({ preventScroll: true });
		}
	};

	const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
		if (event.key === 'ArrowDown' && !(state.open && state.reason === 'press')) {
			event.preventDefault();
			controller.triggerClick();
			return;
		}
		if (event.key === 'Tab' && !event.shiftKey && state.open) {
			// The list sits at the end of the page; Tab from the figure enters it all the same.
			const active = panelRef.current?.querySelector<HTMLElement>('[data-ever-sw-cell][tabindex="0"]');
			if (active) {
				event.preventDefault();
				active.focus();
			}
		}
	};

	const handlePick = useCallback(
		(entry: SwitcherEntry, event: ReactMouseEvent<HTMLAnchorElement>) => {
			onNavigate?.(entry, event);
			controller.dismiss();
		},
		[onNavigate, controller]
	);

	const getTrigger = useCallback(() => triggerRef.current, []);
	const setPanel = useCallback((element: HTMLDivElement | null) => {
		panelRef.current = element;
	}, []);

	const isPanelMounted = state.open || isLingering;

	return (
		<>
			<button
				ref={triggerRef}
				type="button"
				className={className ? `ever-sw-trigger ${className}` : 'ever-sw-trigger'}
				aria-label={strings.triggerLabel}
				aria-haspopup="dialog"
				aria-expanded={state.open}
				aria-controls={isPanelMounted ? panelId : undefined}
				data-state={state.open ? 'open' : 'closed'}
				onClick={handleTriggerClick}
				onKeyDown={handleTriggerKeyDown}
				onPointerEnter={(event: ReactPointerEvent) => controller.pointerEnter(event.pointerType)}
				onPointerLeave={(event: ReactPointerEvent) => controller.pointerLeave(event.pointerType)}
			>
				<EverMark ref={markRef} app={current} {...mark} size={markSize} theme={theme} />
			</button>
			{isPanelMounted
				? createPortal(
						<Panel
							id={panelId}
							state={state}
							sections={sections}
							strings={strings}
							context={context}
							add={add}
							browse={browse}
							settingsHref={settingsHref}
							theme={theme}
							className={panelClassName}
							style={panelStyle}
							trigger={getTrigger}
							setPanel={setPanel}
							controller={controller}
							onPick={handlePick}
							onClose={close}
						/>,
						document.body
					)
				: null}
		</>
	);
}

export type { SwitcherApp, SwitcherContext, SwitcherEntry, SwitcherEnvironment, YourApp } from './links.js';
export type { LauncherPrefs } from './prefs.js';
export type { SwitcherStrings } from './strings.js';
