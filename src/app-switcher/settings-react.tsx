'use client';

import { type CSSProperties, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

import type { NavigateDetail } from './dom/rail.js';
import {
	mountSettings,
	type SettingsChange,
	type SettingsHandle,
	type SettingsOptions,
	type SettingsPart,
	settingsHtml
} from './dom/settings.js';
import { EMPTY_PREFS, type LauncherPrefs } from './prefs.js';
import type { PrefsSession, PrefsSnapshot, PrefsStatus } from './prefs-session.js';

// What a server renders, and what a page shows until it has woken up: the default set.
const SERVER_SNAPSHOT: PrefsSnapshot = { prefs: EMPTY_PREFS, status: 'idle', mode: 'browser' };
const serverSnapshot = () => SERVER_SNAPSHOT;
const subscribeToNothing = () => () => {};

// useLayoutEffect warns on the server in React 18; the blocks' behaviour only exists in a browser.
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * A person's switcher preferences from a session (`createPrefsSession`), kept current: the set, whether it has
 * been read, and where writes go. Reads the set once when nobody has yet. Change it with `session.update(…)`.
 *
 * The host creates the session (once per signed-in person) and disposes of it; several components can share it.
 */
export function useLauncherPrefs(session: PrefsSession | null | undefined): PrefsSnapshot {
	const snapshot = useSyncExternalStore(
		session ? session.subscribe : subscribeToNothing,
		session ? session.snapshot : serverSnapshot,
		serverSnapshot
	);
	useEffect(() => {
		if (session && session.snapshot().status === 'idle') {
			void session.load();
		}
	}, [session]);
	return snapshot;
}

export interface EverAppsSettingsProps
	extends Omit<SettingsOptions, 'idPrefix' | 'onChange' | 'onReset' | 'onNavigate' | 'prefs' | 'status'> {
	/** The person's preferences session: the blocks show its set and store every change through it. */
	session?: PrefsSession | null;
	/** Without a session: the set to show, and what to do with a changed one. */
	prefs?: LauncherPrefs | null;
	status?: PrefsStatus;
	onPrefsChange?: (next: LauncherPrefs, what: SettingsChange | { kind: 'reset' }) => void;
	/** Called before "Add an app" or "Open app" is followed. `event.preventDefault()` takes the navigation over. */
	onNavigate?: (detail: NavigateDetail, event: MouseEvent) => void;
	className?: string;
	/** The place for the `--ever-sw-*` properties. */
	style?: CSSProperties;
}

/**
 * The Apps settings page's blocks (PLAN §2.8): "Your switcher" (show, pin, reorder by drag, buttons and arrow
 * keys, details), "Where it shows", "Add an app" and "Reset to default". Put them under the page's own title.
 *
 * Give it a `session` and it stores every change itself; or pass `prefs` and `onPrefsChange` and store them
 * your way. Needs `@ever-co/ui/app-switcher/settings.css` and `@ever-co/ui/mark/mark.css` (both are in
 * `@ever-co/ui/app.css`).
 */
export function EverAppsSettings({
	session,
	prefs,
	status,
	onPrefsChange,
	onNavigate,
	className,
	style,
	...options
}: EverAppsSettingsProps) {
	const idPrefix = `ever-set-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
	const snapshot = useLauncherPrefs(session);
	const shown = session ? snapshot.prefs : (prefs ?? EMPTY_PREFS);
	const hostRef = useRef<HTMLDivElement | null>(null);
	const blocksRef = useRef<SettingsHandle | null>(null);
	const latest = useRef({ session, shown, onPrefsChange, onNavigate });
	latest.current = { session, shown, onPrefsChange, onNavigate };
	const withHandlers = (): SettingsOptions => ({
		...options,
		idPrefix,
		prefs: shown,
		status: session ? snapshot.status : status,
		onChange: (change, what) => {
			const now = latest.current;
			if (now.session) {
				// A change that cannot be stored is undone by the session; the host hears of it through its `onError`.
				now.session.update(change).catch(() => {});
			} else {
				now.onPrefsChange?.(change(now.shown), what);
			}
		},
		onReset: () => {
			const now = latest.current;
			if (now.session) {
				now.session.reset().catch(() => {});
			} else {
				now.onPrefsChange?.({ ...EMPTY_PREFS, version: now.shown.version }, { kind: 'reset' });
			}
		},
		onNavigate: (detail, event) => latest.current.onNavigate?.(detail, event)
	});
	// What the server sends and the first browser render repeats. After that the blocks draw themselves.
	const [firstHtml] = useState(() => settingsHtml({ ...options, idPrefix, prefs: shown }));

	useBrowserLayoutEffect(() => {
		const host = hostRef.current;
		if (!host) {
			return;
		}
		const blocks = mountSettings(host, withHandlers());
		blocksRef.current = blocks;
		return () => {
			blocks.destroy();
			blocksRef.current = null;
		};
	}, []);

	useEffect(() => {
		blocksRef.current?.update(withHandlers());
	});

	return (
		<div
			ref={hostRef}
			className={className ? `ever-set ${className}` : 'ever-set'}
			data-theme={options.theme}
			style={style}
			suppressHydrationWarning
			// biome-ignore lint/security/noDangerouslySetInnerHtml: the blocks' own markup, every value escaped by settingsHtml
			dangerouslySetInnerHTML={{ __html: firstHtml }}
		/>
	);
}

const part = (name: SettingsPart) => {
	const parts = [name];
	return (props: Omit<EverAppsSettingsProps, 'parts'>) => <EverAppsSettings {...props} parts={parts} />;
};

/** One block on its own, for a page that lays them out itself. Each takes the props of `EverAppsSettings`. */
export const EverAppsList = part('list');
export const EverPlacementPicker = part('placement');
export const EverAddApp = part('add');
export const EverAppsReset = part('reset');

export type { NavigateDetail } from './dom/rail.js';
export type { SettingsChange, SettingsOptions, SettingsPart } from './dom/settings.js';
export type { SwitcherApp, SwitcherEntry, SwitcherEnvironment, YourApp } from './links.js';
export type { LauncherPlacement, LauncherPrefs } from './prefs.js';
export type { PrefsSession, PrefsSnapshot, PrefsStatus } from './prefs-session.js';
export type { SettingsStrings } from './settings-strings.js';
