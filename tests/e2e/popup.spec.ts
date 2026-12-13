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
		// The check takes the chip's place beside the name, so the line under it keeps the row's whole width.
		await expect(current.locator('.ever-sw-text > .ever-sw-check')).toBeVisible();
		await expect(page.locator('.ever-sw-check')).toHaveCount(1);
		await expect(cell(page, 'Works')).toHaveAttribute('href', 'https://ever.works');
		await expect(page.locator('.ever-sw-panel a[target]')).toHaveCount(0);
		// "Soon" is a chip on a row that is still a link: the product has a host.
		for (const [name, href] of [
			['SI', 'https://ever.si'],
			['One', 'https://one.ever.co'],
			['Ops', 'https://ops.ever.co'],
			['Pay', 'https://pay.ever.co'],
			['Fire', 'https://fire.ever.co'],
			['Now', 'https://now.ever.co']
		] as const) {
			await expect(cell(page, name).locator('.ever-sw-chip')).toHaveText('Soon');
			await expect(cell(page, name)).toHaveAttribute('href', href);
			await expect(cell(page, name)).not.toHaveAttribute('aria-disabled', /.*/);
		}
		await expect(page.locator('.ever-sw-chip')).toHaveCount(6);
		await expect(page.locator('.ever-sw-chip', { hasText: 'Beta' })).toHaveCount(0);
		await expect(cell(page, 'Jobs')).toHaveCount(0);
		await expect(cell(page, 'SI')).toHaveAttribute('aria-label', 'Ever SI: Shared intelligence for companies, Soon');
	});

	test('Platform is first and SI second; Now, Tech, Labs and Open are a second list under a divider', async ({ page }) => {
		await openPage(page);
		await pressOpen(page);
		const names = await page.locator('.ever-sw-cell .ever-sw-name').allTextContents();
		expect(names.slice(0, 2)).toEqual(['Platform', 'SI']);
		expect(names.slice(-4)).toEqual(['Now', 'Tech', 'Labs', 'Open']);
		const sections = page.locator('.ever-sw-section');
		expect(await sections.evaluateAll((all) => all.map((section) => section.getAttribute('data-section')))).toEqual(['all', 'more']);
		await expect(sections.nth(0).locator('.ever-sw-cell')).toHaveCount(15);
		await expect(sections.nth(1).locator('.ever-sw-cell')).toHaveCount(4);
		await expect(page.locator('.ever-sw-heading')).toHaveCount(0);
		// The divider: a hairline over the second list, across the list's width, and no heading. The list has a name
		// for assistive technology.
		const line = await sections.nth(1).evaluate((section) => {
			const style = getComputedStyle(section);
			return { style: style.borderTopStyle, width: Number.parseFloat(style.borderTopWidth), box: section.getBoundingClientRect().width };
		});
		expect(line.style).toBe('solid');
		expect(line.width).toBeGreaterThan(0);
		const panelBox = await panel(page).boundingBox();
		expect(line.box).toBeGreaterThan((panelBox?.width ?? 0) * 0.9);
		await expect(page.getByRole('list', { name: 'More from Ever' })).toBeVisible();
	});

	test('every tile is the product’s own near-black square with a hairline and a white figure, the same in both themes', async ({
		page
	}) => {
		const seen: Record<string, string[]> = {};
		for (const theme of THEMES) {
			await openPage(page, `theme=${theme}`);
			await pressOpen(page);
			seen[theme] = await page.locator('.ever-sw-cell').evaluateAll((cells) =>
				cells.map((item) => {
					const tile = item.querySelector('.ever-sw-tile svg.ever-tile');
					const box = tile?.querySelector('rect');
					const size = tile?.getBoundingClientRect();
					return [
						item.querySelector('.ever-sw-name')?.textContent,
						box?.getAttribute('fill'),
						box?.getAttribute('stroke'),
						tile
							?.querySelector('path')
							?.getAttribute('fill')
							?.replace(/url\(#[^)]+\)/, 'url(#id)'),
						size?.width,
						size?.height
					].join(' ');
				})
			);
		}
		expect(seen.light).toEqual(seen.dark);
		expect(seen.light).toHaveLength(19);
		expect(seen.light).toContain('Gauzy #001F41 rgba(255,255,255,0.18) #fff 32 32');
		expect(seen.light).toContain('Platform #000000 rgba(255,255,255,0.18) url(#id) 32 32');
		const backgrounds = seen.light.map((tile) => tile.split(' ')[1]);
		expect(new Set(backgrounds).size).toBe(19);
		expect(backgrounds.filter((colour) => colour === '#000000')).toHaveLength(1);
		expect(seen.light.filter((tile) => tile.includes(' #fff '))).toHaveLength(18);
	});

	for (const size of [
		{ width: 1470, height: 695 },
		{ width: 1536, height: 740 },
		{ width: 375, height: 812 }
	]) {
		test(`every row is the same height and no description is cut at ${size.width}x${size.height}`, async ({ page }) => {
			await page.setViewportSize(size);
			// Traduora is the current site: its row has the check, and its line is one of the longest.
			await openPage(page, 'current=traduora');
			await pressOpen(page);
			const rows = await page.locator('.ever-sw-cell').evaluateAll((cells) =>
				cells.map((item) => {
					const line = item.querySelector<HTMLElement>('.ever-sw-line');
					return {
						name: item.querySelector('.ever-sw-name')?.textContent,
						height: item.getBoundingClientRect().height,
						lineHeight: line?.getBoundingClientRect().height ?? 0,
						cut: line ? line.scrollWidth > line.clientWidth : true,
						title: line?.getAttribute('title'),
						text: line?.textContent
					};
				})
			);
			expect(rows).toHaveLength(19);
			expect(new Set(rows.map((item) => item.height)).size, JSON.stringify(rows.map((item) => [item.name, item.height]))).toBe(1);
			expect(new Set(rows.map((item) => item.lineHeight)).size).toBe(1);
			expect(rows.filter((item) => item.cut).map((item) => item.name)).toEqual([]);
			// The full text is always in the title, for the day a translation is longer than its row.
			expect(rows.every((item) => item.title === item.text && (item.text ?? '').length > 0)).toBe(true);
			// The rows of one grid sit on an even pitch: no gap opens between some of them.
			const tops = await page
				.locator('.ever-sw-section')
				.first()
				.locator('.ever-sw-cell')
				.evaluateAll((cells) => [...new Set(cells.map((item) => Math.round(item.getBoundingClientRect().top * 100) / 100))]);
			const steps = new Set(tops.slice(1).map((top, index) => Math.round((top - (tops[index] ?? 0)) * 100) / 100));
			expect(steps.size, JSON.stringify([...steps])).toBe(1);
		});
	}

	test('a description too long for its row is cut with an ellipsis on one line, and the row keeps its height', async ({ page }) => {
		await openPage(page);
		await pressOpen(page);
		const before = await cell(page, 'Demand').boundingBox();
		const line = cell(page, 'Demand').locator('.ever-sw-line');
		await line.evaluate((element) => {
			element.textContent = 'On-demand commerce and marketplaces for every kind of business, in every country, in every language';
		});
		const after = await cell(page, 'Demand').boundingBox();
		expect(after?.height).toBe(before?.height);
		expect(await line.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
		const style = await line.evaluate((element) => {
			const computed = getComputedStyle(element);
			return [computed.whiteSpace, computed.overflowX, computed.textOverflow].join(' ');
		});
		expect(style).toBe('nowrap hidden ellipsis');
		expect(
			await cell(page, 'Teams')
				.boundingBox()
				.then((box) => box?.height)
		).toBe(before?.height);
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
		await expect(cell(page, 'Open')).toBeInViewport({ ratio: 1 });
		await expect(page.getByRole('link', { name: 'Browse All Apps' })).toBeInViewport({ ratio: 1 });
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
		await expect(cell(page, 'Open')).toBeInViewport({ ratio: 1 });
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

	test('"Browse All Apps" in the footer leads to the ever.co site of the environment; a site can point it elsewhere or leave it out', async ({
		page,
		context
	}) => {
		await openPage(page);
		await pressOpen(page);
		const browse = page.getByRole('link', { name: 'Browse All Apps' });
		await expect(browse).toHaveAttribute('href', 'https://ever.co/apps');
		await expect(browse).not.toHaveAttribute('target', /.*/);
		// In the footer row, right of "Create your App", on the same line.
		const add = await page.getByRole('link', { name: 'Create your App' }).boundingBox();
		const box = await browse.boundingBox();
		expect(box && add && box.x > add.x + add.width).toBe(true);
		expect(Math.abs((box?.y ?? 0) + (box?.height ?? 0) / 2 - ((add?.y ?? 0) + (add?.height ?? 0) / 2))).toBeLessThan(1);
		expect(box && box.height >= 24).toBe(true);
		await expect(page.locator('.ever-sw-footer .ever-sw-browse')).toHaveCount(1);

		await openPage(page, 'env=dev');
		await pressOpen(page);
		await expect(page.getByRole('link', { name: 'Browse All Apps' })).toHaveAttribute('href', 'https://website-dev.ever.co/apps');
		await openPage(page, 'env=stage');
		await pressOpen(page);
		await expect(page.getByRole('link', { name: 'Browse All Apps' })).toHaveAttribute('href', 'https://website-stage.ever.co/apps');
		// ever.co itself links inside its own pages.
		await openPage(page, 'browse=/apps');
		await pressOpen(page);
		await expect(page.getByRole('link', { name: 'Browse All Apps' })).toHaveAttribute('href', '/apps');
		await openPage(page, 'browse=off');
		await pressOpen(page);
		await expect(page.getByRole('link', { name: 'Browse All Apps' })).toHaveCount(0);
		await expect(page.getByRole('link', { name: 'Create your App' })).toBeVisible();

		// A press follows it in the same tab.
		await context.route('https://ever.co/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>apps</title>' }));
		await openPage(page);
		await pressOpen(page);
		await page.getByRole('link', { name: 'Browse All Apps' }).click();
		await page.waitForURL('https://ever.co/apps');
		expect(context.pages()).toHaveLength(1);
	});

	test('on a phone the footer row keeps both links in view, on one line', async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 812 });
		await openPage(page);
		await pressOpen(page);
		const add = await page.getByRole('link', { name: 'Create your App' }).boundingBox();
		const browse = await page.getByRole('link', { name: 'Browse All Apps' }).boundingBox();
		expect(add && browse && browse.x >= add.x + add.width && browse.x + browse.width <= 375).toBe(true);
		expect(browse && browse.height >= 24).toBe(true);
		await expect(page.getByRole('link', { name: 'Browse All Apps' })).toBeInViewport({ ratio: 1 });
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
		// Two grids in two columns: the main list (its last row has one cell, Hust) and, under the divider, the second.
		const steps: Array<[string, string]> = [
			['ArrowLeft', 'Platform'],
			['ArrowUp', 'Platform'],
			['ArrowRight', 'SI'],
			['ArrowRight', 'SI'],
			['ArrowUp', 'SI'],
			['ArrowDown', 'Teams'],
			['ArrowLeft', 'Works'],
			['ArrowLeft', 'Works'],
			['ArrowDown', 'Gauzy'],
			['ArrowUp', 'Works'],
			['End', 'Open'],
			['ArrowDown', 'Open'],
			['ArrowRight', 'Open'],
			['ArrowLeft', 'Labs'],
			['ArrowUp', 'Now'],
			['ArrowUp', 'Hust'],
			['ArrowRight', 'Hust'],
			['ArrowDown', 'Now'],
			['ArrowRight', 'Tech'],
			['ArrowUp', 'Hust'],
			['ArrowUp', 'Pinler'],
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
		await expect(cell(page, 'Open')).toBeInViewport({ ratio: 1 });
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

	test('the two grids are one tab stop: Tab goes to the footer row (add, then browse), then on down the page', async ({ page }) => {
		await openPage(page);
		await pressOpen(page);
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('Tab');
		await expect(page.getByRole('link', { name: 'Create your App' })).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(page.getByRole('link', { name: 'Browse All Apps' })).toBeFocused();
		await page.keyboard.press('Shift+Tab');
		await expect(page.getByRole('link', { name: 'Create your App' })).toBeFocused();
		await page.keyboard.press('Shift+Tab');
		expect(await focusedName(page)).toBe('Works');
		await page.keyboard.press('Shift+Tab');
		await expect(trigger(page)).toBeFocused();
		await expect(panel(page)).toBeVisible();
		await page.keyboard.press('Tab');
		expect(await focusedName(page)).toBe('Works');
		// One stop for both grids: the second list is reached with the arrows, not with Tab.
		expect(await page.locator('.ever-sw-cell[tabindex="0"]').count()).toBe(1);
		await page.keyboard.press('Tab');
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
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('ArrowLeft');
		expect(await focusedName(page)).toBe('Works');
		await page.keyboard.press('Space');
		await page.waitForURL('https://ever.works/');

		await openPage(page);
		await pressOpen(page);
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('ArrowLeft');
		await page.keyboard.press('Enter');
		await page.waitForURL('https://ever.works/');
	});

	test('focus is visible on a cell', async ({ page }) => {
		await openPage(page);
		await trigger(page).focus();
		await page.keyboard.press('Enter');
		await settle(page);
		await page.keyboard.press('ArrowDown');
		expect(await focusedName(page)).toBe('Works');
		const ring = await cell(page, 'Works').evaluate((element) => {
			const style = getComputedStyle(element);
			return { focused: element.matches(':focus-visible'), drawn: style.outlineStyle !== 'none' || style.boxShadow !== 'none' };
		});
		expect(ring).toEqual({ focused: true, drawn: true });
		const rest = await cell(page, 'Teams').evaluate((element) => {
			const style = getComputedStyle(element);
			return style.outlineStyle !== 'none' || style.boxShadow !== 'none';
		});
		expect(rest, 'a cell without focus has no ring').toBe(false);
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
		expect(await focusedName(page)).toBe('SI');
		await page.keyboard.press('ArrowRight');
		expect(await focusedName(page)).toBe('SI');
		const hit = await cell(page, 'SI').boundingBox();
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
		expect(await focusedName(page)).toBe('Open');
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
