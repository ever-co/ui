import type { EverFigure, EverTile } from '../tokens/types.js';
import { type SwitcherStrings } from './strings.js';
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
    siteEnv?: {
        stage?: string;
        dev?: string;
    };
    app?: {
        prod?: string;
        stage?: string;
        dev?: string;
    };
    status: 'live' | 'beta' | 'soon';
    figure: EverFigure;
    /** The tile its figure sits on in lists. Without one it gets the neutral tile. */
    tile?: EverTile;
    /** `more`: drawn after the main list, under a divider. Anything else: the main list. */
    group?: string;
}
/** `id=url` pairs as one string (today's EVER_APP_LINKS), or the same as a map. */
export type LinkOverrides = string | Readonly<Record<string, string | undefined | null>> | null | undefined;
/**
 * Reads `id=url` pairs: `gauzy=https://gauzy.example.com,works=https://works.example.com`. Pairs are separated
 * by commas, semicolons or line breaks. Entries without `=`, ids that are not lowercase words and links that are
 * not http(s) are ignored; a later pair for the same id wins.
 */
export declare function parseAppLinks(raw: string | null | undefined): Record<string, string>;
/** The overrides as a clean map, whichever form the host gave them in. */
export declare function normalizeLinks(links: LinkOverrides): Record<string, string>;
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
export declare function siteLink(app: SwitcherApp, environment: SwitcherEnvironment): string | undefined;
/**
 * Turns the catalog into the cells to draw. An entry is a link only when a URL exists for where the person is:
 * the host's link for that id, else on a site its website and in an app its app (or its website when it has no
 * app). Without one it is listed with a "Soon" chip. A product whose status is "soon" carries the chip too, and
 * is still a link when it has an address. The current app is never a link.
 */
export declare function resolveEntries(options: ResolveEntriesOptions): SwitcherEntry[];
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
export declare function safeAddress(value: string | null | undefined, allowImageData?: boolean): string | undefined;
/** The person's own apps as cells. The one whose id is `current` is checked and is not a link. */
export declare function resolveYourApps(yourApps: ReadonlyArray<YourApp> | null | undefined, options?: {
    current?: string;
    strings?: Partial<SwitcherStrings>;
}): SwitcherEntry[];
/** Where the add item leads in Ever Platform, from a site and from an app: the page that adds an app. */
export declare const PLATFORM_ADD_APP_PATH = "/apps?add=app";
/**
 * Ever Platform's start page for a visitor without an account. Not the default: a site that wants it gives the
 * add item its own address (`addHref`).
 */
export declare const PLATFORM_START_PATH = "/start";
/** The section of an app's own Apps settings page that the add item opens when there is no platform link. */
export declare const SETTINGS_ADD_ANCHOR = "#add-an-app";
export declare const DEFAULT_SETTINGS_PATH = "/settings/apps";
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
/**
 * The add item, which is always there (PLAN §2.7). Site: "+ Create your App" → Ever Platform's add page for the
 * environment. App connected to Ever Platform: "+ Add" → that platform's add page. App on its own: "+ Add" →
 * the app's own Apps settings page, and no Ever host is named.
 */
export declare function resolveAddItem(options?: ResolveAddItemOptions): AddItem;
/** The page of Ever's website that shows every app. */
export declare const SITE_APPS_PATH = "/apps";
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
export declare function resolveBrowseItem(options?: ResolveBrowseItemOptions): BrowseItem | null;
