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
