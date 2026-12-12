import type { EverFigure } from '../tokens/types.js';
import { type SwitcherStrings } from './strings.js';
export type SwitcherContext = 'site' | 'app';
export type SwitcherEnvironment = 'prod' | 'stage' | 'dev';
/** What the switcher needs to know about an app. A catalog entry fits; so does a host's own list. */
export interface SwitcherApp {
    id: string;
    shortName: string;
    name: string;
    line: string;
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
    figure: EverFigure;
    /** Where the cell leads, in the same tab. Absent = not a link ("Soon", or the app the person is in). */
    href?: string;
    isCurrent: boolean;
    chip?: 'soon' | 'beta';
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
/**
 * Turns the catalog into the cells to draw. An entry is a link only when a URL exists for where the person is:
 * the host's link for that id, else on a site its website and in an app its app (or its website when it has no
 * app). Without one it is listed with a "Soon" chip. The current app is never a link.
 */
export declare function resolveEntries(options: ResolveEntriesOptions): SwitcherEntry[];
/** Where the add item leads in Ever Platform, from a site and from an app: the page that adds an app. */
export declare const PLATFORM_ADD_APP_PATH = "/apps?add=app";
/**
 * Ever Platform's start page for a visitor without an account. Not the default yet: on 2026-12-12 it is on only
 * on dev and cannot create an app. A site that wants it gives the add item its own address (`addHref`).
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
