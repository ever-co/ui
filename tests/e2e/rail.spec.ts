import { expect, test } from '@playwright/test';

import { axeViolations, changePrefs, EVER_COUNT, ids, navigations, openShell, railTile, railZone, THEMES, tip } from './helpers.js';

test.use({ viewport: { width: 1470, height: 695 } });

for (const theme of THEMES) {
	test.describe(`rail with 25 entries at 1470x695, ${theme}`, () => {
		test('looks as designed, and its tooltip too', async ({ page }) => {
			await openShell(page, `own=6&theme=${theme}`);
			await expect(page.locator('.ever-rail-tile[data-ever-rail-item]')).toHaveCount(25);
			await expect(page.locator('.ever-rail')).toHaveScreenshot(`rail-25-${theme}.png`);
			// From the keyboard the tooltip shows at once: no timing in the picture. Ever SI, the second tile of the
			// list, has a chip.
			await page.keyboard.press('Tab');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('ArrowDown');
			await expect(tip(page)).toContainText('Ever SI');
			await expect(tip(page).locator('.ever-tip-chip')).toHaveText('Soon');
			await expect(page).toHaveScreenshot(`rail-tip-${theme}.png`, { clip: { x: 0, y: 0, width: 420, height: 360 } });
		});

		test('has no accessibility violations, at rest and with a tooltip', async ({ page }) => {
			await openShell(page, `own=6&theme=${theme}`);
			expect(await axeViolations(page)).toEqual([]);
			await page.keyboard.press('Tab');
			await expect(tip(page)).toBeVisible();
			expect(await axeViolations(page)).toEqual([]);
		});
	});
}

