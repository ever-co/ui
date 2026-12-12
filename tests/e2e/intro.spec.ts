import { expect, test } from '@playwright/test';

import { introLog, introTimes, layoutShift, panel, recordIntro, trigger } from './helpers.js';

const SEQUENCE = ['pointer:on', 'panel:on', 'pointer:off', 'panel:off'];

test.describe('first-visit sequence', () => {
	test.use({ viewport: { width: 1470, height: 695 } });

	test('first page load: a drawn pointer presses the figure, the list opens, holds and closes; nothing shifts', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html');
		await expect(page.locator('.ever-sw-intro')).toBeAttached({ timeout: 3000 });
		await expect(page.locator('.ever-sw-intro')).toHaveAttribute('aria-hidden', 'true');
		await expect(page.locator('.ever-sw-intro')).toHaveCSS('pointer-events', 'none');
		await expect(page.locator('.ever-sw-intro-pointer')).toBeAttached();

		await expect(panel(page)).toBeVisible({ timeout: 3000 });
		expect(await page.evaluate(() => document.activeElement?.tagName), 'focus does not move').toBe('BODY');
		await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');

		await expect(panel(page)).toHaveCount(0, { timeout: 6000 });
		await expect(page.locator('.ever-sw-intro')).toHaveCount(0);
		expect(await introLog(page)).toEqual(SEQUENCE);

		const times = await introTimes(page);
		const opened = times['panel:on'] ?? 0;
		const closed = times['panel:off'] ?? 0;
		const pointer = times['pointer:on'] ?? 0;
		expect(opened - pointer, 'the list opens 780 ms after the pointer shows').toBeGreaterThan(700);
		// Never early; the upper bound leaves room for a busy machine (other sessions share this PC).
		expect(opened - pointer).toBeLessThan(1400);
		// The clock runs from the page's start, so a list that paints late holds a little shorter: allow for a busy machine.
		expect(closed - opened, 'it holds for 2.5 s').toBeGreaterThan(2100);
		expect(closed - opened).toBeLessThan(2900);
		expect(await layoutShift(page)).toBe(0);
		expect(await page.evaluate(() => localStorage.getItem('ever-switcher-intro-seen'))).not.toBeNull();
	});

	test('later loads never open by themselves: no pointer, no bump, no list', async ({ page }) => {
		await page.goto('/index.html');
		await expect(panel(page)).toBeVisible({ timeout: 3000 });
		await recordIntro(page);
		await page.reload();
		await page.waitForTimeout(5000);
		expect(await introLog(page)).toEqual([]);
		await page.goto('/index.html?current=gauzy');
		await page.waitForTimeout(3000);
		expect(await introLog(page)).toEqual([]);
		// Hover and press still work as always.
		await trigger(page).hover();
		await expect(panel(page)).toBeVisible();
	});

	test('leaving the first page before the sequence ran still counts: it never runs later', async ({ page }) => {
		await page.goto('/index.html');
		await page.waitForTimeout(200);
		await recordIntro(page);
		await page.reload();
		await page.waitForTimeout(3500);
		expect(await introLog(page)).toEqual([]);
	});

	test('storage that cannot be used: the sequence does not run', async ({ page }) => {
		await page.addInitScript(() => {
			Storage.prototype.getItem = () => {
				throw new DOMException('denied', 'SecurityError');
			};
			Storage.prototype.setItem = () => {
				throw new DOMException('denied', 'SecurityError');
			};
		});
		await recordIntro(page);
		await page.goto('/index.html');
		await page.waitForTimeout(3500);
		expect(await introLog(page)).toEqual([]);
		await trigger(page).click();
		await expect(panel(page)).toBeVisible();
	});

	test('never inside an app', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html?page=app&current=teams&intro=1');
		await page.waitForTimeout(3500);
		expect(await introLog(page)).toEqual([]);
		expect(await page.evaluate(() => localStorage.getItem('ever-switcher-intro-seen'))).toBeNull();
	});

	test('the visitor moves the mouse over the header while the pointer glides: it goes, and no list opens', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html');
		await expect(page.locator('.ever-sw-intro')).toBeAttached({ timeout: 3000 });
		await page.mouse.move(700, 30);
		await page.mouse.move(720, 34);
		await expect(page.locator('.ever-sw-intro')).toHaveCount(0);
		await page.waitForTimeout(3500);
		expect(await introLog(page)).toEqual(['pointer:on', 'pointer:off']);
	});

	test('a header that is a <nav>, with no <header> around the figure: the mouse over it stops the sequence too', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html?header=nav');
		await expect(page.locator('header')).toHaveCount(0);
		await expect(page.locator('.ever-sw-intro')).toBeAttached({ timeout: 3000 });
		await page.mouse.move(700, 30);
		await page.mouse.move(720, 34);
		await expect(page.locator('.ever-sw-intro')).toHaveCount(0);
		await page.waitForTimeout(3500);
		expect(await introLog(page)).toEqual(['pointer:on', 'pointer:off']);
	});

	test('a header that is neither: `cancelZone` names the area; without it only the figure’s own box counts', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html?header=div&zone=.pg-header');
		await expect(page.locator('.ever-sw-intro')).toBeAttached({ timeout: 3000 });
		await page.mouse.move(700, 30);
		await page.mouse.move(720, 34);
		await expect(page.locator('.ever-sw-intro')).toHaveCount(0);
		await page.waitForTimeout(3500);
		expect(await introLog(page)).toEqual(['pointer:on', 'pointer:off']);

		// The same area named in the markup: `data-ever-sw-cancel-zone` on an ancestor of the figure.
		await page.evaluate(() => localStorage.clear());
		await page.goto('/index.html?header=div&zone=attribute');
		await expect(page.locator('.pg-header[data-ever-sw-cancel-zone]')).toHaveCount(1);
		await expect(page.locator('.ever-sw-intro')).toBeAttached({ timeout: 3000 });
		await page.mouse.move(700, 30);
		await page.mouse.move(720, 34);
		await expect(page.locator('.ever-sw-intro')).toHaveCount(0);

		await page.evaluate(() => localStorage.clear());
		await page.goto('/index.html?header=div');
		await expect(page.locator('.ever-sw-intro')).toBeAttached({ timeout: 3000 });
		await page.mouse.move(700, 30);
		await page.mouse.move(720, 34);
		await expect(panel(page)).toBeVisible({ timeout: 3000 });
	});

	test('a mouse moving over the page body, away from the header, does not stop it', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html');
		await expect(page.locator('.ever-sw-intro')).toBeAttached({ timeout: 3000 });
		await page.mouse.move(700, 500);
		await page.mouse.move(720, 520);
		await expect(panel(page)).toBeVisible({ timeout: 3000 });
	});

	test('a key press while the list is open closes it at once', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html');
		await expect(panel(page)).toBeVisible({ timeout: 3000 });
		await page.keyboard.press('Shift');
		await expect(panel(page)).toHaveCount(0, { timeout: 1000 });
		await expect(page.locator('.ever-sw-intro')).toHaveCount(0);
		const times = await introTimes(page);
		expect((times['panel:off'] ?? 0) - (times['panel:on'] ?? 0)).toBeLessThan(2000);
	});

	test('scrolling further than 40 px stops it', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html');
		await expect(page.locator('.ever-sw-intro')).toBeAttached({ timeout: 3000 });
		await page.evaluate(() => window.scrollTo(0, 30));
		await page.waitForTimeout(100);
		await expect(page.locator('.ever-sw-intro')).toBeAttached();
		await page.evaluate(() => window.scrollTo(0, 120));
		await expect(page.locator('.ever-sw-intro')).toHaveCount(0);
		await page.waitForTimeout(3000);
		expect(await introLog(page)).toEqual(['pointer:on', 'pointer:off']);
		await expect(panel(page)).toHaveCount(0);
	});

	test('a page that scrolls inside <body>, not the window: scrolling further than 40 px stops it there too', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html?bodyscroll=1');
		await expect(page.locator('.ever-sw-intro')).toBeAttached({ timeout: 3000 });
		await page.evaluate(() => {
			document.body.scrollTop = 30;
		});
		await page.waitForTimeout(100);
		await expect(page.locator('.ever-sw-intro')).toBeAttached();
		await page.evaluate(() => {
			document.body.scrollTop = 160;
		});
		await expect(page.locator('.ever-sw-intro')).toHaveCount(0);
		expect(await page.evaluate(() => [window.scrollY, document.body.scrollTop])).toEqual([0, 160]);
		await page.waitForTimeout(3000);
		expect(await introLog(page)).toEqual(['pointer:on', 'pointer:off']);
		await expect(panel(page)).toHaveCount(0);
	});

	test('a list that scrolls elsewhere on the page does not stop it', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html');
		await expect(page.locator('.ever-sw-intro')).toBeAttached({ timeout: 3000 });
		await page.evaluate(() => {
			const box = document.createElement('div');
			box.id = 'side-list';
			box.style.cssText = 'position:fixed;right:0;bottom:0;width:120px;height:80px;overflow:auto';
			box.innerHTML = '<div style="height:900px"></div>';
			document.body.append(box);
			box.scrollTop = 400;
		});
		await expect(panel(page)).toBeVisible({ timeout: 3000 });
		await expect(panel(page)).toHaveCount(0, { timeout: 6000 });
		expect(await introLog(page)).toEqual(SEQUENCE);
	});

	test('the visitor hovers the open list: the pointer goes and the list is theirs', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html');
		await expect(panel(page)).toBeVisible({ timeout: 3000 });
		await page.locator('.ever-sw-cell').nth(4).hover();
		await expect(page.locator('.ever-sw-intro')).toHaveCount(0);
		await page.waitForTimeout(3200);
		await expect(panel(page), "still open past the sequence's own close").toBeVisible();
		await page.mouse.move(1000, 600);
		await expect(panel(page)).toHaveCount(0);
	});

	test('the visitor opens the list before the pointer shows: the sequence stays away', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html');
		await trigger(page).click();
		await expect(panel(page)).toBeVisible();
		await page.waitForTimeout(4800);
		expect(await introLog(page)).toEqual(['panel:on']);
		await expect(panel(page)).toBeVisible();
	});

	test('a page with two figures runs it on one only', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html?twin=1');
		await expect(panel(page)).toBeVisible({ timeout: 3000 });
		await expect(page.locator('.ever-sw-intro')).toHaveCount(1);
		await expect(panel(page)).toHaveCount(1);
	});

	test('a figure below the fold does not run it', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html?low=1');
		await page.waitForTimeout(3500);
		expect(await introLog(page)).toEqual([]);
	});
});

