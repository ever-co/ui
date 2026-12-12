import { type MarkColorInput } from '../../mark/index.js';
export declare const EVER_MARK_TAG = "ever-mark";
/** Registers `<ever-mark>`: the figure. Does nothing on a server. */
export declare function defineEverMark(): boolean;
/** `<ever-mark>` as TypeScript sees it. */
export interface EverMarkElement extends HTMLElement, MarkColorInput {
    size?: number;
    spin?: boolean;
    theme?: 'light' | 'dark';
    weight?: number;
    /** An accessible name. Without one the figure is hidden from assistive technology. */
    label?: string;
    /** Bumps the figure once. */
    bump(): void;
}
