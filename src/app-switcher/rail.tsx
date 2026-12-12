'use client';

import { type CSSProperties, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import { mountRail, type NavigateDetail, type RailHandle, type RailOptions, railHtml } from './dom/rail.js';

export interface EverAppRailProps extends Omit<RailOptions, 'idPrefix' | 'onNavigate'> {
	className?: string;
	/** The place for `--ever-rail-bg`, `--ever-rail-width` and the `--ever-sw-*` properties. */
	style?: CSSProperties;
	/** Called before a link is followed. `event.preventDefault()` takes the navigation over (a client-side router). */
	onNavigate?: (detail: NavigateDetail, event: MouseEvent) => void;
}

// useLayoutEffect warns on the server in React 18; the rail's behaviour only exists in a browser.
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * The Ever app rail (PLAN §2.5): a 56 px column for an app's left edge. On top the app the person is in and what
 * they pinned; in the middle the rest, scrolling; at the bottom, always in view, the add tile and the gear. Each
 * tile has a tooltip with the full name and the line.
 *
 * The server renders the same markup the browser draws, so nothing shifts when the page wakes up. Give the rail
 * the height of the app's shell. Needs `@ever-co/ui/app-switcher/rail.css` and `@ever-co/ui/mark/mark.css`
 * (both are in `@ever-co/ui/app.css`).
 */
export function EverAppRail({ className, style, onNavigate, ...options }: EverAppRailProps) {
	const idPrefix = `ever-rail-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
	const hostRef = useRef<HTMLDivElement | null>(null);
	const railRef = useRef<RailHandle | null>(null);
	const navigateRef = useRef(onNavigate);
	navigateRef.current = onNavigate;
	const withHandlers = (): RailOptions => ({
		...options,
		idPrefix,
		onNavigate: (detail, event) => navigateRef.current?.(detail, event)
	});
	// What the server sends and the first browser render repeats. After that the rail draws itself.
	const [firstHtml] = useState(() => railHtml({ ...options, idPrefix }));

	useBrowserLayoutEffect(() => {
		const host = hostRef.current;
		if (!host) {
			return;
		}
		const rail = mountRail(host, withHandlers());
		railRef.current = rail;
		return () => {
			rail.destroy();
			railRef.current = null;
		};
	}, []);

	useEffect(() => {
		railRef.current?.update(withHandlers());
	});

	return (
		<div
			ref={hostRef}
			className={className ? `ever-rail ${className}` : 'ever-rail'}
			data-theme={options.theme}
			style={style}
			suppressHydrationWarning
			// biome-ignore lint/security/noDangerouslySetInnerHtml: the rail's own markup, every value escaped by railHtml
			dangerouslySetInnerHTML={{ __html: firstHtml }}
		/>
	);
}

export type { NavigateDetail, RailOptions } from './dom/rail.js';
export type { SwitcherApp, SwitcherEntry, SwitcherEnvironment, YourApp } from './links.js';
export type { LauncherPrefs } from './prefs.js';
