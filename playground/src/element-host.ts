// The playground's hosts without React: the custom elements used the way an Angular template and a SolidJS
// component use them. Neither framework is installed here; each host makes the same DOM calls, in the same
// order, as that framework's compiled output does. What differs between the two is exactly what an element has
// to get right: when it is created, connected and defined, and when its properties arrive.
//
//   element.html?host=angular|solid&page=shell|site&placement=rail|header&view=settings&store=none
//               &current=<id>&own=<n>&theme=dark&hold=1&intro=0&consent=1|region
import {
	defineEverAppsSettings,
	defineEverElements,
	type EverAppRailElement,
	type EverAppSwitcherElement,
	type EverAppsSettingsElement
} from '../../src/app-switcher/element.js';
import { createAccountPrefsStore, createPrefsSession, type LauncherPrefs, type PrefsSession } from '../../src/app-switcher/index.js';
import { EVER_APP_ABOUT } from '../../src/catalog/about.js';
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
const isSettings = query.get('view') === 'settings' && !isSite;
const hasIntro = query.get('intro') !== '0';
// consent=1: a cookie box the page names to the element in its `intro-defer-while` attribute (not a fixed layer,
// so only the attribute finds it). consent=region: a fixed box that nothing names.
const hasConsent = query.get('consent') === '1';
const hasRegion = query.get('consent') === 'region';
// store=none: no session; the host keeps the set in a field and stores what the settings element reports.
const hasSession = !isSite && query.get('store') !== 'none';
document.documentElement.classList.toggle('dark', theme === 'dark');
document.documentElement.setAttribute('data-host', host);

interface HostWindow {
	__events: Array<{ type: string; detail: unknown }>;
	__prefs?: PrefsSession;
	__host?: { setCurrent(id: string): void; setPrefs(prefs: LauncherPrefs): void; element: HTMLElement; settings: HTMLElement | null };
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

const session = hasSession ? createPrefsSession({ userId: 'ada', store: createAccountPrefsStore(fakeBackend('account')) }) : null;
if (session) {
	page.__prefs = session;
}

const tag = isSite || placement === 'header' ? 'ever-app-switcher' : 'ever-app-rail';
const self = `element.html?${[`host=${host}`, `placement=${placement}`, `current=${current}`, `own=${own}`, theme ? 'theme=dark' : '', hasSession ? '' : 'store=none'].filter(Boolean).join('&')}`;
const settings: Record<string, unknown> = isSite
	? { apps: EVER_APPS }
	: { apps: EVER_APPS, yourApps: YOUR_APPS.slice(0, own), platformUrl: 'https://app.ever.co', settingsHref: `${self}&view=settings` };

// The page around the element, the same for both hosts.
const root = document.getElementById('root') as HTMLElement;
const pageBody = isSettings
	? '<h1>Apps settings</h1><div id="settings-slot"></div>'
	: '<h1>Tasks</h1><p><a href="#after">A link in the page</a></p>';
root.innerHTML = isSite
	? '<header class="pg-header"><div class="pg-bar"><div class="pg-brand" id="slot"></div><nav class="pg-nav" aria-label="Site"><a href="#products">Products</a></nav></div></header><main class="pg-main" id="top"><h1>A public site</h1><p><a href="#after">A link after the header</a></p></main>'
	: `<div class="pg-shell">${placement === 'rail' ? '<div id="slot" class="pg-slot"></div>' : ''}<div class="pg-shell-page"><header class="pg-shell-bar">${placement === 'header' ? '<span id="slot" class="pg-slot"></span>' : ''}<span class="pg-wordmark">workspace</span></header><main class="pg-shell-main" id="top">${pageBody}</main></div></div>`;
const slot = document.getElementById('slot') as HTMLElement;
if (hasConsent || hasRegion) {
	const box = document.createElement('div');
	box.className = hasRegion ? 'pg-consent pg-consent-region' : 'pg-consent pg-consent-abs';
	if (hasRegion) {
		box.setAttribute('role', 'region');
		box.setAttribute('aria-label', 'Cookies');
	}
	box.innerHTML = '<p>This site uses cookies.</p><button type="button">Accept</button>';
	box.querySelector('button')?.addEventListener('click', () => box.remove());
	document.body.append(box);
}

type EverElement = EverAppRailElement | EverAppSwitcherElement;
const EVENTS = ['ever-navigate', 'ever-open-change', 'ever-prefs-change'];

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
	if (!hasIntro) {
		element.setAttribute('intro', 'false');
	}
	if (hasConsent) {
		element.setAttribute('intro-defer-while', '.pg-consent');
	}
	slot.append(element);
	for (const type of EVENTS) {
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
		hasIntro ? '' : 'intro="false"',
		hasConsent ? 'intro-defer-while=".pg-consent"' : '',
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
	for (const type of EVENTS) {
		element.addEventListener(type, record);
	}
	slot.append(element);
	return element;
}

// The Apps settings page, wired the same two ways.
function settingsHost(element: EverElement): EverAppsSettingsElement {
	const blocks = document.createElement('ever-apps-settings') as EverAppsSettingsElement;
	blocks.setAttribute('current', current);
	blocks.setAttribute('placements', 'rail,header');
	blocks.setAttribute('default-placement', placement);
	blocks.setAttribute('docs-href', '/docs/apps');
	if (theme) {
		blocks.setAttribute('theme', theme);
	}
	const bind = () => {
		blocks.apps = EVER_APPS;
		blocks.yourApps = YOUR_APPS.slice(0, own);
		blocks.platformUrl = 'https://app.ever.co';
		blocks.about = EVER_APP_ABOUT;
	};
	const mountPoint = document.getElementById('settings-slot') as HTMLElement;
	for (const type of ['ever-navigate', 'ever-prefs-change']) {
		blocks.addEventListener(type, record);
	}
	if (host === 'solid') {
		// <ever-apps-settings prop:session={session}>: the element stores every change through the session.
		bind();
		if (session) {
			blocks.session = session;
		}
		mountPoint.append(blocks);
		return blocks;
	}
	mountPoint.append(blocks);
	bind();
	// <ever-apps-settings [prefs]="prefs()" (ever-prefs-change)="save($event.detail.prefs)">
	const save = (next: LauncherPrefs) => {
		if (session) {
			void session.update(() => next).catch(() => {});
		} else {
			blocks.prefs = next;
			element.prefs = next;
		}
	};
	blocks.addEventListener('ever-prefs-change', (event) => save((event as CustomEvent<{ prefs: LauncherPrefs }>).detail.prefs));
	if (session) {
		blocks.prefs = session.snapshot().prefs;
		session.subscribe(() => {
			blocks.prefs = session.snapshot().prefs;
			blocks.status = session.snapshot().status;
		});
	}
	return blocks;
}

const element = host === 'solid' ? solidHost() : angularHost();
const blocks = isSettings ? settingsHost(element) : null;
if (host === 'solid') {
	// The chunk with the elements arrives after the component has rendered.
	defineEverElements();
}
if (isSettings) {
	// The settings route registers its own element.
	defineEverAppsSettings();
}

page.__host = {
	element,
	settings: blocks,
	// A signal or a component field changes: the framework sets the bound property again.
	setCurrent(id) {
		element.current = id;
	},
	setPrefs(prefs) {
		element.prefs = prefs;
	}
};
