import { mountSwitcher, type SwitcherHandle, type SwitcherOptions } from '../dom/popup.js';
import type { OpenState } from '../open-controller.js';
import {
	attribute,
	type Block,
	blockOptions,
	defineOnce,
	type Emit,
	flag,
	number,
	property,
	type Read,
	type Setting,
	SHARED,
	type SharedSettings
} from './base.js';

export const EVER_APP_SWITCHER_TAG = 'ever-app-switcher';

const SWITCHER: ReadonlyArray<Setting> = [
	...SHARED,
	attribute('context'),
	// `browse-href="false"` leaves the link out.
	attribute('browseHref', (value) => (value.trim().toLowerCase() === 'false' ? false : value)),
	attribute('intro', flag),
	attribute('cancelZone'),
	attribute('introDeferWhile'),
	attribute('markSize', number),
	property('mark'),
	attribute('triggerClass'),
	attribute('panelClass'),
	attribute('panelStyle')
];

function mountSwitcherElement(host: HTMLElement, read: Read, emit: Emit): Block {
	const options = (): SwitcherOptions =>
		({
			...blockOptions(read, emit),
			onOpenChange: (state: OpenState) => {
				emit('ever-open-change', state);
			}
		}) as unknown as SwitcherOptions;
	const handle: SwitcherHandle = mountSwitcher(host, options());
	(host as unknown as { open: () => void; close: () => void }).open = () => handle.open();
	(host as unknown as { open: () => void; close: () => void }).close = () => handle.close();
	return { update: () => handle.update(options()), destroy: () => handle.destroy() };
}

/** Registers `<ever-app-switcher>`: the figure that opens the list. Does nothing on a server. */
export function defineEverAppSwitcher(): boolean {
	return defineOnce(EVER_APP_SWITCHER_TAG, SWITCHER, mountSwitcherElement);
}

/** `<ever-app-switcher>` as TypeScript sees it. */
export interface EverAppSwitcherElement
	extends HTMLElement,
		SharedSettings,
		Pick<SwitcherOptions, 'context' | 'browseHref' | 'intro' | 'cancelZone' | 'introDeferWhile' | 'markSize' | 'mark' | 'panelStyle'> {
	triggerClass?: string;
	panelClass?: string;
	/** Opens and pins the list, as a press on the figure does. */
	open(): void;
	close(): void;
}
