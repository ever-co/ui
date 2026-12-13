import { useEffect, useState } from 'react';
import { EverAppSwitcher } from '../../src/app-switcher/react.js';
import { EVER_APPS } from '../../src/catalog/index.js';
import { EverMark } from '../../src/mark/react.js';
import { Shell } from './shell.js';

export interface PageOptions {
	page: 'site' | 'app' | 'marks' | 'shell';
	current: string;
	environment: 'prod' | 'stage' | 'dev';
	theme: 'light' | 'dark';
	intro: boolean;
	standalone: boolean;
	exclude: string[];
	/** A second figure in the header, as a phone bar and a desktop bar would both carry one. */
	twin: boolean;
	/** The header sits below the first screen. */
	low: boolean;
	/** Where the add item leads, when the site says so itself. */
	add: string | undefined;
	/** Where "Browse All Apps" leads, when the site says so itself; `off` leaves the link out. */
	browse: string | undefined;
	/** The page scrolls inside <body>, not the window (as on sites whose <html> is one screen high). */
	bodyScroll: boolean;
	/** The shell page: the signed-in person ('' = signed out), where their set is kept, how many own apps they have. */
	user: string;
	store: 'account' | 'standalone' | 'browser';
	own: number;
	/** The app's own default for where the switcher sits, until the person chooses. */
	placement: 'sidebar' | 'header' | 'rail';
	view: 'tasks' | 'settings';
	/** The host takes a pick over (a client-side router): the browser does not navigate. */
	hold: boolean;
	/** The element the site's header is made of: some sites have a <nav> or a plain <div> and no <header>. */
	header: 'header' | 'nav' | 'div';
	/** A selector for the area whose mouse movement ends the first-visit sequence. */
	zone?: string;
	/**
	 * A layer on the page, for the first-visit sequence's wait. Marked ones: `dialog` (a bar across the bottom
	 * with `role="dialog"`), `hook` (a bar marked `data-ever-sw-defer`), `named` (a bar with a class only: the site
	 * names it in `introDeferWhile`); the last two are not `position: fixed`, so only the mark finds them. Unmarked
	 * ones with `position: fixed`: `region` (a box at the bottom left with `role="region"`, as a cookie box often
	 * is) and `plain` (a bar with nothing that says what it is). And what is no reason to wait: `aside` (a small
	 * dialog in the far corner), `sticky` (a sticky bar: part of the page), `chat` (a small fixed button under the
	 * list) and `off` (a fixed bar marked `data-ever-sw-defer="false"`).
	 */
	consent?: 'dialog' | 'hook' | 'named' | 'region' | 'plain' | 'aside' | 'sticky' | 'chat' | 'off';
	/** The box comes up this many milliseconds after the page, as one that waits for its script does. */
	consentAfter: number;
	/** The box sits under the list (a lower `z-index`): when it comes up with the list open, the list still covers it. */
	consentLow?: boolean;
}

type Consent = NonNullable<PageOptions['consent']>;
const CONSENTS: ReadonlyArray<Consent> = ['dialog', 'hook', 'named', 'region', 'plain', 'aside', 'sticky', 'chat', 'off'];

export function readOptions(search: string): PageOptions {
	const query = new URLSearchParams(search);
	const page = query.get('page');
	const environment = query.get('env');
	return {
		page: page === 'app' || page === 'marks' || page === 'shell' ? page : 'site',
		current: query.get('current') ?? 'platform',
		environment: environment === 'dev' || environment === 'stage' ? environment : 'prod',
		theme: query.get('theme') === 'dark' ? 'dark' : 'light',
		intro: query.get('intro') !== '0',
		standalone: query.get('standalone') === '1',
		exclude: (query.get('exclude') ?? '').split(',').filter(Boolean),
		twin: query.get('twin') === '1',
		low: query.get('low') === '1',
		add: query.get('add') ?? undefined,
		browse: query.get('browse') ?? undefined,
		bodyScroll: query.get('bodyscroll') === '1',
		user: query.get('user') ?? 'ada',
		store: query.get('store') === 'standalone' ? 'standalone' : query.get('store') === 'browser' ? 'browser' : 'account',
		own: Math.max(0, Math.min(6, Number(query.get('own') ?? 0) || 0)),
		placement: query.get('placement') === 'header' ? 'header' : query.get('placement') === 'sidebar' ? 'sidebar' : 'rail',
		view: query.get('view') === 'settings' ? 'settings' : 'tasks',
		hold: query.get('hold') === '1',
		header: query.get('header') === 'nav' ? 'nav' : query.get('header') === 'div' ? 'div' : 'header',
		...(query.get('zone') ? { zone: query.get('zone') as string } : {}),
		...(CONSENTS.includes(query.get('consent') as Consent) ? { consent: query.get('consent') as Consent } : {}),
		consentAfter: Number(query.get('consentAfter') ?? 0) || 0,
		consentLow: query.get('consentLow') === '1'
	};
}

const FILLER = Array.from({ length: 14 }, (_, index) => index);

