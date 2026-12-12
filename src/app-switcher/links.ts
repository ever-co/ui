import type { EverFigure, EverTile } from '../tokens/types.js';
import { SWITCHER_STRINGS_EN, type SwitcherStrings } from './strings.js';

export type SwitcherContext = 'site' | 'app';

export type SwitcherEnvironment = 'prod' | 'stage' | 'dev';

/** What the switcher needs to know about an app. A catalog entry fits; so does a host's own list. */
export interface SwitcherApp {
	id: string;
	shortName: string;
	name: string;
	line: string;
	/** A sentence or two on what the app is, for the details drawer of the Apps settings page. */
	about?: string;
	site?: string;
	siteEnv?: { stage?: string; dev?: string };
	app?: { prod?: string; stage?: string; dev?: string };
	status: 'live' | 'beta' | 'soon';
	figure: EverFigure;
	/** The tile its figure sits on in lists. Without one it gets the neutral tile. */
	tile?: EverTile;
	/** `more`: drawn after the main list, under a divider. Anything else: the main list. */
	group?: string;
}

/** `id=url` pairs as one string (today's EVER_APP_LINKS), or the same as a map. */
export type LinkOverrides = string | Readonly<Record<string, string | undefined | null>> | null | undefined;

function httpUrl(value: string): string | undefined {
	try {
		const url = new URL(value);
		return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
	} catch {
		return undefined;
	}
}

/**
 * Reads `id=url` pairs: `gauzy=https://gauzy.example.com,works=https://works.example.com`. Pairs are separated
 * by commas, semicolons or line breaks. Entries without `=`, ids that are not lowercase words and links that are
 * not http(s) are ignored; a later pair for the same id wins.
 */
export function parseAppLinks(raw: string | null | undefined): Record<string, string> {
	const links: Record<string, string> = {};
	for (const entry of (raw ?? '').split(/[,;\n]/)) {
		const separator = entry.indexOf('=');
		if (separator <= 0) {
			continue;
		}
		const id = entry.slice(0, separator).trim().toLowerCase();
		const url = httpUrl(entry.slice(separator + 1).trim());
		if (url && /^[a-z][a-z0-9-]*$/.test(id)) {
			links[id] = url;
		}
	}
	return links;
}

/** The overrides as a clean map, whichever form the host gave them in. */
export function normalizeLinks(links: LinkOverrides): Record<string, string> {
	if (!links) {
		return {};
	}
	if (typeof links === 'string') {
		return parseAppLinks(links);
	}
	const clean: Record<string, string> = {};
	for (const [id, value] of Object.entries(links)) {
		const url = value ? httpUrl(value) : undefined;
		if (url) {
			clean[id] = url;
		}
	}
	return clean;
}

/** One cell of the switcher, ready to draw. */
export interface SwitcherEntry {
	id: string;
	shortName: string;
	name: string;
	line: string;
	/** An Ever product's colours. A person's own app has none: it shows its picture, or its first letter. */
	figure?: EverFigure;
	/** The tile an Ever product's figure sits on. */
	tile?: EverTile;
	/** True for an entry of the catalog's `more` group: drawn after the main list, under a divider. */
	more?: boolean;
	/** A person's own app: its picture (an http(s) address, a path on this host, or a `data:image` address). */
	icon?: string;
	/** `ever`: from the catalog. `yours`: one of the person's own apps, passed by the host. */
	group: 'ever' | 'yours';
	/** Where the cell leads, in the same tab. Absent = not a link (no address here, or the app the person is in). */
	href?: string;
	isCurrent: boolean;
	chip?: 'soon' | 'beta';
	/** The chip's text: "Soon", "Beta", or the word a host gave one of the person's own apps ("Deploying"). */
	chipLabel?: string;
	/**
	 * "Ever Gauzy: ERP, CRM and HR in one app", plus ", Beta", ", Soon" or ", current". A comma, not brackets:
	 * the words on screen must be found in the name (WCAG 2.5.3), and checkers leave bracketed text out of it.
	 */
	ariaLabel: string;
}

export interface ResolveEntriesOptions {
	apps: ReadonlyArray<SwitcherApp>;
	/** `site`: a public website, cells lead to websites. `app`: inside an app, cells lead where the deployment says. */
	context?: SwitcherContext;
	environment?: SwitcherEnvironment;
	/** Links from the host. On a site they replace a website's URL; in an app they are the only links there are. */
	links?: LinkOverrides;
	/** The id of the site or app the person is in. */
	current?: string;
	/** Translated lines by app id. English from the catalog where one is missing. */
	lines?: Readonly<Record<string, string | undefined>>;
	/** In an app, what happens to an entry the deployment gives no link: listed as "Soon" (default) or left out. */
	unlinked?: 'soon' | 'hide';
	/** Ids this host never lists (a site that must not name a product). */
	exclude?: ReadonlyArray<string>;
	strings?: Partial<SwitcherStrings>;
}