test.describe('first-visit sequence, reduced motion', () => {
	test.use({ viewport: { width: 1470, height: 695 }, reducedMotion: 'reduce' });

	test('a still ring around the figure for three seconds; no pointer, no bump, no list', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html');
		await expect(trigger(page)).toHaveAttribute('data-ever-intro', 'ring', { timeout: 3000 });
		const shadow = await trigger(page).evaluate((element) => getComputedStyle(element).boxShadow);
		expect(shadow).not.toBe('none');
		expect(
			await page
				.locator('svg.ever-mark')
				.first()
				.evaluate((element) => getComputedStyle(element).animationName)
		).toBe('none');
		await expect(trigger(page)).not.toHaveAttribute('data-ever-intro', 'ring', { timeout: 5000 });
		expect(await introLog(page)).toEqual(['ring:on', 'ring:off']);
		const times = await introTimes(page);
		expect((times['ring:off'] ?? 0) - (times['ring:on'] ?? 0)).toBeGreaterThan(2800);
		expect(await layoutShift(page)).toBe(0);
	});

	test('the list opens and closes without animation', async ({ page }) => {
		await page.goto('/index.html?intro=0');
		await trigger(page).click();
		await expect(panel(page)).toBeVisible();
		expect(await panel(page).evaluate((element) => element.getAnimations().length)).toBe(0);
		await page.keyboard.press('Escape');
		await expect(panel(page)).toHaveCount(0);
	});
});

