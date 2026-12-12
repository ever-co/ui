import { mountSettings, type SettingsHandle, type SettingsOptions } from '../dom/settings.js';
import { EMPTY_PREFS, type LauncherPrefs } from '../prefs.js';
import type { PrefsSession } from '../prefs-session.js';
import {
	attribute,
	type Block,
	blockOptions,
	defineOnce,
	type Emit,
	list,
	number,
	property,
	type Read,
	type Setting,
	SHARED,
	type SharedSettings
} from './base.js';

export const EVER_APPS_SETTINGS_TAG = 'ever-apps-settings';

const SETTINGS: ReadonlyArray<Setting> = [
	...SHARED,
	property('settingsStrings'),
	attribute('status'),
	attribute('placements', list),
	attribute('defaultPlacement'),
	attribute('docsHref'),
	property('about'),
	attribute('parts', list),
	attribute('headingLevel', number)
];

function mountSettingsElement(host: HTMLElement, read: Read, emit: Emit): Block {
	const options = (): SettingsOptions => {
		const session = (read().session as PrefsSession | undefined) ?? null;
		const base = blockOptions(read, emit) as unknown as SettingsOptions;
		const shown = (): LauncherPrefs => base.prefs ?? EMPTY_PREFS;
		return {
			...base,
			...(session ? { status: session.snapshot().status } : {}),
			// With a session the change is stored through it, and the session's own change is the event. Without one
			// the event carries the changed set: the host stores it and sets `prefs`.
			onChange: (change, what) => {
				if (session) {
					session.update(change).catch(() => {});
				} else {
					emit('ever-prefs-change', { prefs: change(shown()), what });
				}
			},
			onReset: () => {
				if (session) {
					session.reset().catch(() => {});
				} else {
					emit('ever-prefs-change', { prefs: { ...EMPTY_PREFS, version: shown().version }, what: { kind: 'reset' } });
				}
			}
		};
	};
	const handle: SettingsHandle = mountSettings(host, options());
	return { update: () => handle.update(options()), destroy: () => handle.destroy() };
}

/** Registers `<ever-apps-settings>`: the Apps settings page's blocks. Does nothing on a server. */
export function defineEverAppsSettings(): boolean {
	return defineOnce(EVER_APPS_SETTINGS_TAG, SETTINGS, mountSettingsElement);
}

/** `<ever-apps-settings>` as TypeScript sees it. */
export interface EverAppsSettingsElement
	extends HTMLElement,
		Omit<SharedSettings, 'prefs'>,
		Pick<
			SettingsOptions,
			'prefs' | 'settingsStrings' | 'status' | 'placements' | 'defaultPlacement' | 'docsHref' | 'about' | 'parts' | 'headingLevel'
		> {}
