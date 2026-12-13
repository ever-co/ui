/**
 * The first-visit sequence on public sites (PLAN §2.6): a drawn pointer glides to the figure, presses it, the
 * figure bumps, the list opens, stays and closes. It shows where the list comes from. This file is the state
 * machine and the once-per-visitor gate; `intro-dom.ts` draws it.
 */
import { type TimerApi } from './timers.js';
/** Milliseconds from the moment the page is visible with the figure on screen. */
export declare const INTRO_TIMING: {
    /** The pointer appears (fades in over `pointerFadeMs`). */
    readonly pointerAt: 900;
    readonly pointerFadeMs: 120;
    /** It glides to the figure, ease-out, on a slightly curved path. */
    readonly glideMs: 600;
    /** It presses: 1 → 0.88 → 1, and a ring ripples out from its tip. */
    readonly pressAt: 1500;
    readonly pressMs: 120;
    /** The figure bumps: 1 → 1.18 → 1 in 250 ms; the turn goes on. */
    readonly bumpAt: 1560;
    /** The list opens at the bump's peak. Focus does not move. */
    readonly openAt: 1680;
    /** It stays this long, as the bare peek did. */
    readonly holdMs: 2500;
    /** The pointer drifts away and fades just before the list closes. */
    readonly leaveMs: 200;
    readonly closeAt: 4180;
    /** Reduced motion: a still ring around the figure for this long, and nothing else. */
    readonly ringMs: 3000;
};
/** Where the pointer starts, relative to the figure's centre. */
export declare const INTRO_POINTER_START: {
    readonly x: 120;
    readonly y: 90;
};
export declare const INTRO_RIPPLE_SIZE = 24;
export declare const INTRO_DRIFT_PX = 16;
/** Scrolling further than this cancels the sequence. */
export declare const INTRO_SCROLL_CANCEL_PX = 40;
export declare const INTRO_STORAGE_KEY = "ever-switcher-intro-seen";
/**
 * What may cover the place where the list opens: a consent box, a dialog. While one is on screen there, the
 * sequence waits. A site marks any other layer with `data-ever-sw-defer`, or names it in `introDeferWhile`. A
 * box with `position: fixed` over that place counts without a mark; `data-ever-sw-defer="false"` on a fixed bar
 * of the site's own says that it is no reason to wait.
 */
export declare const INTRO_DEFER_SELECTOR = "[data-ever-sw-defer]:not([data-ever-sw-defer=false]),[role=dialog],[role=alertdialog],[aria-modal=true],dialog[open]";
/** How often a waiting sequence looks whether the layer has gone, and how long it keeps looking. */
export declare const INTRO_DEFER_POLL_MS = 400;
export declare const INTRO_DEFER_LIMIT_MS = 300000;
/** The room the list takes under the figure, for telling whether a layer covers it. */
export declare const INTRO_PANEL_ROOM: {
    readonly width: 544;
    readonly height: 640;
};
/**
 * A page address with `?ever-intro=1` shows the sequence on that load whether or not the visitor has seen it,
 * and writes nothing: a way to look at it again on any site.
 */
export declare const INTRO_REPLAY_PARAM = "ever-intro";
export type IntroPhase = 'idle' | 'approach' | 'press' | 'open' | 'hold' | 'close' | 'ring' | 'done' | 'cancelled';
/** `pointer`: mouse devices. `touch`: a tap dot on the figure instead of an arrow. `ring`: reduced motion. */
export type IntroVariant = 'pointer' | 'touch' | 'ring';
/**
 * Why a running sequence stops. `pointer`: the visitor moved the mouse over the header. `taken`: the visitor
 * hovered or pressed the open list, which is theirs from then on.
 */
export type IntroCancelReason = 'pointer' | 'scroll' | 'key' | 'touch' | 'hidden' | 'offscreen' | 'layer' | 'taken' | 'dispose';
/** What the machine asks its host to do. Every call is transform or opacity only: nothing shifts. */
export interface IntroEffects {
    /**
     * Asked just before the pointer appears, and again just before the press: figure on screen, page visible,
     * list never opened yet, nothing over the place where it opens.
     */
    canRun(): boolean;
    showPointer(variant: 'pointer' | 'touch'): void;
    press(): void;
    bump(): void;
    /** Opens the list without moving focus. False when it is open already: the sequence then ends. */
    open(): boolean;
    /** The pointer drifts away and fades. */
    leavePointer(): void;
    /** Closes the list unless the visitor took it over. */
    close(): void;
    /** Takes the pointer away at once. */
    removePointer(): void;
    showRing(): void;
    hideRing(): void;
}
export interface IntroMachine {
    phase(): IntroPhase;
    /** t = 0. Does nothing when it already ran. */
    start(): void;
    cancel(reason: IntroCancelReason): void;
}
/** `idle → approach → press → open → hold → close → done`, or `idle → ring → done` under reduced motion. */
export declare function createIntroMachine(options: {
    variant: IntroVariant;
    effects: IntroEffects;
    timers?: TimerApi;
    onPhase?: (phase: IntroPhase) => void;
}): IntroMachine;
/** The once-per-visitor flag. `get` answers null when storage cannot be read: then the sequence never runs. */
export interface IntroStorage {
    get(): boolean | null;
    /** True when the flag was written. */
    set(): boolean;
    /** Takes the flag away again, after a load on which the sequence could not be shown. */
    clear?(): void;
}
export declare function browserIntroStorage(key?: string): IntroStorage;
export interface IntroGate {
    /**
     * Asked by every figure on the page once the page can be seen (a page loaded in a background tab is asked
     * when its tab is first looked at). True on a visitor's first page load only; the flag is written at that
     * moment, so a later load never runs the sequence, whatever happened to this one.
     */
    isFirstLoad(): boolean;
    /** False for a visitor who has had their first load, or whose storage cannot be read: nothing will run. */
    isOpen?(): boolean;
    /** The first figure that is on screen takes the sequence; a second copy (phone bar, menu) never runs it. */
    take(): boolean;
    /**
     * Undoes `isFirstLoad` and `take`: a layer came up over the list's place before the list opened. The flag is
     * taken away, so this load, or the next one, can still be the first. For the figure that runs the sequence,
     * and only until its list opens.
     */
    giveBack?(): void;
}
/** One gate per loaded page. */
export declare function createIntroGate(storage: IntroStorage): IntroGate;
/** The gate of this page load, backed by `localStorage`; with `?ever-intro=1` in the address, by nothing. */
export declare function pageIntroGate(): IntroGate;
/** Which variant this device gets. */
export declare function pickIntroVariant(media: {
    reducedMotion: boolean;
    coarsePointer: boolean;
}): IntroVariant;
