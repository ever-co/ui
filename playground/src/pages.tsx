import { EverAppSwitcher } from '../../src/app-switcher/react.js';
import { EVER_APPS } from '../../src/catalog/index.js';
import { EverMark } from '../../src/mark/react.js';

export interface PageOptions {
	page: 'site' | 'app' | 'marks';
	current: string;
	environment: 'prod' | 'stage' | 'dev';
	theme: 'light' | 'dark';
	intro: boolean;
	standalone: boolean;
	exclude: string[];
}

export function readOptions(search: string): PageOptions {
	const query = new URLSearchParams(search);
	const page = query.get('page');
	const environment = query.get('env');
	return {
		page: page === 'app' || page === 'marks' ? page : 'site',
		current: query.get('current') ?? 'platform',
		environment: environment === 'dev' || environment === 'stage' ? environment : 'prod',
		theme: query.get('theme') === 'dark' ? 'dark' : 'light',
		intro: query.get('intro') !== '0',
		standalone: query.get('standalone') === '1',
		exclude: (query.get('exclude') ?? '').split(',').filter(Boolean)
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
					/>
					<a className="pg-wordmark" href="#top" aria-label={`${product?.name ?? 'Ever'} home`}>
						ever<span>{product && product.id !== 'platform' ? ` ${product.shortName.toLowerCase()}` : ''}</span>
					</a>
				</div>
				<nav className="pg-nav" aria-label="Site">
					<a href="#products">Products</a>
					<a href="#pricing">Pricing</a>
					<a href="#docs">Docs</a>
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
	return (
		<>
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
