// The playground's hosts without React: the custom elements used the way an Angular template and a SolidJS
// component use them. Neither framework is installed here; each host makes the same DOM calls, in the same
// order, as that framework's compiled output does. What differs between the two is exactly what an element has
// to get right: when it is created, connected and defined, and when its properties arrive.
//
//   element.html?host=angular|solid&page=shell|site&placement=rail|header&current=<id>&own=<n>&theme=dark&hold=1
import { defineEverElements, type EverAppRailElement, type EverAppSwitcherElement } from '../../src/app-switcher/element.js';
import { createAccountPrefsStore, createPrefsSession, type LauncherPrefs, type PrefsSession } from '../../src/app-switcher/index.js';
import { EVER_APPS } from '../../src/catalog/index.js';
import { fakeBackend } from './fake-backend.js';
import { YOUR_APPS } from './sample.js';

const query = new URLSearchParams(window.location.search);
const host = query.get('host') === 'solid' ? 'solid' : 'angular';
const isSite = query.get('page') === 'site';
const placement = query.get('placement') === 'header' ? 'header' : 'rail';
const current = query.get('current') ?? 'gauzy';
const own = Math.max(0, Math.min(6, Number(query.get('own') ?? 0) || 0));
const hold = query.get('hold') === '1';
const theme = query.get('theme') === 'dark' ? 'dark' : undefined;
document.documentElement.classList.toggle('dark', theme === 'dark');
document.documentElement.setAttribute('data-host', host);

interface HostWindow {
	__events: Array<{ type: string; detail: unknown }>;
	__prefs?: PrefsSession;
	__host?: { setCurrent(id: string): void; setPrefs(prefs: LauncherPrefs): void; element: HTMLElement };
}
const page = window as unknown as HostWindow;
page.__events = [];

const record = (event: Event) => {
	const detail = (event as CustomEvent).detail as Record<string, unknown>;
	// The entry object is left out of the record: the tests compare plain values.
	const { entry: _entry, ...plain } = detail ?? {};
	page.__events.push({ type: event.type, detail: plain });
	if (event.type === 'ever-navigate' && hold) {
		event.preventDefault();
	}
};

const session = isSite ? null : createPrefsSession({ userId: 'ada', store: createAccountPrefsStore(fakeBackend('account')) });
if (session) {
	page.__prefs = session;
}

const tag = isSite || placement === 'header' ? 'ever-app-switcher' : 'ever-app-rail';
const settings: Record<string, unknown> = isSite
	? { apps: EVER_APPS }
	: { apps: EVER_APPS, yourApps: YOUR_APPS.slice(0, own), platformUrl: 'https://app.ever.co', settingsHref: '?page=shell&view=settings' };

// The page around the element, the same for both hosts.
const root = document.getElementById('root') as HTMLElement;
root.innerHTML = isSite
	? '<header class="pg-header"><div class="pg-bar"><div class="pg-brand" id="slot"></div><nav class="pg-nav" aria-label="Site"><a href="#products">Products</a></nav></div></header><main class="pg-main" id="top"><h1>A public site</h1><p><a href="#after">A link after the header</a></p></main>'
	: `<div class="pg-shell">${placement === 'rail' ? '<div id="slot" class="pg-slot"></div>' : ''}<div class="pg-shell-page"><header class="pg-shell-bar">${placement === 'header' ? '<span id="slot" class="pg-slot"></span>' : ''}<span class="pg-wordmark">workspace</span></header><main class="pg-shell-main" id="top"><h1>Tasks</h1><p><a href="#after">A link in the page</a></p></main></div></div>`;
const slot = document.getElementById('slot') as HTMLElement;

type EverElement = EverAppRailElement | EverAppSwitcherElement;

function angularHost(): EverElement {
	// main.ts registers the elements before the app renders (the component declares CUSTOM_ELEMENTS_SCHEMA).
	defineEverElements();
	// <ever-app-rail current="gauzy" [apps]="apps" [yourApps]="yourApps" [prefs]="prefs()" (ever-navigate)="go($event)">
	// Angular creates the element, writes the static attributes, appends it, adds the listeners, and then sets each
	// bound property during change detection.
	const element = document.createElement(tag) as EverElement;
	element.setAttribute('current', current);
	if (isSite) {
		element.setAttribute('context', 'site');
	} else if (tag === 'ever-app-switcher') {
		element.setAttribute('context', 'app');
	}
	if (theme) {
		element.setAttribute('theme', theme);
	}
	slot.append(element);
	for (const type of ['ever-navigate', 'ever-open-change', 'ever-prefs-change']) {
		element.addEventListener(type, record);
	}
	for (const [name, value] of Object.entries(settings)) {
		(element as unknown as Record<string, unknown>)[name] = value;
	}
	// An Angular service holds the session and the component binds [prefs] to its signal.
	if (session) {
		session.subscribe(() => {
			element.prefs = session.snapshot().prefs;
		});
		void session.load();
	}
	return element;
}

function solidHost(): EverElement {
	// const tmpl = template(`<ever-app-rail current="gauzy">`): Solid parses the markup once and imports a copy
	// for each use. Its effects set the `prop:` bindings and add the `on:` listeners before the element is in the
	// page. Here the elements are also registered late (a lazily loaded chunk), so the properties arrive before
	// the element is defined: the element has to pick them up when it upgrades.
	const template = document.createElement('template');
	const attributes = [
		`current="${current}"`,
		isSite ? 'context="site"' : tag === 'ever-app-switcher' ? 'context="app"' : '',
		theme ? `theme="${theme}"` : ''
	]
		.filter(Boolean)
		.join(' ');
	template.innerHTML = `<${tag} ${attributes}></${tag}>`;
	const element = document.importNode(template.content.firstChild as HTMLElement, true) as EverElement;
	for (const [name, value] of Object.entries(settings)) {
		(element as unknown as Record<string, unknown>)[name] = value;
	}
	// <ever-app-rail prop:session={session} on:ever-prefs-change={…}>: the element follows the session itself.
	if (session) {
		element.session = session;
	}
	for (const type of ['ever-navigate', 'ever-open-change', 'ever-prefs-change']) {
		element.addEventListener(type, record);
	}
	slot.append(element);
	defineEverElements();
	return element;
}

const element = host === 'solid' ? solidHost() : angularHost();
page.__host = {
	element,
	// A signal or a component field changes: the framework sets the bound property again.
	setCurrent(id) {
		element.current = id;
	},
	setPrefs(prefs) {
		element.prefs = prefs;
	}
};
