import type { SwitcherEntry } from './links.js';
import { type LauncherPlacement, type LauncherPrefs } from './prefs.js';
/** The most entries a person can pin: the rail's top zone and the popup's first grid stay short. */
export declare const PIN_LIMIT = 6;
/** One row of "Your switcher" on the Apps settings page (PLAN §2.8). */
export interface SettingsRow {
    entry: SwitcherEntry;
    isHidden: boolean;
    isPinned: boolean;
    /** False for the app the person is in: it cannot be hidden. */
    canHide: boolean;
    /** False for a row that is not pinned when it is hidden or the pin limit is reached. A pinned row can always be unpinned. */
    canPin: boolean;
    canMoveUp: boolean;
    canMoveDown: boolean;
    /** The list it is in: Ever's main list, Ever's second list (under the divider), or the person's own apps. */
    list: 'ever' | 'more' | 'yours';
    /** Its place among the rows of its list, from 1, and how many rows the list has. */
    position: number;
    groupSize: number;
}
/** The rows to draw: every entry (resolved without preferences), with what the person set on it. */
export declare function settingsRows(entries: ReadonlyArray<SwitcherEntry>, prefs: LauncherPrefs | null | undefined): SettingsRow[];
/** Shows or hides an entry. The app the person is in cannot be hidden. */
export declare function setHidden(prefs: LauncherPrefs, id: string, isHidden: boolean, entries: ReadonlyArray<SwitcherEntry>): LauncherPrefs;
/** Pins or unpins an entry. Pinned entries follow the order of the list; no more than `PIN_LIMIT` can be pinned. */
export declare function setPinned(prefs: LauncherPrefs, id: string, isPinned: boolean, entries: ReadonlyArray<SwitcherEntry>): LauncherPrefs;
/** Moves an entry to a place among the rows of its own list (from 1). Out-of-range places are clamped. */
export declare function moveEntry(prefs: LauncherPrefs, id: string, toPosition: number, entries: ReadonlyArray<SwitcherEntry>): LauncherPrefs;
/** Moves an entry up (`-1`) or down (`+1`) among the rows of its list. */
export declare function moveEntryBy(prefs: LauncherPrefs, id: string, delta: number, entries: ReadonlyArray<SwitcherEntry>): LauncherPrefs;
/** Where the switcher sits. `undefined` clears the choice: the app's own default applies. */
export declare function setPlacement(prefs: LauncherPrefs, placement: LauncherPlacement | undefined): LauncherPrefs;
/** "Reset to default": nothing hidden, pinned or moved, and no placement. The version stays: it is the base of the write. */
export declare function resetPrefs(prefs: LauncherPrefs): LauncherPrefs;
