import { useEffect, useMemo, useSyncExternalStore } from 'react';

import {
	createAccountPrefsStore,
	createPrefsSession,
	createStandalonePrefsStore,
	type LauncherPrefsStore,
	type PrefsSession
} from '../../src/app-switcher/index.js';
import { EverAppRail } from '../../src/app-switcher/rail.js';
import { EverAppSwitcher } from '../../src/app-switcher/react.js';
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
				onError: (error) => console.warn('prefs:', error)
			}),
		[options.user, options.store]
	);
	useEffect(() => {
		void session.load();
		(window as unknown as { __prefs?: PrefsSession }).__prefs = session;
		return () => session.dispose();
	}, [session]);
	return session;
}

/** An app's shell as a React host would build it: the rail (or the figure in the top bar), and a page beside it. */
export function Shell({ options }: { options: PageOptions }) {
	const session = useSession(options);
	const snapshot = useSyncExternalStore(session.subscribe, session.snapshot, session.snapshot);
	const yourApps = useMemo(() => YOUR_APPS.slice(0, options.own), [options.own]);
	const placement = snapshot.prefs.placement ?? options.placement;
	const shared = {
		apps: EVER_APPS,
		current: options.current,
		environment: options.environment,
		platformUrl: options.standalone ? null : 'https://app.ever.co',
		settingsHref: '?page=shell&view=settings',
		exclude: options.exclude,
		yourApps,
		prefs: snapshot.prefs
	};
	return (
		<div className="pg-shell" data-placement={placement} data-prefs-status={snapshot.status} data-prefs-mode={snapshot.mode}>
			{placement === 'rail' ? (
				<EverAppRail
					{...shared}
					onNavigate={(detail, event) => {
						const target = window as unknown as { __navigations?: unknown[] };
						target.__navigations = [...(target.__navigations ?? []), { kind: detail.kind, id: detail.id, href: detail.href }];
						if (options.hold) {
							event.preventDefault();
						}
					}}
				/>
			) : null}
			<div className="pg-shell-page">
				<header className="pg-shell-bar">
					{placement !== 'rail' ? <EverAppSwitcher {...shared} context="app" /> : null}
					<span className="pg-wordmark">workspace</span>
					<nav className="pg-nav" aria-label="App">
						<a href="?page=shell">Tasks</a>
						<a href="?page=shell&view=settings">Apps settings</a>
					</nav>
				</header>
				<main className="pg-shell-main" id="top">
					<h1>{options.view === 'settings' ? 'Apps settings' : 'Tasks'}</h1>
					<p>
						<a href="#after">A link in the page</a>
					</p>
				</main>
			</div>
		</div>
	);
}