test.describe('first-visit sequence, touch', () => {
	test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

	test('a tap dot on the figure instead of an arrow, then the list opens, holds and closes', async ({ page }) => {
		await recordIntro(page);
		await page.goto('/index.html');
		await expect(page.locator('.ever-sw-intro-tap')).toBeAttached({ timeout: 3000 });
		await expect(page.locator('.ever-sw-intro-pointer')).toHaveCount(0);
		await expect(panel(page)).toBeVisible({ timeout: 3000 });
		await expect(panel(page)).toHaveCount(0, { timeout: 6000 });
		expect(await introLog(page)).toEqual(SEQUENCE);
		expect(await layoutShift(page)).toBe(0);
	});

	test('a touch elsewhere while the list is open closes it at once', async ({ page }) => {
		await page.goto('/index.html');
		await expect(panel(page)).toBeVisible({ timeout: 3000 });
		// The list covers most of a phone's screen: the header's far end is outside it.
		await page.touchscreen.tap(340, 30);
		await expect(panel(page)).toHaveCount(0, { timeout: 1000 });
	});

	test('a tap on a product in the open list follows it', async ({ page, context }) => {
		await context.route('https://ever.works/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>works</title>' }));
		await page.goto('/index.html');
		await expect(panel(page)).toBeVisible({ timeout: 3000 });
		await page.locator('.ever-sw-cell').nth(1).tap();
		await page.waitForURL('https://ever.works/');
	});
});