/** The website for the environment. */
export function siteLink(app: SwitcherApp, environment: SwitcherEnvironment): string | undefined {
	const ownHost = environment === 'prod' ? undefined : app.siteEnv?.[environment];
	return ownHost ?? app.site;
}

/**
 * Inside an app: the entry's app for the environment, and its website when it has no app there (Ever Fire,
 * Ever Open and Ever Labs have no app by nature). Entries a self-hosted deployment passes carry neither, so
 * there the only links are the ones its config names.
 */
function appLink(app: SwitcherApp, environment: SwitcherEnvironment): string | undefined {
	return app.app?.[environment] ?? siteLink(app, environment);
}

/**
 * Turns the catalog into the cells to draw. An entry is a link only when a URL exists for where the person is:
 * the host's link for that id, else on a site its website and in an app its app (or its website when it has no
 * app). Without one it is listed with a "Soon" chip. A product whose status is "soon" carries the chip too, and
 * is still a link when it has an address. The current app is never a link.
 */
export function resolveEntries(options: ResolveEntriesOptions): SwitcherEntry[] {
	const context = options.context ?? 'site';
	const environment = options.environment ?? 'prod';
	const overrides = normalizeLinks(options.links);
	const strings = { ...SWITCHER_STRINGS_EN, ...options.strings };
	const entries: SwitcherEntry[] = [];

	for (const app of options.apps) {
		if (options.exclude?.includes(app.id)) {
			continue;
		}
		const isCurrent = app.id === options.current;
		const link = overrides[app.id] ?? (context === 'site' ? siteLink(app, environment) : appLink(app, environment));
		const isHidden = context === 'app' && options.unlinked === 'hide' && !link && !isCurrent;
		if (isHidden) {
			continue;
		}
		const line = options.lines?.[app.id] ?? app.line;
		const entry: SwitcherEntry = {
			id: app.id,
			shortName: app.shortName,
			name: app.name,
			line,
			figure: app.figure,
			group: 'ever',
			isCurrent,
			ariaLabel: `${app.name}: ${line}`
		};
		if (app.tile) {
			entry.tile = app.tile;
		}
		if (app.group === 'more') {
			entry.more = true;
		}
		if (isCurrent) {
			entry.ariaLabel += `, ${strings.current}`;
		} else {
			if (link) {
				entry.href = link;
			}
			const chip = !link || app.status === 'soon' ? 'soon' : app.status === 'beta' ? 'beta' : undefined;
			if (chip) {
				entry.chip = chip;
				entry.chipLabel = strings[chip];
				entry.ariaLabel += `, ${strings[chip]}`;
			}
		}
		entries.push(entry);
	}
	return entries;
}

/** One of the person's own apps, as the host passes it (PLAN §2.4 "Your apps"). */
export interface YourApp {
	id: string;
	name: string;
	/** The short name printed in the list. Default: the name. */
	shortName?: string;
	line?: string;
	/** Where it opens: an http(s) address or a path on this host. Absent = listed, not a link. */
	href?: string | null;
	/** Its picture: an http(s) address, a path on this host, or a `data:image` address. */
	icon?: string | null;
	/** A word for its state, shown as a chip ("Deploying"). */
	chip?: string | null;
	/** A sentence or two on what it is, for the details drawer of the Apps settings page. */
	about?: string | null;
}

/** An address a cell or a picture may use: http(s), or a path on this host. Anything else is dropped. */
export function safeAddress(value: string | null | undefined, allowImageData = false): string | undefined {
	const text = (value ?? '').trim();
	if (!text) {
		return undefined;
	}
	if (text.startsWith('/') && !text.startsWith('//')) {
		return text;
	}
	if (allowImageData && /^data:image\/(png|jpeg|gif|webp|svg\+xml|avif|x-icon)[;,]/i.test(text)) {
		return text;
	}
	return httpUrl(text);
}

/** The person's own apps as cells. The one whose id is `current` is checked and is not a link. */
export function resolveYourApps(
	yourApps: ReadonlyArray<YourApp> | null | undefined,
	options: { current?: string; strings?: Partial<SwitcherStrings> } = {}
): SwitcherEntry[] {
	const strings = { ...SWITCHER_STRINGS_EN, ...options.strings };
	const entries: SwitcherEntry[] = [];
	const seen = new Set<string>();
	for (const app of yourApps ?? []) {
		if (!app?.id || !app.name || seen.has(app.id)) {
			continue;
		}
		seen.add(app.id);
		const isCurrent = app.id === options.current;
		const line = app.line ?? '';
		const entry: SwitcherEntry = {
			id: app.id,
			shortName: app.shortName || app.name,
			name: app.name,
			line,
			group: 'yours',
			isCurrent,
			ariaLabel: line ? `${app.name}: ${line}` : app.name
		};
		const icon = safeAddress(app.icon, true);
		if (icon) {
			entry.icon = icon;
		}
		if (app.chip) {
			entry.chipLabel = app.chip;
			entry.ariaLabel += `, ${app.chip}`;
		}
		const href = safeAddress(app.href);
		if (isCurrent) {
			entry.ariaLabel += `, ${strings.current}`;
		} else if (href) {
			entry.href = href;
		}
		entries.push(entry);
	}
	return entries;
}

