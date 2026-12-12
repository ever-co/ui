// What every Ever custom element does the same way. The classes are made inside functions, so that importing
// this file on a server (where HTMLElement does not exist) does nothing.
import type { NavigateDetail, RailOptions } from '../dom/rail.js';
import type { PrefsSession, PrefsSnapshot } from '../prefs-session.js';

export type Parse = (value: string) => unknown;

/** A setting of an element: its property name, and the attribute that also sets it (text settings only). */
export interface Setting {
	name: string;
	attribute?: string;
	parse?: Parse;
}

export const text: Parse = (value) => value;
export const number: Parse = (value) => (value.trim() === '' || Number.isNaN(Number(value)) ? undefined : Number(value));
export const list: Parse = (value) =>
	value
		.split(',')
		.map((item) => item.trim())
		.filter(Boolean);
export const flag: Parse = (value) => !['false', 'off', '0', 'no'].includes(value.trim().toLowerCase());

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
export const attribute = (name: string, parse: Parse = text): Setting => ({ name, attribute: kebab(name), parse });
export const property = (name: string): Setting => ({ name });

/** The settings the switcher and the rail share. */
export const SHARED: ReadonlyArray<Setting> = [
	property('apps'),
	attribute('current'),
	attribute('environment'),
	attribute('links'),
	property('lines'),
	property('strings'),
	attribute('platformUrl'),
	attribute('organizationHandle'),
	attribute('settingsHref'),
	attribute('addHref'),
	attribute('unlinked'),
	attribute('exclude', list),
	property('yourApps'),
	property('prefs'),
	property('session'),
	attribute('theme')
];

export interface Block {
	update(): void;
	destroy(): void;
}

export type Emit = (name: string, detail: unknown, cancelable?: boolean) => boolean;
export type Read = () => Record<string, unknown>;

/** What every Ever element does the same way: settings as attributes and properties, one redraw per turn. */
export function createElementClass(
	settings: ReadonlyArray<Setting>,
	mount: (host: HTMLElement, read: Read, emit: Emit) => Block
): CustomElementConstructor {
	class EverElement extends HTMLElement {
		static observedAttributes = settings.flatMap((setting) => (setting.attribute ? [setting.attribute] : []));

		_values = new Map<string, unknown>();
		_block: Block | null = null;
		_isQueued = false;
		_session: PrefsSession | null = null;
		_stopSession: (() => void) | null = null;

		connectedCallback() {
			// A framework may have set properties before this element was defined: they sit on the element itself and
			// hide the accessors below. They are moved in here.
			for (const { name } of settings) {
				if (Object.hasOwn(this, name)) {
					const value = (this as unknown as Record<string, unknown>)[name];
					delete (this as unknown as Record<string, unknown>)[name];
					(this as unknown as Record<string, unknown>)[name] = value;
				}
			}
			this._block = mount(
				this,
				() => this._read(),
				(name, detail, cancelable = false) =>
					this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable }))
			);
			this._watchSession();
		}

		disconnectedCallback() {
			this._stopSession?.();
			this._stopSession = null;
			this._session = null;
			this._block?.destroy();
			this._block = null;
		}

		attributeChangedCallback() {
			this._queue();
		}

		_get(setting: Setting): unknown {
			const value = this._values.get(setting.name);
			if (value !== undefined) {
				return value;
			}
			const raw = setting.attribute ? this.getAttribute(setting.attribute) : null;
			return raw === null ? undefined : (setting.parse ?? text)(raw);
		}

		_set(setting: Setting, value: unknown) {
			if (value === undefined || value === null) {
				this._values.delete(setting.name);
			} else {
				this._values.set(setting.name, value);
			}
			if (setting.name === 'session') {
				this._watchSession();
			}
			this._queue();
		}

		_read(): Record<string, unknown> {
			const options: Record<string, unknown> = {};
			for (const setting of settings) {
				const value = this._get(setting);
				if (value !== undefined) {
					options[setting.name] = value;
				}
			}
			return options;
		}

		// Several settings changed in one turn (a framework setting its bindings one by one) draw once.
		_queue() {
			if (!this._block || this._isQueued) {
				return;
			}
			this._isQueued = true;
			queueMicrotask(() => {
				this._isQueued = false;
				this._block?.update();
			});
		}

		// A preferences session given to the element: it is read, followed, and every change is passed on as an event.
		_watchSession() {
			const session = (this._values.get('session') as PrefsSession | undefined) ?? null;
			if (session === this._session || !this.isConnected) {
				return;
			}
			this._stopSession?.();
			this._session = session;
			this._stopSession = null;
			if (!session) {
				return;
			}
			this._stopSession = session.subscribe(() => {
				this._queue();
				this.dispatchEvent(
					new CustomEvent<PrefsSnapshot>('ever-prefs-change', { detail: session.snapshot(), bubbles: true, composed: true })
				);
			});
			if (session.snapshot().status === 'idle') {
				void session.load();
			}
		}
	}
	for (const setting of settings) {
		Object.defineProperty(EverElement.prototype, setting.name, {
			configurable: true,
			enumerable: true,
			get(this: EverElement) {
				return this._get(setting);
			},
			set(this: EverElement, value: unknown) {
				this._set(setting, value);
			}
		});
	}
	return EverElement;
}

/** The settings as the renderers take them: the session's preferences when there is one, the element's own names mapped. */
export function blockOptions(read: Read, emit: Emit): Record<string, unknown> {
	const { session, triggerClass, panelClass, apps, ...rest } = read();
	const options: Record<string, unknown> = {
		...rest,
		apps: Array.isArray(apps) ? apps : [],
		onNavigate: (detail: NavigateDetail, event: MouseEvent) => {
			// A host that cancels the event navigates itself: the link is not followed.
			if (!emit('ever-navigate', detail, true)) {
				event.preventDefault();
			}
		}
	};
	if (session) {
		options.prefs = (session as PrefsSession).snapshot().prefs;
	}
	if (triggerClass) {
		options.className = triggerClass;
	}
	if (panelClass) {
		options.panelClassName = panelClass;
	}
	return options;
}

/** Registers a tag once. False on a server, where there is no registry. */
export function defineOnce(
	tag: string,
	settings: ReadonlyArray<Setting>,
	mount: (host: HTMLElement, read: Read, emit: Emit) => Block
): boolean {
	if (typeof customElements === 'undefined' || typeof HTMLElement === 'undefined') {
		return false;
	}
	if (!customElements.get(tag)) {
		customElements.define(tag, createElementClass(settings, mount));
	}
	return true;
}

export type SharedSettings = Pick<
	RailOptions,
	| 'apps'
	| 'current'
	| 'environment'
	| 'links'
	| 'lines'
	| 'strings'
	| 'platformUrl'
	| 'organizationHandle'
	| 'settingsHref'
	| 'addHref'
	| 'unlinked'
	| 'exclude'
	| 'yourApps'
	| 'prefs'
	| 'theme'
> & {
	/** A preferences session: the element reads it, follows it and reports its changes as `ever-prefs-change`. */
	session?: PrefsSession | null;
};
