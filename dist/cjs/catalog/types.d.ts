import type { EverFigure } from '../tokens/types.js';
export type EverAppStatus = 'live' | 'beta' | 'soon';
export type EverEnvironment = 'prod' | 'stage' | 'dev';
/** One Ever product as the switcher, the rail and the settings page know it. */
export interface EverAppEntry {
    /** Stable and lowercase: "platform", "gauzy", "one", … */
    id: string;
    /** Printed on rows: "Gauzy". Never translated. */
    shortName: string;
    /** "Ever Gauzy": what a screen reader hears and what a tooltip is titled. Never translated. */
    name: string;
    /** One line, at most 42 characters, no full stop. */
    line: string;
    /** The production website. Absent while the product has no public site. */
    site?: string;
    /** The website on the stage and dev environments, where it has its own host. */
    siteEnv?: {
        stage?: string;
        dev?: string;
    };
    /** The app hosts. Absent while there is no app. */
    app?: {
        prod?: string;
        stage?: string;
        dev?: string;
    };
    /** "soon": listed with a chip, and a link only where the host gives it one. */
    status: EverAppStatus;
    figure: EverFigure;
    group: 'ever';
    /** The fields that still wait for the owner's yes. */
    draft?: ReadonlyArray<'line' | 'about' | 'status'>;
}
