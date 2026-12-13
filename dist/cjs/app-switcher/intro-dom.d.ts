import { INTRO_RIPPLE_SIZE, type IntroGate, type IntroPhase } from './intro.js';
import { type TimerApi } from './timers.js';
export interface IntroHost {
    /** The button that opens the list. */
    trigger: HTMLElement;
    /** The figure inside it: the pointer aims at its centre and it bumps. */
    mark(): Element | null;
    /** The open list, so a touch inside it is told from a touch elsewhere. */
    panel(): Element | null;
    /** Opens the list without moving focus; false when it is open already. */
    open(): boolean;
    /** Closes the list unless the visitor took it over. */
    close(): void;
    /** True once the visitor opened the list. The sequence's own showing does not count: after a box sent it back
     * to waiting with the list open, it runs again once the box is answered. */
    hasShown(): boolean;
    /**
     * The area whose mouse movement cancels the sequence: an element, or a selector (the figure's closest ancestor
     * that matches, else the first match in the page). Default: the closest ancestor marked
     * `data-ever-sw-cancel-zone`, else the header the figure is in (`<header>` or `role="banner"`, else the closest
     * `<nav>`), else the figure's parent.
     */
    cancelZone?: Element | string | null | undefined;
    /**
     * A selector for layers that may cover the list's place, besides the built-in ones (a `data-ever-sw-defer`
     * mark, dialogs): while one of them is on screen there, the sequence waits.
     */
    deferWhile?: string | null | undefined;
    gate?: IntroGate;
    timers?: TimerApi;
    onPhase?: (phase: IntroPhase) => void;
}
export interface IntroHandle {
    /** The visitor hovered or pressed the open list: the pointer goes, the list is theirs. */
    taken(): void;
    dispose(): void;
}
/**
 * Starts the first-visit sequence for one figure, if this is the visitor's first page load on this site and no
 * other figure on the page took it. Runs on public sites only: the caller does not call it in an app. Returns
 * a handle to stop it; stopping removes everything it drew.
 */
export declare function startIntro(host: IntroHost): IntroHandle;
export { INTRO_RIPPLE_SIZE };
