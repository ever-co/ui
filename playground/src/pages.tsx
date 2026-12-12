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
}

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
		bodyScroll: query.get('bodyscroll') === '1',
		user: query.get('user') ?? 'ada',
		store: query.get('store') === 'standalone' ? 'standalone' : query.get('store') === 'browser' ? 'browser' : 'account',
		own: Math.max(0, Math.min(6, Number(query.get('own') ?? 0) || 0)),
		placement: query.get('placement') === 'header' ? 'header' : query.get('placement') === 'sidebar' ? 'sidebar' : 'rail',
		view: query.get('view') === 'settings' ? 'settings' : 'tasks',
		hold: query.get('hold') === '1'
	};
}

const FILLER = Array.from({ length: 14 }, (_, index) => index);

function SiteHeader({ options }: { options: PageOptions }) {
	const product = EVER_APPS.find((app) => app.id === options.current);
	return (
		<header className="pg-header">
			<div className="pg-bar">
				<div className="pg-brand">
					<EverAppSwitcher
						apps={EVER_APPS}
						current={options.current}
						context="site"
						environment={options.environment}
						intro={options.intro}
						exclude={options.exclude}
						addHref={options.add}
					/>
					<a className="pg-wordmark" href="#top" aria-label={`${product?.name ?? 'Ever'} home`}>
						ever<span>{product && product.id !== 'platform' ? ` ${product.shortName.toLowerCase()}` : ''}</span>
					</a>
				</div>
				<nav className="pg-nav" aria-label="Site">
					<a href="#products">Products</a>
					<a href="#pricing">Pricing</a>
					<a href="#docs">Docs</a>
					{options.twin ? (
						<EverAppSwitcher apps={EVER_APPS} current={options.current} context="site" intro={options.intro} markSize={24} />
					) : null}
				</nav>
			</div>
		</header>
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
		</>
	);
}
