import { mountRail, type RailHandle, type RailOptions } from '../dom/rail.js';
import { type Block, blockOptions, defineOnce, type Emit, type Read, SHARED, type SharedSettings } from './base.js';

export const EVER_APP_RAIL_TAG = 'ever-app-rail';

function mountRailElement(host: HTMLElement, read: Read, emit: Emit): Block {
	const options = () => blockOptions(read, emit) as unknown as RailOptions;
	const handle: RailHandle = mountRail(host, options());
	return { update: () => handle.update(options()), destroy: () => handle.destroy() };
}

/** Registers `<ever-app-rail>`: the vertical bar. Does nothing on a server. */
export function defineEverAppRail(): boolean {
	return defineOnce(EVER_APP_RAIL_TAG, SHARED, mountRailElement);
}

/** `<ever-app-rail>` as TypeScript sees it. */
export interface EverAppRailElement extends HTMLElement, SharedSettings {}