/** Where the add item leads in Ever Platform, from a site and from an app: the page that adds an app. */
export const PLATFORM_ADD_APP_PATH = '/apps?add=app';

/**
 * Ever Platform's start page for a visitor without an account. Not the default: a site that wants it gives the
 * add item its own address (`addHref`).
 */
export const PLATFORM_START_PATH = '/start';

/** The section of an app's own Apps settings page that the add item opens when there is no platform link. */
export const SETTINGS_ADD_ANCHOR = '#add-an-app';

export const DEFAULT_SETTINGS_PATH = '/settings/apps';

export interface AddItem {
	/** Printed after a drawn "+": "Create your App" on sites, "Add" in apps. */
	label: string;
	ariaLabel: string;
	href: string;
	/** `platform`: leads to Ever Platform. `settings`: leads to the app's own Apps settings page. */
	target: 'platform' | 'settings';
}

export interface ResolveAddItemOptions {
	apps?: ReadonlyArray<SwitcherApp>;
	context?: SwitcherContext;
	environment?: SwitcherEnvironment;
	/**
	 * The Ever Platform app this deployment is connected to. On a site it defaults to the catalog's Platform app
	 * for the environment; in an app it comes from the deployment (absent = self-hosted, not connected).
	 */
	platformUrl?: string | null;
	/** Inside Ever Platform with an organization open: the add page of that organization. */
	organizationHandle?: string | null;
	/** The app's own Apps settings page (apps only). */
	settingsHref?: string | null;
	strings?: Partial<SwitcherStrings>;
}

function platformAddUrl(platformUrl: string, organizationHandle: string | null | undefined): string | undefined {
	const base = httpUrl(platformUrl);
	if (!base) {
		return undefined;
	}
	const path = organizationHandle ? `/o/${encodeURIComponent(organizationHandle)}${PLATFORM_ADD_APP_PATH}` : PLATFORM_ADD_APP_PATH;
	return new URL(path, base).href;
}

/**
 * The add item, which is always there (PLAN §2.7). Site: "+ Create your App" → Ever Platform's add page for the
 * environment. App connected to Ever Platform: "+ Add" → that platform's add page. App on its own: "+ Add" →
 * the app's own Apps settings page, and no Ever host is named.
 */
export function resolveAddItem(options: ResolveAddItemOptions = {}): AddItem {
	const context = options.context ?? 'site';
	const environment = options.environment ?? 'prod';
	const strings = { ...SWITCHER_STRINGS_EN, ...options.strings };

	let platformUrl = options.platformUrl ?? undefined;
	if (!platformUrl && context === 'site') {
		const platform = options.apps?.find((app) => app.id === 'platform');
		platformUrl = platform?.app?.[environment] ?? platform?.app?.prod;
	}
	const platformHref = platformUrl ? platformAddUrl(platformUrl, options.organizationHandle) : undefined;

	if (context === 'site') {
		return {
			label: strings.createApp,
			ariaLabel: strings.createApp,
			href: platformHref ?? '#',
			target: 'platform'
		};
	}
	if (platformHref) {
		return { label: strings.add, ariaLabel: strings.addInPlatform, href: platformHref, target: 'platform' };
	}
	const settings = options.settingsHref || DEFAULT_SETTINGS_PATH;
	return { label: strings.add, ariaLabel: strings.addHere, href: `${settings}${SETTINGS_ADD_ANCHOR}`, target: 'settings' };
}

/** The page of Ever's website that shows every app. */
export const SITE_APPS_PATH = '/apps';

export interface BrowseItem {
	label: string;
	href: string;
}

export interface ResolveBrowseItemOptions {
	apps?: ReadonlyArray<SwitcherApp>;
	context?: SwitcherContext;
	environment?: SwitcherEnvironment;
	/** Its own address: http(s), or a path on this host (ever.co itself passes `/apps`). `false` leaves the link out. */
	browseHref?: string | false | null;
	strings?: Partial<SwitcherStrings>;
}

/**
 * "Browse All Apps", under the list on public sites: the page of Ever's website that shows every app, on the
 * website of the environment the site is in. Inside an app there is none: an app has its Apps settings instead.
 * Without an address (no Ever Platform entry in `apps`, and none given) there is none either.
 */
export function resolveBrowseItem(options: ResolveBrowseItemOptions = {}): BrowseItem | null {
	if ((options.context ?? 'site') !== 'site' || options.browseHref === false) {
		return null;
	}
	const strings = { ...SWITCHER_STRINGS_EN, ...options.strings };
	let href = safeAddress(options.browseHref);
	if (!href) {
		const platform = options.apps?.find((app) => app.id === 'platform');
		const site = platform ? siteLink(platform, options.environment ?? 'prod') : undefined;
		const base = site ? httpUrl(site) : undefined;
		href = base ? new URL(SITE_APPS_PATH, base).href : undefined;
	}
	return href ? { label: strings.browseAll, href } : null;
}
