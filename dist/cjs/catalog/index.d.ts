import type { EverAppEntry, EverEnvironment } from './types.js';
export type { EverTile } from '../tokens/types.js';
export type { EverAppId } from './apps.generated.js';
export { EVER_APP_DRAFTS, EVER_APP_GROUPS, EVER_APPS } from './apps.generated.js';
export type { EverAppEntry, EverAppGroup, EverAppStatus, EverEnvironment } from './types.js';
/** A line may be at most this long, so it never needs a third row in the switcher. */
export declare const LINE_MAX_LENGTH = 42;
export declare function getEverApp(id: string): EverAppEntry | undefined;
/** The message key of an app's line, for hosts that translate: "apps.gauzy.line". */
export declare function lineKey(id: string): string;
/** The message key of an app's longer text: "apps.gauzy.about". */
export declare function aboutKey(id: string): string;
/** The English lines under their message keys, as a base for a host's own locale files. */
export declare function englishLines(): Record<string, string>;
/**
 * The link of every Ever app on Ever's own hosting, for an environment: its app, or its website when it has no
 * app there (Ever Fire, Ever Open and Ever Labs have none by nature). This is what
 * Ever's own deployments give the switcher inside an app; a self-hosted deployment gives its own links, or none.
 */
export declare function everAppLinks(environment?: EverEnvironment): Record<string, string>;
