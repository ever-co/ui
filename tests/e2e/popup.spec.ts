import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { cell, focusedName, openPage, panel, pressOpen, settle, THEMES, trigger, VIEWPORTS } from './helpers.js';

for (const viewport of VIEWPORTS) {
	for (const theme of THEMES) {
		test.describe(`site popup at ${viewport.name}, ${theme}`, () => {
			test.use({ viewport: { width: viewport.width, height: viewport.height } });

			test('looks as designed, fits the window, keeps its footer row in view', async ({ page }) => {
				await openPage(page, `theme=${theme}`);
				await pressOpen(page);

				const box = await panel(page).boundingBox();
				expect(box).not.toBeNull();
				if (!box) {
					return;
				}
				expect(box.x).toBeGreaterThanOrEqual(0);
				expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
				expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
				expect(box.width).toBeLessThanOrEqual(Math.min(34 * 16, viewport.width - 24));

				const add = page.getByRole('link', { name: 'Create your App' });
				await expect(add).toBeInViewport({ ratio: 1 });
				await expect(panel(page).locator('.ever-sw-title')).toBeInViewport({ ratio: 1 });

				const tops = await page
					.locator('.ever-sw-cell')
					.evaluateAll((cells) => cells.slice(0, 2).map((item) => item.getBoundingClientRect().top));
				const isTwoColumns = tops[0] === tops[1];
				expect(isTwoColumns).toBe(viewport.width >= 480);

				await expect(page).toHaveScreenshot(`popup-site-${viewport.name}-${theme}.png`);
			});

			test('has no accessibility violations, open and closed', async ({ page }) => {
				await openPage(page, `theme=${theme}`);
				const closed = await new AxeBuilder({ page }).analyze();
				expect(closed.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
				await pressOpen(page);
				const open = await new AxeBuilder({ page }).analyze();
				expect(open.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(' ')}`)).toEqual([]);
			});
		});
	}
}

test.describe('the list', () => {
	test.use({ viewport: { width: 1470, height: 695 } });

	test('lists every product once, short names on screen and full names for assistive technology', async ({ page }) => {
		await openPage(page);
		await pressOpen(page);
		await expect(page.locator('.ever-sw-cell')).toHaveCount(19);
		await expect(panel(page)).toHaveAttribute('role', 'dialog');
		await expect(panel(page).getByRole('navigation')).toBeVisible();
		await expect(cell(page, 'Gauzy')).toHaveAttribute('aria-label', 'Ever Gauzy: ERP, CRM and HR in one app');
		await expect(cell(page, 'Gauzy').locator('.ever-sw-name')).toHaveText('Gauzy');
		await expect(panel(page).getByText('Ever Gauzy')).toHaveCount(0);
		await expect(panel(page).getByText(/zero/i)).toHaveCount(0);
	});

	test('the current product is checked and is not a link; the others are plain same-tab links', async ({ page }) => {
		await openPage(page, 'current=gauzy');
		await pressOpen(page);
		const current = cell(page, 'Gauzy');
		await expect(current).toHaveAttribute('aria-current', 'page');
		await expect(current).not.toHaveAttribute('href', /.*/);
		await expect(current.locator('.ever-sw-check')).toBeVisible();
		await expect(page.locator('.ever-sw-check')).toHaveCount(1);
		await expect(cell(page, 'Works')).toHaveAttribute('href', 'https://ever.works');
		await expect(page.locator('.ever-sw-panel a[target]')).toHaveCount(0);
		await expect(cell(page, 'Jobs')).toHaveAttribute('aria-disabled', 'true');
		await expect(cell(page, 'Jobs').locator('.ever-sw-chip')).toHaveText('Soon');
		await expect(cell(page, 'One').locator('.ever-sw-chip')).toHaveText('Beta');
	});

	test('a pick replaces the page in the same tab', async ({ page, context }) => {
		await context.route('https://ever.works/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>works</title>' }));
		await openPage(page);
		await pressOpen(page);
		await cell(page, 'Works').click();
		await page.waitForURL('https://ever.works/');
		expect(context.pages()).toHaveLength(1);
	});

	test('every row fits at the smallest desktop window: nothing scrolls, the footer row is in view', async ({ page }) => {
		await page.setViewportSize({ width: 1470, height: 695 });
		await openPage(page);
		await pressOpen(page);
		expect(await page.locator('.ever-sw-body').evaluate((element) => element.scrollHeight - element.clientHeight)).toBe(0);
		await expect(cell(page, 'Jobs')).toBeInViewport({ ratio: 1 });
		await expect(page.getByRole('link', { name: 'Create your App' })).toBeInViewport({ ratio: 1 });
		await expect(page.locator('.ever-sw-cue-bottom')).toHaveCSS('opacity', '0');
	});

	test('more rows than fit: the body scrolls with a cue, the title and footer row stay', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 520 });
		await openPage(page);
		await pressOpen(page);
		const frame = page.locator('.ever-sw-scroll');
		const body = page.locator('.ever-sw-body');
		const overflow = await body.evaluate((element) => element.scrollHeight - element.clientHeight);
		expect(overflow).toBeGreaterThan(0);
		await expect(frame).toHaveAttribute('data-more-below', '');
		await expect(frame).not.toHaveAttribute('data-more-above', '');
		await expect(page.locator('.ever-sw-cue-bottom')).toHaveCSS('opacity', '1');

		await body.evaluate((element) => element.scrollTo(0, element.scrollHeight));
		await expect(frame).toHaveAttribute('data-more-above', '');
		await expect(frame).not.toHaveAttribute('data-more-below', '');
		await expect(page.getByRole('link', { name: 'Create your App' })).toBeInViewport({ ratio: 1 });
		await expect(panel(page).locator('.ever-sw-title')).toBeInViewport({ ratio: 1 });
		await expect(cell(page, 'Jobs')).toBeInViewport({ ratio: 1 });
	});

	test('a tall window shows every row and no cue', async ({ page }) => {
		await page.setViewportSize({ width: 1536, height: 1000 });
		await openPage(page);
		await pressOpen(page);
		await expect(page.locator('.ever-sw-scroll')).not.toHaveAttribute('data-more-below', '');
		await expect(page.locator('.ever-sw-cue-bottom')).toHaveCSS('opacity', '0');
	});

	test('a host can leave products out', async ({ page }) => {
		await openPage(page, 'current=tech&exclude=one,ops');
		await pressOpen(page);
		await expect(page.locator('.ever-sw-cell')).toHaveCount(17);
		await expect(cell(page, 'One')).toHaveCount(0);
		await expect(cell(page, 'Ops')).toHaveCount(0);
		await expect(panel(page)).not.toContainText('Ever One');
		await expect(panel(page).locator('[aria-label*="Ever One"], [aria-label*="Ever Ops"]')).toHaveCount(0);
	});

	test("the add item on a site leads to Ever Platform's add page for the environment, and a site can point it elsewhere", async ({
		page
	}) => {
		await openPage(page);
		await pressOpen(page);
		await expect(page.getByRole('link', { name: 'Create your App' })).toHaveAttribute('href', 'https://app.ever.co/apps?add=app');
		await expect(page.locator('.ever-sw-gear')).toHaveCount(0);
		await openPage(page, 'env=dev');
		await pressOpen(page);
		await expect(page.getByRole('link', { name: 'Create your App' })).toHaveAttribute('href', 'https://app-dev.ever.co/apps?add=app');
		await expect(cell(page, 'Gauzy')).toHaveAttribute('href', 'https://website-dev.gauzy.co');
		await openPage(page, 'env=dev&add=https://app-dev.ever.co/start');
		await pressOpen(page);
		await expect(page.getByRole('link', { name: 'Create your App' })).toHaveAttribute('href', 'https://app-dev.ever.co/start');
	});
});

test.describe('pointer', () => {
	test.use({ viewport: { width: 1470, height: 695 } });

	test('hover opens after a moment without taking focus, and leaving closes', async ({ page }) => {
		await openPage(page);
		await trigger(page).hover();
		await expect(panel(page)).toBeVisible();
		expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
		await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
		await page.mouse.move(900, 500);
		await expect(panel(page)).toHaveCount(0);
		await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
	});

	test('the mouse can travel from the figure into the list', async ({ page }) => {
		await openPage(page);
		await trigger(page).hover();
		await expect(panel(page)).toBeVisible();
		await cell(page, 'Teams').hover();
		await page.waitForTimeout(400);
		await expect(panel(page)).toBeVisible();
	});

	test('a press pins it: leaving does not close; a press outside does', async ({ page }) => {
		await openPage(page);
		await trigger(page).hover();
		await expect(panel(page)).toBeVisible();
		await trigger(page).click();
		await page.mouse.move(900, 500);
		await page.waitForTimeout(400);
		await expect(panel(page)).toBeVisible();
		await page.mouse.click(900, 500);
		await expect(panel(page)).toHaveCount(0);
	});

	test('a second press closes a pinned list and focus stays on the figure', async ({ page }) => {
		await openPage(page);
		await pressOpen(page);
		await trigger(page).click();
		await expect(panel(page)).toHaveCount(0);
		await expect(trigger(page)).toBeFocused();
	});
});

test.describe('keyboard', () => {
	test.use({ viewport: { width: 1470, height: 695 } });

	test('Enter opens with focus on the current product; Escape closes and gives focus back', async ({ page }) => {
		await openPage(page, 'current=teams');
		await page.keyboard.press('Tab');
		await expect(trigger(page)).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(panel(page)).toBeVisible();
		await expect.poll(() => focusedName(page)).toBe('Teams');
		await page.keyboard.press('Escape');
		await expect(panel(page)).toHaveCount(0);
		await expect(trigger(page)).toBeFocused();
	});

	test('arrows move by cell and do not wrap; Home and End jump', async ({ page }) => {
		await openPage(page);
		await trigger(page).focus();
		await page.keyboard.press('ArrowDown');
		await expect.poll(() => focusedName(page)).toBe('Platform');
		const steps: Array<[string, string]> = [
			['ArrowLeft', 'Platform'],
			['ArrowUp', 'Platform'],
			['ArrowRight', 'Works'],
			['ArrowRight', 'Works'],
			['ArrowDown', 'Gauzy'],
			['ArrowLeft', 'Teams'],
			['ArrowLeft', 'Teams'],
			['ArrowDown', 'Demand'],
			['ArrowUp', 'Teams'],
			['End', 'Jobs'],
			['ArrowDown', 'Jobs'],
			['ArrowRight', 'Jobs'],
			['ArrowLeft', 'Jobs'],
			['ArrowUp', 'Open'],
			['ArrowRight', 'Labs'],
			['ArrowDown', 'Labs'],
			['Home', 'Platform']
		];
		for (const [key, expected] of steps) {
			await page.keyboard.press(key);
			expect(await focusedName(page), `after ${key}`).toBe(expected);
		}
	});

	test('the focused row is scrolled into view', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 520 });
		await openPage(page);
		await pressOpen(page);
		await page.keyboard.press('End');
		await expect(cell(page, 'Jobs')).toBeInViewport({ ratio: 1 });
		await page.keyboard.press('Home');
		await expect(cell(page, 'Platform')).toBeInViewport({ ratio: 1 });
	});

	test('a letter jumps to the next product starting with it', async ({ page }) => {
		await openPage(page);
		await pressOpen(page);
		const steps: Array<[string, string]> = [
			['g', 'Gauzy'],
			['t', 'Traduora'],
			['t', 'Tech'],
			['t', 'Teams'],
			['p', 'Pay'],
			['p', 'Pinler'],
			['p', 'Platform'],
			['x', 'Platform']
		];
		for (const [key, expected] of steps) {
			await page.keyboard.press(key);
			expect(await focusedName(page), `after ${key}`).toBe(expected);
		}
	});

	test('the grid is one tab stop: Tab goes to the footer row, then on down the page', async ({ page }) => {
		await openPage(page);
		await pressOpen(page);
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('Tab');
		await expect(page.getByRole('link', { name: 'Create your App' })).toBeFocused();
		await page.keyboard.press('Shift+Tab');
		expect(await focusedName(page)).toBe('Works');
		await page.keyboard.press('Shift+Tab');
		await expect(trigger(page)).toBeFocused();
		await expect(panel(page)).toBeVisible();
		await page.keyboard.press('Tab');
		expect(await focusedName(page)).toBe('Works');
		await page.keyboard.press('Tab');
		await page.keyboard.press('Tab');
		await expect(panel(page)).toHaveCount(0);
		await expect(page.getByRole('link', { name: 'Ever Platform home' })).toBeFocused();
	});

	test('Enter and Space follow the focused link; on the current product they do nothing', async ({ page, context }) => {
		await context.route('https://ever.works/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>works</title>' }));
		await openPage(page);
		await pressOpen(page);
		await page.keyboard.press('Space');
		await page.keyboard.press('Enter');
		await expect(panel(page)).toBeVisible();
		expect(page.url()).toContain('/index.html');
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('Space');
		await page.waitForURL('https://ever.works/');

		await openPage(page);
		await pressOpen(page);
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('Enter');
		await page.waitForURL('https://ever.works/');
	});

	test('focus is visible on a cell', async ({ page }) => {
		await openPage(page);
		await trigger(page).focus();
		await page.keyboard.press('Enter');
		await settle(page);
		await page.keyboard.press('ArrowRight');
		const outline = await cell(page, 'Works').evaluate((element) => {
			const style = getComputedStyle(element);
			return `${style.outlineStyle} ${style.outlineWidth} ${style.boxShadow}`;
		});
		expect(outline).not.toBe('none 0px none');
	});
});

test.describe('phone', () => {
	test.use({ viewport: { width: 375, height: 812 } });

	test('one column, a near-full-width sheet, arrows walk the list', async ({ page }) => {
		await openPage(page);
		await pressOpen(page);
		const box = await panel(page).boundingBox();
		expect(box?.x).toBe(12);
		expect(box?.width).toBe(351);
		await page.keyboard.press('ArrowDown');
		expect(await focusedName(page)).toBe('Works');
		await page.keyboard.press('ArrowRight');
		expect(await focusedName(page)).toBe('Works');
		const hit = await cell(page, 'Works').boundingBox();
		expect(hit?.height).toBeGreaterThanOrEqual(44);
	});
});

test.describe('inside an app', () => {
	test.use({ viewport: { width: 1470, height: 695 } });

	test('connected to Ever Platform: links to the apps, "Add" leads to the platform, the gear to Apps settings', async ({ page }) => {
		await openPage(page, 'page=app&current=teams');
		await pressOpen(page);
		await expect(cell(page, 'Gauzy')).toHaveAttribute('href', 'https://app.gauzy.co');
		await expect(cell(page, 'Fire')).toHaveAttribute('href', 'https://fire.ever.co');
		await expect(cell(page, 'Teams')).toHaveAttribute('aria-current', 'page');
		const add = page.getByRole('link', { name: 'Add your own apps in Ever Platform' });
		await expect(add).toHaveAttribute('href', 'https://app.ever.co/apps?add=app');
		await expect(add).toHaveText('Add');
		await expect(page.getByRole('link', { name: 'Apps settings' })).toHaveAttribute('href', '/settings/apps');
		const violations = (await new AxeBuilder({ page }).analyze()).violations;
		expect(violations.map((violation) => violation.id)).toEqual([]);
		await expect(page).toHaveScreenshot('popup-app-1470x695-light.png');
	});

	test('on its own: "Add" leads to the app\'s own settings, and is still there', async ({ page }) => {
		await openPage(page, 'page=app&current=gauzy&standalone=1');
		await pressOpen(page);
		await expect(page.getByRole('link', { name: 'Add an app' })).toHaveAttribute('href', '/settings/apps#add-an-app');
	});

	test('Tab walks grid, add item, gear, then leaves', async ({ page }) => {
		await openPage(page, 'page=app&current=teams');
		await pressOpen(page);
		await page.keyboard.press('Tab');
		await expect(page.getByRole('link', { name: 'Add your own apps in Ever Platform' })).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(page.getByRole('link', { name: 'Apps settings' })).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(panel(page)).toHaveCount(0);
	});
});

test.describe('renderers', () => {
	test.use({ viewport: { width: 1470, height: 695 } });

	test('server render then hydration: no mismatch, no error, and it works', async ({ page }) => {
		const problems: string[] = [];
		page.on('console', (message) => {
			if (message.type() === 'error' || message.type() === 'warning') {
				problems.push(message.text());
			}
		});
		page.on('pageerror', (error) => problems.push(String(error)));
		await page.goto('/ssr.html?intro=0');
		await expect(trigger(page)).toBeVisible();
		await pressOpen(page);
		await expect(page.locator('.ever-sw-cell')).toHaveCount(19);
		expect(problems).toEqual([]);
	});

	test('React 18', async ({ page }) => {
		const problems: string[] = [];
		page.on('pageerror', (error) => problems.push(String(error)));
		await page.goto('/react18.html?intro=0');
		await pressOpen(page);
		await page.keyboard.press('End');
		expect(await focusedName(page)).toBe('Jobs');
		await page.keyboard.press('Escape');
		await expect(panel(page)).toHaveCount(0);
		expect(problems).toEqual([]);
	});

	test('many figures on one page: every gradient id is unique and every figure is painted', async ({ page }) => {
		await page.goto('/index.html?page=marks');
		const ids = await page.locator('svg.ever-mark linearGradient').evaluateAll((nodes) => nodes.map((node) => node.id));
		expect(ids).toHaveLength(38);
		expect(new Set(ids).size).toBe(38);
		const spin = await page
			.locator('svg.ever-mark')
			.first()
			.evaluate((element) => getComputedStyle(element).animationDuration);
		expect(spin).toBe('9s');
	});
});