function SiteHeader({ options }: { options: PageOptions }) {
	const product = EVER_APPS.find((app) => app.id === options.current);
	const Header = options.header;
	const Links = options.header === 'nav' ? 'div' : 'nav';
	return (
		<Header
			className="pg-header"
			aria-label={options.header === 'nav' ? 'Site' : undefined}
			data-ever-sw-cancel-zone={options.zone === 'attribute' ? '' : undefined}
		>
			<div className="pg-bar">
				<div className="pg-brand">
					<EverAppSwitcher
						apps={EVER_APPS}
						current={options.current}
						context="site"
						environment={options.environment}
						intro={options.intro}
						cancelZone={options.zone === 'attribute' ? undefined : options.zone}
						introDeferWhile={options.consent === 'named' ? '.pg-consent' : undefined}
						exclude={options.exclude}
						addHref={options.add}
						browseHref={options.browse === 'off' ? false : options.browse}
					/>
					<a className="pg-wordmark" href="#top" aria-label={`${product?.name ?? 'Ever'} home`}>
						ever<span>{product && product.id !== 'platform' ? ` ${product.shortName.toLowerCase()}` : ''}</span>
					</a>
				</div>
				<Links className="pg-nav" aria-label={Links === 'nav' ? 'Site' : undefined}>
					<a href="#products">Products</a>
					<a href="#pricing">Pricing</a>
					<a href="#docs">Docs</a>
					{options.twin ? (
						<EverAppSwitcher apps={EVER_APPS} current={options.current} context="site" intro={options.intro} markSize={24} />
					) : null}
				</Links>
			</div>
		</Header>
	);
}

function AppShell({ options }: { options: PageOptions }) {
	return (
		<header className="pg-header">
			<div className="pg-bar">
				<div className="pg-brand">
					<EverAppSwitcher
						apps={EVER_APPS}
						current={options.current}
						context="app"
						environment={options.environment}
						platformUrl={options.standalone ? null : 'https://app.ever.co'}
						settingsHref="/settings/apps"
						exclude={options.exclude}
					/>
					<span className="pg-wordmark">workspace</span>
				</div>
				<nav className="pg-nav" aria-label="App">
					<a href="#tasks">Tasks</a>
					<a href="#people">People</a>
				</nav>
			</div>
		</header>
	);
}

function Marks() {
	return (
		<main className="pg-main" id="top">
			<h1>Figures</h1>
			<ul className="pg-marks">
				{EVER_APPS.map((app) => (
					<li key={app.id}>
						<EverMark app={app.id} size={32} />
						<EverMark app={app.id} size={32} />
						<span>{app.name}</span>
					</li>
				))}
			</ul>
		</main>
	);
}

/** A cookie box as sites have them: over the lower part of the page until the visitor answers it. */
function ConsentBox({ kind, after, isLow }: { kind: Consent; after: number; isLow?: boolean }) {
	const [isShown, setShown] = useState(after === 0);
	useEffect(() => {
		if (after === 0) {
			return;
		}
		const timer = window.setTimeout(() => setShown(true), after);
		return () => window.clearTimeout(timer);
	}, [after]);
	if (!isShown) {
		return null;
	}
	// Some of the kinds say what they are.
	const said =
		kind === 'dialog' || kind === 'aside'
			? { role: 'dialog', 'aria-label': 'Cookies' }
			: kind === 'region'
				? { role: 'region', 'aria-label': 'Cookies' }
				: {};
	const shape = { aside: 'aside', hook: 'abs', named: 'abs', region: 'region', sticky: 'sticky', chat: 'chat' }[kind as string];
	return (
		<div
			className={`${shape ? `pg-consent pg-consent-${shape}` : 'pg-consent'}${isLow ? ' pg-consent-low' : ''}`}
			data-ever-sw-defer={kind === 'hook' ? '' : kind === 'off' ? 'false' : undefined}
			{...said}
		>
			{kind === 'chat' ? null : <p>This site uses cookies.</p>}
			<button type="button" onClick={() => setShown(false)}>
				{kind === 'chat' ? 'Chat' : 'Accept'}
			</button>
		</div>
	);
}

export function Page({ options }: { options: PageOptions }) {
	if (options.page === 'marks') {
		return <Marks />;
	}
	if (options.page === 'shell') {
		return <Shell options={options} />;
	}
	return (
		<>
			{options.low ? <div style={{ height: '120vh' }} /> : null}
			{options.page === 'app' ? <AppShell options={options} /> : <SiteHeader options={options} />}
			<main className="pg-main" id="top">
				<h1>{options.page === 'app' ? 'An app' : 'A public site'}</h1>
				<p>
					<a href="#after">A link after the header</a>
				</p>
				{FILLER.map((index) => (
					<p key={index}>The page under the header, so there is something to scroll and something to press outside the list.</p>
				))}
			</main>
			{options.consent ? <ConsentBox kind={options.consent} after={options.consentAfter} isLow={options.consentLow} /> : null}
		</>
	);
}
