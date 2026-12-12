/**
 * `@ever-co/ui/catalog`: every Ever product, in display order. It carries Ever hostnames, so open-source cores
 * that self-hosters run must not import it: they pass their own entries to the switcher instead.
 */
import { EVER_APPS } from './apps.generated.js';
import type { EverAppEntry, EverEnvironment } from './types.js';

export type { EverTile } from '../tokens/types.js';
export type { EverAppId } from './apps.generated.js';
export { EVER_APP_DRAFTS, EVER_APP_GROUPS, EVER_APPS } from './apps.generated.js';
export type { EverAppEntry, EverAppGroup, EverAppStatus, EverEnvironment } from './types.js';

/** A line may be at most this long, so it never needs a third row in the switcher. */
export const LINE_MAX_LENGTH = 42;

export function getEverApp(id: string): EverAppEntry | undefined {
	return EVER_APPS.find((app) => app.id === id);
}

/** The message key of an app's line, for hosts that translate: "apps.gauzy.line". */
export function lineKey(id: string): string {
	return `apps.${id}.line`;
}

/** The message key of an app's longer text: "apps.gauzy.about". */
export function aboutKey(id: string): string {
	return `apps.${id}.about`;
}

/** The English lines under their message keys, as a base for a host's own locale files. */
export function englishLines(): Record<string, string> {
	const lines: Record<string, string> = {};
	for (const app of EVER_APPS) {
		lines[lineKey(app.id)] = app.line;
	}
	return lines;
}

/**
 * The link of every Ever app on Ever's own hosting, for an environment: its app, or its website when it has no
 * app there (Ever Fire, Ever Open and Ever Labs have none by nature). This is what
 * Ever's own deployments give the switcher inside an app; a self-hosted deployment gives its own links, or none.
 */
export function everAppLinks(environment: EverEnvironment = 'prod'): Record<string, string> {
	const links: Record<string, string> = {};
	for (const app of EVER_APPS) {
		const site = environment === 'prod' ? app.site : (app.siteEnv?.[environment] ?? app.site);
		const link = app.app?.[environment] ?? site;
		if (link) {
			links[app.id] = link;
		}
	}
	return links;
}
