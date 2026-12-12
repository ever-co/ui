import type { EverAppEntry, EverAppGroup } from './types.js';
export type EverAppId = 'si' | 'platform' | 'works' | 'teams' | 'gauzy' | 'demand' | 'rec' | 'traduora' | 'one' | 'ops' | 'pay' | 'fire' | 'pinler' | 'async' | 'hust' | 'now' | 'tech' | 'labs' | 'open';
/** Every Ever product, in display order. */
export declare const EVER_APPS: ReadonlyArray<EverAppEntry & {
    id: EverAppId;
}>;
/** The same ids by group, in display order: the main list, then the entries drawn under a divider. */
export declare const EVER_APP_GROUPS: ReadonlyArray<{
    id: EverAppGroup;
    apps: ReadonlyArray<EverAppId>;
}>;
/** The fields of an entry that still wait for the owner's yes. Not part of the entries: no page needs it. */
export declare const EVER_APP_DRAFTS: Readonly<Partial<Record<EverAppId, ReadonlyArray<'line' | 'about' | 'status'>>>>;
