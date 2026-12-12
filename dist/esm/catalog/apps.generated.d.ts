import type { EverAppEntry } from './types.js';
export type EverAppId = 'platform' | 'works' | 'teams' | 'gauzy' | 'demand' | 'rec' | 'traduora' | 'tech' | 'one' | 'now' | 'ops' | 'pay' | 'fire' | 'pinler' | 'async' | 'hust' | 'open' | 'labs' | 'jobs';
/** Every Ever product, in display order. */
export declare const EVER_APPS: ReadonlyArray<EverAppEntry & {
    id: EverAppId;
}>;
