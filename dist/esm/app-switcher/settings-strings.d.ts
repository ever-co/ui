/**
 * Every string the Apps settings blocks print or announce (PLAN §2.8). English here; a host passes its own for
 * other locales. `{name}`, `{position}` and `{count}` are filled in.
 */
export interface SettingsStrings {
    /** "Your switcher": the list of apps. */
    listTitle: string;
    listHelp: string;
    /** Shown under the help while the person's saved set cannot be read: changes stay in this browser meanwhile. */
    offline: string;
    /** The Show switch: the word beside it, and its accessible name. */
    show: string;
    showName: string;
    /** Said for the switch of the app the person is in. */
    showCurrent: string;
    /** The Pin toggle: the word on it, its accessible name, and why it cannot be pressed. */
    pin: string;
    pinName: string;
    pinLimit: string;
    pinHidden: string;
    /** The drag handle, the hint read with it, and the two buttons. */
    reorderName: string;
    reorderHint: string;
    moveUpName: string;
    moveDownName: string;
    /** Announced after a move. */
    moved: string;
    /** The note on the row of the app the person is in. */
    youAreHere: string;
    details: string;
    detailsName: string;
    /** The details drawer. */
    status: string;
    statusLive: string;
    statusBeta: string;
    statusSoon: string;
    openApp: string;
    website: string;
    close: string;
    /** "Where it shows". */
    placementTitle: string;
    placementHelp: string;
    placementSidebar: string;
    placementSidebarLine: string;
    placementHeader: string;
    placementHeaderLine: string;
    placementRail: string;
    placementRailLine: string;
    /** "Add an app": the text when the app is connected to Ever Platform, and when it is on its own. */
    addTitle: string;
    addTextPlatform: string;
    addTextHere: string;
    addButton: string;
    docsLink: string;
    /** "Reset to default". */
    resetTitle: string;
    resetHelp: string;
    resetButton: string;
    resetConfirm: string;
    resetYes: string;
    resetNo: string;
    resetDone: string;
}
export declare const SETTINGS_STRINGS_EN: SettingsStrings;
/** Fills `{name}`-style places in a string. */
export declare function fillString(template: string, values: Readonly<Record<string, string | number>>): string;
