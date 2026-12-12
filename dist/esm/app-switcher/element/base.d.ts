import type { RailOptions } from '../dom/rail.js';
import type { PrefsSession } from '../prefs-session.js';
export type Parse = (value: string) => unknown;
/** A setting of an element: its property name, and the attribute that also sets it (text settings only). */
export interface Setting {
    name: string;
    attribute?: string;
    parse?: Parse;
}
export declare const text: Parse;
export declare const number: Parse;
export declare const list: Parse;
export declare const flag: Parse;
export declare const attribute: (name: string, parse?: Parse) => Setting;
export declare const property: (name: string) => Setting;
/** The settings the switcher and the rail share. */
export declare const SHARED: ReadonlyArray<Setting>;
export interface Block {
    update(): void;
    destroy(): void;
}
export type Emit = (name: string, detail: unknown, cancelable?: boolean) => boolean;
export type Read = () => Record<string, unknown>;
/** What every Ever element does the same way: settings as attributes and properties, one redraw per turn. */
export declare function createElementClass(settings: ReadonlyArray<Setting>, mount: (host: HTMLElement, read: Read, emit: Emit) => Block): CustomElementConstructor;
/** The settings as the renderers take them: the session's preferences when there is one, the element's own names mapped. */
export declare function blockOptions(read: Read, emit: Emit): Record<string, unknown>;
/** Registers a tag once. False on a server, where there is no registry. */
export declare function defineOnce(tag: string, settings: ReadonlyArray<Setting>, mount: (host: HTMLElement, read: Read, emit: Emit) => Block): boolean;
export type SharedSettings = Pick<RailOptions, 'apps' | 'current' | 'environment' | 'links' | 'lines' | 'strings' | 'platformUrl' | 'organizationHandle' | 'settingsHref' | 'addHref' | 'unlinked' | 'exclude' | 'yourApps' | 'prefs' | 'theme'> & {
    /** A preferences session: the element reads it, follows it and reports its changes as `ever-prefs-change`. */
    session?: PrefsSession | null;
};
