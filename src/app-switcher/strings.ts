/** Every string the switcher prints or announces. English here; a host passes its own for other locales. */
export interface SwitcherStrings {
	/** The popup's title on public sites. */
	title: string;
	/** The accessible name of the list of apps. */
	listLabel: string;
	/** The accessible name of the figure that opens the popup. */
	triggerLabel: string;
	/** Chips. */
	soon: string;
	beta: string;
	/** Said after the current app's name. */
	current: string;
	/** The add item on public sites (the "+" is drawn, not typed). */
	createApp: string;
	/** The link under the list on public sites, to the page that shows every app. */
	browseAll: string;
	/** The add item inside apps. */
	add: string;
	/** Its accessible name when it leads to Ever Platform. */
	addInPlatform: string;
	/** Its accessible name when it leads to the app's own settings (self-hosted, not connected). */
	addHere: string;
	/** The gear, inside apps only. */
	settings: string;
	/** Section headings inside apps. */
	pinned: string;
	everApps: string;
	yourApps: string;
	/** The accessible name of the second list, the one under the divider. It has no heading on screen. */
	moreApps: string;
}

export const SWITCHER_STRINGS_EN: SwitcherStrings = {
	title: 'Ever Platforms & Apps',
	listLabel: 'Ever platforms and apps',
	triggerLabel: 'Switch to another Ever platform or app',
	soon: 'Soon',
	beta: 'Beta',
	current: 'current',
	createApp: 'Create your App',
	browseAll: 'Browse All Apps',
	add: 'Add',
	addInPlatform: 'Add your own apps in Ever Platform',
	addHere: 'Add an app',
	settings: 'Apps settings',
	pinned: 'Pinned',
	everApps: 'Ever apps',
	yourApps: 'Your apps',
	moreApps: 'More from Ever'
};
