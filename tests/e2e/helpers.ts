import { expect, type Locator, type Page } from '@playwright/test';

export const VIEWPORTS = [
	{ name: '1470x695', width: 1470, height: 695 },
	{ name: '1536x740', width: 1536, height: 740 },
	{ name: '375x812', width: 375, height: 812 }
] as const;

export const THEMES = ['light', 'dark'] as const;

export const TRIGGER_NAME = 'Switch to another Ever platform or app';

export const trigger = (page: Page): Locator => page.getByRole('button', { name: TRIGGER_NAME });
export const panel = (page: Page): Locator => page.locator('.ever-sw-panel');
export const cell = (page: Page, shortName: string): Locator =>
	page.locator('.ever-sw-cell').filter({ has: page.locator('.ever-sw-name', { hasText: new RegExp(`^${shortName}$`) }) });

/** Opens a playground page with the first-visit sequence off, unless the query says otherwise. */
export async function openPage(page: Page, query = ''): Promise<void> {
	await page.goto(`/index.html?intro=0${query ? `&${query}` : ''}`);
	await expect(trigger(page)).toBeVisible();
}

/** Presses the figure and waits until the list has finished unfolding. */
export async function pressOpen(page: Page): Promise<void> {
	await trigger(page).click();
	await expect(panel(page)).toBeVisible();
	await settle(page);
}

/** Waits until the list's own animations are over. */
export async function settle(page: Page): Promise<void> {
	await page.waitForFunction(() => {
		const element = document.querySelector('.ever-sw-panel');
		return element?.getAnimations().every((animation) => animation.playState === 'finished') ?? false;
	});
}

/** The short name in the cell that has focus. */
export async function focusedName(page: Page): Promise<string | null> {
	return page.evaluate(() => document.activeElement?.querySelector('.ever-sw-name')?.textContent ?? null);
}

/**
 * Records what the first-visit sequence does, from before the page's own scripts run: when the drawn pointer
 * and the list enter and leave the page, and any layout shift.
 */
export async function recordIntro(page: Page): Promise<void> {
	await page.addInitScript(() => {
		const log: Array<{ at: number; what: string }> = [];
		const state = { pointer: false, panel: false, ring: false };
		let shift = 0;
		const check = () => {
			const now = {
				pointer: document.querySelector('.ever-sw-intro') !== null,
				panel: document.querySelector('.ever-sw-panel[data-state="open"]') !== null,
				ring: document.querySelector('[data-ever-intro="ring"]') !== null
			};
			for (const key of ['pointer', 'panel', 'ring'] as const) {
				if (now[key] !== state[key]) {
					state[key] = now[key];
					log.push({ at: Math.round(performance.now()), what: `${key}:${now[key] ? 'on' : 'off'}` });
				}
			}
		};
		new MutationObserver(check).observe(document, { subtree: true, childList: true, attributes: true });
		new PerformanceObserver((list) => {
			for (const entry of list.getEntries() as Array<PerformanceEntry & { value: number; hadRecentInput: boolean }>) {
				if (!entry.hadRecentInput) {
					shift += entry.value;
				}
			}
		}).observe({ type: 'layout-shift', buffered: true });
		Object.assign(window, { __intro: { log, shift: () => shift } });
	});
}

export async function introLog(page: Page): Promise<string[]> {
	return page.evaluate(() => (window as unknown as { __intro: { log: Array<{ what: string }> } }).__intro.log.map((entry) => entry.what));
}

export async function introTimes(page: Page): Promise<Record<string, number>> {
	return page.evaluate(() => {
		const { log } = (window as unknown as { __intro: { log: Array<{ at: number; what: string }> } }).__intro;
		return Object.fromEntries(log.map((entry) => [entry.what, entry.at]));
	});
}

export async function layoutShift(page: Page): Promise<number> {
	return page.evaluate(() => (window as unknown as { __intro: { shift: () => number } }).__intro.shift());
}

/** The ids of the catalog's apps that the app-context list shows, in order. Read from the page, not typed here. */
export const EVER_COUNT = 19;
/** Of those, the main list and the second list, which is drawn under a divider (Now, Tech, Labs, Open). */
export const MAIN_COUNT = 15;
export const MORE_COUNT = 4;

export const railTile = (page: Page, id: string): Locator => page.locator(`.ever-rail-tile[data-id="${id}"]`);
export const railZone = (page: Page, zone: 'top' | 'list'): Locator => page.locator(`.ever-rail-${zone} .ever-rail-tile`);
export const tip = (page: Page): Locator => page.locator('.ever-tip');
export const row = (page: Page, id: string): Locator => page.locator(`.ever-set-row[data-id="${id}"]`);
export const control = (page: Page, key: string): Locator => page.locator(`.ever-set [data-key="${key}"]`);

/** The ids of the tiles or rows a locator matches, in page order. */
export async function ids(locator: Locator): Promise<Array<string | null>> {
	return locator.evaluateAll((elements) => elements.map((element) => element.getAttribute('data-id')));
}

/** Opens the playground's app shell (React) and waits until the person's preferences have been read. */
export async function openShell(page: Page, query = ''): Promise<void> {
	await page.goto(`/index.html?page=shell&current=gauzy${query ? `&${query}` : ''}`);
	await expect(page.locator('.pg-shell:is([data-prefs-status="ready"], [data-prefs-status="offline"])')).toBeVisible();
}

/** Opens the playground's host without React, wired the way Angular or SolidJS does it. */
export async function openHost(page: Page, host: 'angular' | 'solid', query = ''): Promise<void> {
	await page.goto(`/element.html?host=${host}${query ? `&${query}` : ''}`);
	await expect(page.locator('ever-app-rail .ever-rail-nav, ever-app-switcher .ever-sw-trigger').first()).toBeVisible();
}

/** Changes the person's preferences the way the settings page does, and waits until the change is stored. */
export async function changePrefs(page: Page, change: Record<string, unknown>): Promise<void> {
	await page.evaluate(async (next) => {
		const session = (window as unknown as { __prefs: { update(change: (prefs: object) => object): Promise<unknown> } }).__prefs;
		await session.update((prefs) => ({ ...prefs, ...next }));
	}, change);
}

export async function storedPrefs(page: Page): Promise<{ prefs: Record<string, unknown>; status: string; mode: string }> {
	return page.evaluate(() => (window as unknown as { __prefs: { snapshot(): never } }).__prefs.snapshot());
}

/** What the host heard from the custom elements. */
export async function hostEvents(page: Page, type?: string): Promise<Array<{ type: string; detail: Record<string, unknown> }>> {
	const events = await page.evaluate(
		() => (window as unknown as { __events: Array<{ type: string; detail: Record<string, unknown> }> }).__events
	);
	return type ? events.filter((event) => event.type === type) : events;
}

export async function navigations(page: Page): Promise<Array<{ kind: string; id?: string; href: string }>> {
	return page.evaluate(
		() => (window as unknown as { __navigations?: Array<{ kind: string; id?: string; href: string }> }).__navigations ?? []
	);
}

export async function axeViolations(page: Page): Promise<string[]> {
	const { default: AxeBuilder } = await import('@axe-core/playwright');
	// What fades in (a tooltip, the list) is checked once it is fully there: half-way through, its text fails
	// the contrast check. The figure's turning never ends and is left out.
	await page.evaluate(() =>
		Promise.all(
			document
				.getAnimations()
				.filter((animation) => animation.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY)
				.map((animation) => animation.finished.catch(() => undefined))
		)
	);
	const result = await new AxeBuilder({ page }).analyze();
	return result.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(' ')}`);
}
