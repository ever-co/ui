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

export const SETTINGS_STRINGS_EN: SettingsStrings = {
	listTitle: 'Your switcher',
	listHelp: 'Choose the apps your switcher shows, pin the ones you use most and put them in your own order.',
	offline: 'Your saved settings could not be loaded. What you change now is kept in this browser only, until they load again.',
	show: 'Show',
	showName: 'Show {name}',
	showCurrent: 'The app you are in is always shown.',
	pin: 'Pin',
	pinName: 'Pin {name}',
	pinLimit: 'You can pin up to {count} apps. Unpin one first.',
	pinHidden: 'Show the app to pin it.',
	reorderName: 'Reorder {name}',
	reorderHint: 'Drag to reorder, or press the Up or Down arrow key.',
	moveUpName: 'Move {name} up',
	moveDownName: 'Move {name} down',
	moved: '{name} moved to place {position} of {count}.',
	youAreHere: 'You are here',
	details: 'Details',
	detailsName: 'Details of {name}',
	status: 'Status',
	statusLive: 'Available',
	statusBeta: 'Beta',
	statusSoon: 'Coming soon',
	openApp: 'Open app',
	website: 'Website',
	close: 'Close',
	placementTitle: 'Where it shows',
	placementHelp: 'The place of the switcher in this app.',
	placementSidebar: 'Sidebar',
	placementSidebarLine: 'At the top of the sidebar',
	placementHeader: 'Top bar',
	placementHeaderLine: 'In the bar across the top',
	placementRail: 'Left bar',
	placementRailLine: 'A narrow bar on the left edge, one tile for each app',
	addTitle: 'Add an app',
	addTextPlatform:
		'An app is a tool of your own that runs beside the Ever apps. You create it in Ever Platform, and it gets its own tile in your switcher.',
	addTextHere: 'An app is a tool of your own that runs beside the ones listed here. Once added, it gets its own tile in your switcher.',
	addButton: 'Add an app',
	docsLink: 'How apps are created',
	resetTitle: 'Reset to default',
	resetHelp: 'Shows every app again in the original order, with nothing pinned, and puts the switcher back in its usual place.',
	resetButton: 'Reset to default',
	resetConfirm: 'Reset your switcher?',
	resetYes: 'Reset',
	resetNo: 'Cancel',
	resetDone: 'Your switcher is back to default.'
};

/** Fills `{name}`-style places in a string. */
export function fillString(template: string, values: Readonly<Record<string, string | number>>): string {
	return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));
}
