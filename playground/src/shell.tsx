import { useEffect, useMemo } from 'react';

import {
	createAccountPrefsStore,
	createPrefsSession,
	createStandalonePrefsStore,
	type LauncherPrefsStore,
	type PrefsSession
} from '../../src/app-switcher/index.js';
import { EverAppRail } from '../../src/app-switcher/rail.js';
import { EverAppSwitcher } from '../../src/app-switcher/react.js';
import { EverAppsSettings, useLauncherPrefs } from '../../src/app-switcher/settings-react.js';
import { EVER_APP_ABOUT } from '../../src/catalog/about.js';
import { EVER_APPS } from '../../src/catalog/index.js';
import { fakeBackend } from './fake-backend.js';
import type { PageOptions } from './pages.js';
import { YOUR_APPS } from './sample.js';

function storeFor(mode: PageOptions['store']): LauncherPrefsStore | null {
	if (mode === 'account') {
		return createAccountPrefsStore(fakeBackend('account'));
	}
	return mode === 'standalone' ? createStandalonePrefsStore(fakeBackend('standalone')) : null;
}

function useSession(options: PageOptions): PrefsSession {
	const session = useMemo(
		() =>
			createPrefsSession({
				userId: options.user || null,
				store: storeFor(options.store),
				onError: (error) => console.info('prefs:', String(error))
			}),
		[options.user, options.store]
	);
	useEffect(() => {
		(window as unknown as { __prefs?: PrefsSession }).__prefs = session;
		return () => session.dispose();
	}, [session]);
	return session;
}

/** An app's shell as a React host builds it: the rail (or the figure in the top bar), and a page beside it. */
export function Shell({ options }: { options: PageOptions }) {
	const session = useSession(options);
	const snapshot = useLauncherPrefs(session);
	const yourApps = useMemo(() => YOUR_APPS.slice(0, options.own), [options.own]);
	const placement = snapshot.prefs.placement ?? options.placement;
	const query = [
		'page=shell',
		`current=${options.current}`,
		options.own ? `own=${options.own}` : '',
		options.theme ? `theme=${options.theme}` : '',
		options.standalone ? 'standalone=1' : '',
		options.store === 'account' ? '' : `store=${options.store}`,
		options.user === 'ada' ? '' : `user=${options.user}`
	]
		.filter(Boolean)
		.join('&');
	const navigate = (detail: { kind: string; id?: string; href: string }, event: { preventDefault(): void }) => {
		const target = window as unknown as { __navigations?: unknown[] };
		target.__navigations = [...(target.__navigations ?? []), { kind: detail.kind, id: detail.id, href: detail.href }];
		if (options.hold) {
			event.preventDefault();
		}
	};
	const shared = {
		apps: EVER_APPS,
		current: options.current,
		environment: options.environment,
		platformUrl: options.standalone ? null : 'https://app.ever.co',
		settingsHref: `?${query}&view=settings`,
		exclude: options.exclude,
		yourApps,
		prefs: snapshot.prefs
	};
	return (
		<div className="pg-shell" data-placement={placement} data-prefs-status={snapshot.status} data-prefs-mode={snapshot.mode}>
			{placement === 'rail' ? <EverAppRail {...shared} theme={options.theme} onNavigate={navigate} /> : null}
			<div className="pg-shell-page">
				<header className="pg-shell-bar">
					{placement !== 'rail' ? <EverAppSwitcher {...shared} context="app" theme={options.theme} /> : null}
					<span className="pg-wordmark">workspace</span>
					<nav className="pg-nav" aria-label="App">
						<a href={`?${query}`}>Tasks</a>
						<a href={`?${query}&view=settings`}>Apps settings</a>
					</nav>
				</header>
				<main className="pg-shell-main" id="top">
					<h1>{options.view === 'settings' ? 'Apps settings' : 'Tasks'}</h1>
					{options.view === 'settings' ? (
						<EverAppsSettings
							apps={EVER_APPS}
							current={options.current}
							environment={options.environment}
							platformUrl={shared.platformUrl}
							exclude={options.exclude}
							yourApps={yourApps}
							session={session}
							placements={['rail', 'header']}
							defaultPlacement={options.placement}
							docsHref="/docs/apps"
							about={EVER_APP_ABOUT}
							theme={options.theme}
							onNavigate={navigate}
						/>
					) : (
						<p>
							<a href="#after">A link in the page</a>
						</p>
					)}
				</main>
			</div>
		</div>
	);
}
