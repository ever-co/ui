import { bump, type MarkColorInput, markHtml } from '../../mark/index.js';
import { attribute, type Block, defineOnce, flag, number, property, type Read, type Setting } from './base.js';

export const EVER_MARK_TAG = 'ever-mark';

const MARK: ReadonlyArray<Setting> = [
	attribute('app'),
	attribute('from'),
	attribute('to'),
	attribute('via'),
	property('onDark'),
	attribute('size', number),
	attribute('spin', flag),
	attribute('theme'),
	attribute('weight', number),
	attribute('label')
];

function mountMarkElement(host: HTMLElement, read: Read): Block {
	let drawn = '';
	const draw = () => {
		const { label, ...rest } = read();
		const html = markHtml({
			...(rest as MarkColorInput & { size?: number; spin?: boolean; theme?: 'light' | 'dark'; weight?: number }),
			...(label ? { title: String(label) } : {})
		});
		// Each figure gets its own gradient id, so the text differs on every call: compare what was asked for instead.
		const asked = JSON.stringify(read());
		if (asked !== drawn) {
			host.innerHTML = html;
			drawn = asked;
		}
	};
	(host as unknown as { bump: () => void }).bump = () => bump(host.querySelector('svg'));
	draw();
	return {
		update: draw,
		destroy() {
			host.innerHTML = '';
			drawn = '';
		}
	};
}

/** Registers `<ever-mark>`: the figure. Does nothing on a server. */
export function defineEverMark(): boolean {
	return defineOnce(EVER_MARK_TAG, MARK, mountMarkElement);
}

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
