import { type SwitcherOptions } from '../dom/popup.js';
import { type SharedSettings } from './base.js';
export declare const EVER_APP_SWITCHER_TAG = "ever-app-switcher";
/** Registers `<ever-app-switcher>`: the figure that opens the list. Does nothing on a server. */
export declare function defineEverAppSwitcher(): boolean;
/** `<ever-app-switcher>` as TypeScript sees it. */
export interface EverAppSwitcherElement extends HTMLElement, SharedSettings, Pick<SwitcherOptions, 'context' | 'browseHref' | 'intro' | 'cancelZone' | 'introDeferWhile' | 'markSize' | 'mark' | 'panelStyle'> {
    triggerClass?: string;
    panelClass?: string;
    /** Opens and pins the list, as a press on the figure does. */
    open(): void;
    close(): void;
}