test.describe('the rail', () => {
	test('every tile is the product’s own near-black square with a hairline and a white figure, the same in both themes', async ({
		page
	}) => {
		const seen: Record<string, string[]> = {};
		for (const theme of THEMES) {
			await openShell(page, `own=2&theme=${theme}`);
			seen[theme] = await page.locator('.ever-rail-tile[data-ever-rail-item] > svg.ever-tile').evaluateAll((tiles) =>
				tiles.map((tile) => {
					const box = tile.querySelector('rect');
					const figure = tile.querySelector('path');
					const size = tile.getBoundingClientRect();
					return [
						tile.parentElement?.getAttribute('data-id'),
						box?.getAttribute('fill'),
						box?.getAttribute('stroke'),
						figure?.getAttribute('fill')?.replace(/url\(#[^)]+\)/, 'url(#id)'),
						size.width,
						size.height
					].join(' ');
				})
			);
		}
		expect(seen.light).toEqual(seen.dark);
		expect(seen.light).toHaveLength(EVER_COUNT);
		expect(seen.light).toContain('gauzy #001F41 rgba(255,255,255,0.18) #fff 40 40');
		expect(seen.light.find((tile) => tile.startsWith('platform '))).toBe('platform #000000 rgba(255,255,255,0.18) url(#id) 40 40');
		// No two products share a background, and nobody but Ever Platform is black.
		const backgrounds = seen.light.map((tile) => tile.split(' ')[1]);
		expect(new Set(backgrounds).size).toBe(EVER_COUNT);
		expect(backgrounds.filter((colour) => colour === '#000000')).toHaveLength(1);
		// The person’s own apps: a picture on white, or a white letter on the neutral tile.
		await expect(page.locator('.ever-rail-tile[data-tile="picture"], .ever-rail-tile[data-tile="letter"]')).toHaveCount(2);
	});

	test('a divider where Ever’s second list starts (Now, Tech, Labs, Open) and where the person’s own apps start', async ({ page }) => {
		await openShell(page, 'own=2');
		const starts = await page
			.locator('.ever-rail-item[data-group-start] > .ever-rail-tile')
			.evaluateAll((tiles) => tiles.map((tile) => tile.getAttribute('data-id')));
		expect(starts).toEqual(['now', 'own-shop']);
		expect((await ids(railZone(page, 'list'))).slice(-6)).toEqual(['now', 'tech', 'labs', 'open', 'own-shop', 'own-wiki']);
		expect((await ids(railZone(page, 'list')))[0]).toBe('platform');
		// The divider is drawn: a hairline above the tile that starts a list.
		const line = await page
			.locator('.ever-rail-item[data-group-start]')
			.first()
			.evaluate((item) => {
				const style = getComputedStyle(item);
				return { style: style.borderTopStyle, width: Number.parseFloat(style.borderTopWidth) };
			});
		expect(line.style).toBe('solid');
		expect(line.width).toBeGreaterThan(0);
	});

	test('25 entries at 695 px: three zones, the middle one scrolls with a cue, add and gear never leave the view', async ({ page }) => {
		await openShell(page, 'own=6');
		expect(await ids(railZone(page, 'top'))).toEqual(['gauzy']);
		await expect(railZone(page, 'list')).toHaveCount(EVER_COUNT - 1 + 6);

		const frame = page.locator('.ever-rail-scroll');
		const sizes = await page.locator('.ever-rail-list').evaluate((list) => ({ scroll: list.scrollHeight, client: list.clientHeight }));
		expect(sizes.scroll).toBeGreaterThan(sizes.client);
		await expect(frame).toHaveAttribute('data-more-below', '');
		await expect(frame).not.toHaveAttribute('data-more-above', '');

		const add = page.locator('.ever-rail-add');
		const gear = page.locator('.ever-rail-gear');
		await expect(add).toBeInViewport({ ratio: 1 });
		await expect(gear).toBeInViewport({ ratio: 1 });
		await expect(railTile(page, 'gauzy')).toBeInViewport({ ratio: 1 });

		// The last tile is reached from the keyboard and scrolled into view; the fixed zones stay where they are.
		await page.keyboard.press('Tab');
		await page.keyboard.press('End');
		await expect(railTile(page, 'own-ledger')).toBeFocused();
		await expect(railTile(page, 'own-ledger')).toBeInViewport({ ratio: 1 });
		await expect(frame).toHaveAttribute('data-more-above', '');
		await expect(frame).not.toHaveAttribute('data-more-below', '');
		await expect(add).toBeInViewport({ ratio: 1 });
		await expect(gear).toBeInViewport({ ratio: 1 });
		await expect(railTile(page, 'gauzy')).toBeInViewport({ ratio: 1 });

		// Every tile in between can be brought into view the same way.
		await page.keyboard.press('Home');
		for (let step = 0; step < 24; step += 1) {
			await page.keyboard.press('ArrowDown');
			const focused = page.locator('.ever-rail-tile:focus');
			await expect(focused).toBeInViewport({ ratio: 1 });
		}
		await expect(railTile(page, 'own-ledger')).toBeFocused();

		const box = await page.locator('.ever-rail').boundingBox();
		expect(box?.width).toBe(56);
		expect(box?.height).toBe(695);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
	});

	test('a tall window shows every tile and no cue', async ({ page }) => {
		await page.setViewportSize({ width: 1470, height: 1400 });
		await openShell(page, 'own=6');
		const frame = page.locator('.ever-rail-scroll');
		await expect(frame).not.toHaveAttribute('data-more-below', '');
		await expect(frame).not.toHaveAttribute('data-more-above', '');
		await expect(railTile(page, 'own-ledger')).toBeInViewport({ ratio: 1 });
	});

	test('the app the person is in is not a link; the others are plain same-tab links, "Soon" ones too', async ({ page }) => {
		await openShell(page, 'own=2');
		const current = railTile(page, 'gauzy');
		await expect(current).toHaveAttribute('aria-current', 'page');
		await expect(current).not.toHaveAttribute('href', /.*/);
		await expect(current).toHaveAccessibleName('Ever Gauzy, current');
		const teams = railTile(page, 'teams');
		await expect(teams).toHaveAttribute('href', 'https://app.ever.team');
		await expect(teams).not.toHaveAttribute('target', /.*/);
		await expect(teams).toHaveAccessibleName('Ever Teams');
		await expect(railTile(page, 'pay')).toHaveAttribute('href', 'https://pay-app.ever.co');
		await expect(railTile(page, 'pay')).toHaveAccessibleName('Ever Pay, Soon');
		await expect(railTile(page, 'pay')).not.toHaveAttribute('aria-disabled', /.*/);
		await expect(railTile(page, 'si')).toHaveAttribute('href', 'https://ever.si');
		await expect(page.locator('.ever-rail-tile[data-id="jobs"]')).toHaveCount(0);
		await expect(railTile(page, 'own-shop')).toHaveAttribute('href', 'https://shop.example.test/');
		await expect(page.getByRole('navigation', { name: 'Ever platforms and apps' })).toBeVisible();
	});

	test('add leads to Ever Platform and the gear to Apps settings; on its own, add leads to the app’s own settings', async ({ page }) => {
		await openShell(page);
		await expect(page.locator('.ever-rail-add')).toHaveAttribute('href', /^https:\/\/app\.ever\.co\/.*add=app/);
		await expect(page.locator('.ever-rail-add')).toHaveAccessibleName('Add your own apps in Ever Platform');
		await expect(page.locator('.ever-rail-gear')).toHaveAttribute('href', /view=settings$/);
		await expect(page.locator('.ever-rail-gear')).toHaveAccessibleName('Apps settings');

		await openShell(page, 'standalone=1');
		await expect(page.locator('.ever-rail-add')).toHaveAttribute('href', /view=settings#add-an-app$/);
		await expect(page.locator('.ever-rail-add')).toHaveAccessibleName('Add an app');
	});

	test('a pick replaces the page in the same tab; a host can take the navigation over', async ({ page, context }) => {
		await context.route('https://app.ever.team/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>teams</title>' }));
		await openShell(page, 'hold=1');
		await railTile(page, 'teams').click();
		expect(await navigations(page)).toEqual([{ kind: 'app', id: 'teams', href: 'https://app.ever.team' }]);
		expect(page.url()).toContain('/index.html');
		await page.locator('.ever-rail-add').click();
		expect((await navigations(page)).at(-1)?.kind).toBe('add');

		await openShell(page);
		await railTile(page, 'teams').click();
		await page.waitForURL('https://app.ever.team/');
		expect(context.pages()).toHaveLength(1);
	});

	test('what the person pinned sits on top, what they hid is gone, and both are still so after a reload', async ({ page }) => {
		await openShell(page, 'own=3');
		await changePrefs(page, { pinned: ['works', 'own-wiki'], hidden: ['rec'], order: ['teams'] });
		expect(await ids(railZone(page, 'top'))).toEqual(['gauzy', 'works', 'own-wiki']);
		await expect(railTile(page, 'rec')).toHaveCount(0);
		expect((await ids(railZone(page, 'list')))[0]).toBe('teams');
		await expect(page.locator('.ever-rail-tile[data-id="works"]')).toHaveCount(1);

		await page.reload();
		await expect(page.locator('.pg-shell[data-prefs-status="ready"]')).toBeVisible();
		expect(await ids(railZone(page, 'top'))).toEqual(['gauzy', 'works', 'own-wiki']);
		await expect(railTile(page, 'rec')).toHaveCount(0);
	});
});

test.describe('rail tooltips', () => {
	test('a resting mouse shows the full name and the line after 300 ms, at the end of <body>, right of the tile', async ({ page }) => {
		await openShell(page);
		await page.evaluate(() => {
			const times: Record<string, number> = {};
			const tile = document.querySelector('.ever-rail-tile[data-id="works"]');
			tile?.addEventListener('pointerover', () => {
				times.over ??= performance.now();
			});
			new MutationObserver(() => {
				if (document.querySelector('.ever-tip')) {
					times.shown ??= performance.now();
				}
			}).observe(document.body, { childList: true });
			Object.assign(window, { __tipTimes: times });
		});
		const works = railTile(page, 'works');
		await works.hover();
		await expect(tip(page)).toBeVisible();
		const times = await page.evaluate(() => (window as unknown as { __tipTimes: { over: number; shown: number } }).__tipTimes);
		expect(times.shown - times.over).toBeGreaterThanOrEqual(295);
		expect(times.shown - times.over).toBeLessThan(1200);

		// For the eye only: the tile's own name and description say the same to assistive technology, always.
		await expect(tip(page)).toHaveAttribute('aria-hidden', 'true');
		await expect(tip(page).locator('.ever-tip-title')).toHaveText('Ever Works');
		await expect(tip(page).locator('.ever-tip-line')).toHaveText('AI agents that run your business');
		expect(await tip(page).evaluate((element) => element.parentElement === document.body)).toBe(true);
		await expect(works).toHaveAccessibleName('Ever Works');
		await expect(works).toHaveAccessibleDescription('AI agents that run your business');

		const tileBox = await works.boundingBox();
		const tipBox = await tip(page).boundingBox();
		expect(tipBox && tileBox && tipBox.x >= tileBox.x + tileBox.width).toBe(true);
		expect(tipBox && tileBox && Math.abs(tipBox.y + tipBox.height / 2 - (tileBox.y + tileBox.height / 2)) <= 1).toBe(true);

		await page.mouse.move(700, 400);
		await expect(tip(page)).toHaveCount(0);
		await expect(works).toHaveAccessibleDescription('AI agents that run your business');
	});

	test('a mouse that only passes shows nothing', async ({ page }) => {
		await openShell(page);
		await railTile(page, 'works').hover();
		await page.waitForTimeout(120);
		await page.mouse.move(700, 400);
		await page.waitForTimeout(400);
		await expect(tip(page)).toHaveCount(0);
	});

	test('keyboard focus shows it at once and it follows the focus; Escape hides it and keeps the focus', async ({ page }) => {
		await openShell(page);
		await page.keyboard.press('Tab');
		await expect(railTile(page, 'gauzy')).toBeFocused();
		await expect(tip(page).locator('.ever-tip-title')).toHaveText('Ever Gauzy');
		await page.keyboard.press('ArrowDown');
		await expect(tip(page).locator('.ever-tip-title')).toHaveText('Ever Platform');
		await page.keyboard.press('ArrowDown');
		await expect(tip(page).locator('.ever-tip-title')).toHaveText('Ever SI');
		await expect(tip(page).locator('.ever-tip-chip')).toHaveText('Soon');
		await expect(tip(page)).toHaveCount(1);
		await page.keyboard.press('End');
		await expect(tip(page).locator('.ever-tip-title')).toHaveText('Ever Open');
		await expect(tip(page).locator('.ever-tip-chip')).toHaveCount(0);
		await page.keyboard.press('Escape');
		await expect(tip(page)).toHaveCount(0);
		await expect(railTile(page, 'open')).toBeFocused();
		// Add and gear have theirs too.
		await page.keyboard.press('Tab');
		await expect(tip(page).locator('.ever-tip-title')).toHaveText('Add an app');
		await page.keyboard.press('Tab');
		await expect(tip(page).locator('.ever-tip-title')).toHaveText('Apps settings');
		await page.keyboard.press('Tab');
		await expect(tip(page)).toHaveCount(0);
	});

	test('a press leaves no tooltip behind, and scrolling the list hides one', async ({ page }) => {
		await openShell(page, 'own=6&hold=1');
		await railTile(page, 'teams').click();
		await page.waitForTimeout(450);
		await expect(tip(page)).toHaveCount(0);
		await page.mouse.move(700, 400);
		await railTile(page, 'works').hover();
		await expect(tip(page)).toBeVisible();
		await page.mouse.wheel(0, 200);
		await expect(tip(page)).toHaveCount(0);
		// A tile that has the keyboard's focus keeps its tooltip when it is scrolled into view, and loses it when
		// the wheel takes it out of sight.
		await page.mouse.move(700, 400);
		await railTile(page, 'teams').focus();
		await page.keyboard.press('End');
		await expect(railTile(page, 'own-ledger')).toBeFocused();
		await expect(tip(page).locator('.ever-tip-title')).toHaveText('Ledger');
		const tileBox = await railTile(page, 'own-ledger').boundingBox();
		const tipBox = await tip(page).boundingBox();
		expect(tipBox && tileBox && Math.abs(tipBox.y + tipBox.height / 2 - (tileBox.y + tileBox.height / 2)) <= 1).toBe(true);
		await page.mouse.move(28, 300);
		await page.mouse.wheel(0, -600);
		await expect(tip(page)).toHaveCount(0);
	});
});

test.describe('rail keyboard', () => {
	test('each zone is one tab stop: the top zone, the list, then add, then the gear, then the page', async ({ page }) => {
		await openShell(page, 'own=2');
		await page.keyboard.press('Tab');
		await expect(railTile(page, 'gauzy')).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(railTile(page, 'platform')).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(page.locator('.ever-rail-add')).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(page.locator('.ever-rail-gear')).toBeFocused();
		await page.keyboard.press('Tab');
		expect(await page.evaluate(() => document.activeElement?.closest('.ever-rail') === null)).toBe(true);
		for (let step = 0; step < 4; step += 1) {
			await page.keyboard.press('Shift+Tab');
		}
		await expect(railTile(page, 'gauzy')).toBeFocused();
		// The scrolling list itself never takes the focus: only tiles do.
		expect(await page.locator('.ever-rail-list').evaluate((list) => list.tabIndex)).toBe(-1);
	});

	test('arrows walk the tiles across the zones and stop at the ends; Home, End and letters jump', async ({ page }) => {
		await openShell(page, 'own=2');
		await changePrefs(page, { pinned: ['works'] });
		await page.keyboard.press('Tab');
		await page.keyboard.press('ArrowUp');
		await expect(railTile(page, 'gauzy')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(railTile(page, 'works')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(railTile(page, 'platform')).toBeFocused();
		await page.keyboard.press('End');
		await expect(railTile(page, 'own-wiki')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(railTile(page, 'own-wiki')).toBeFocused();
		await page.keyboard.press('Home');
		await expect(railTile(page, 'gauzy')).toBeFocused();
		await page.keyboard.press('t');
		await expect(railTile(page, 'teams')).toBeFocused();
		await page.keyboard.press('t');
		await expect(railTile(page, 'traduora')).toBeFocused();
		// Where the focus was in a zone is where Tab comes back to.
		await page.keyboard.press('Tab');
		await expect(page.locator('.ever-rail-add')).toBeFocused();
		await page.keyboard.press('Shift+Tab');
		await expect(railTile(page, 'traduora')).toBeFocused();
		await page.keyboard.press('Shift+Tab');
		await expect(railTile(page, 'gauzy')).toBeFocused();
	});

	test('Enter and Space follow the focused tile; on the app the person is in they do nothing', async ({ page }) => {
		await openShell(page, 'hold=1');
		await page.keyboard.press('Tab');
		await page.keyboard.press('Enter');
		await page.keyboard.press(' ');
		expect(await navigations(page)).toEqual([]);
		await page.keyboard.press('t');
		await page.keyboard.press(' ');
		await page.keyboard.press('Enter');
		expect((await navigations(page)).map((item) => item.id)).toEqual(['teams', 'teams']);
		await expect(railTile(page, 'teams')).toBeFocused();
	});

	test('focus is visible on a tile', async ({ page }) => {
		await openShell(page);
		await page.keyboard.press('Tab');
		await page.keyboard.press('ArrowDown');
		const outline = await page.locator('.ever-rail-tile:focus').evaluate((element) => {
			const style = getComputedStyle(element);
			return { width: Number.parseFloat(style.outlineWidth), style: style.outlineStyle, shadow: style.boxShadow };
		});
		expect(outline.width >= 2 || outline.shadow !== 'none').toBe(true);
	});
});

test.describe('rail on a touch screen', () => {
	test.use({ hasTouch: true });

	test('a tap shows no tooltip', async ({ page }) => {
		await openShell(page, 'hold=1');
		await railTile(page, 'teams').tap();
		await page.waitForTimeout(450);
		await expect(tip(page)).toHaveCount(0);
	});
});

test.describe('rail renderers', () => {
	test('server render then hydration: the same markup, no error, and it works', async ({ page }) => {
		const problems: string[] = [];
		page.on('console', (message) => {
			if (message.type() === 'error' || message.type() === 'warning') {
				problems.push(message.text());
			}
		});
		page.on('pageerror', (error) => problems.push(error.message));
		// What the server sent, before any script ran: the rail is already drawn.
		const response = await page.request.get('/ssr-shell.html');
		const served = await response.text();
		expect(served).toContain('class="ever-rail-nav"');
		expect((served.match(/data-ever-rail-item=/g) ?? []).length).toBe(EVER_COUNT + 2);
		await page.goto('/ssr-shell.html');
		await expect(page.locator('.pg-shell[data-prefs-status="ready"]')).toBeVisible();
		await expect(page.locator('.ever-rail-tile[data-ever-rail-item]')).toHaveCount(EVER_COUNT + 2);
		await page.keyboard.press('Tab');
		await expect(tip(page)).toBeVisible();
		expect(problems.filter((text) => !/favicon|404/.test(text))).toEqual([]);
	});

	test('React 18', async ({ page }) => {
		await page.goto('/react18.html?page=shell&current=gauzy&own=2');
		await expect(page.locator('.pg-shell[data-prefs-status="ready"]')).toBeVisible();
		await expect(page.locator('.ever-rail-tile[data-ever-rail-item]')).toHaveCount(EVER_COUNT + 2);
		await page.keyboard.press('Tab');
		await page.keyboard.press('ArrowDown');
		await expect(railTile(page, 'platform')).toBeFocused();
	});
});
