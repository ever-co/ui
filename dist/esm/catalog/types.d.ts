import type { EverFigure, EverTile } from '../tokens/types.js';
export type EverAppStatus = 'live' | 'beta' | 'soon';
export type EverEnvironment = 'prod' | 'stage' | 'dev';
/** `main`: the list. `more`: the entries the switcher and the rail draw after it, under a divider. */
export type EverAppGroup = 'main' | 'more';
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
    /** "soon": listed with a "Soon" chip. It is still a link when it has a host. */
    status: EverAppStatus;
    /** The figure's own colours: the header figure of the product's site, favicons, `<EverMark app>`. */
    figure: EverFigure;
    /** The tile it sits on in lists: its near-black background, the hairline, and a white figure. */
    tile: EverTile;
    group: EverAppGroup;
}
