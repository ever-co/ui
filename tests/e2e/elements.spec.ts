import { expect, type Page, test } from '@playwright/test';

import {
	axeViolations,
	changePrefs,
	control,
	EVER_COUNT,
	focusedName,
	hostEvents,
	ids,
	introLog,
	layoutShift,
	MAIN_COUNT,
	MORE_COUNT,
	openHost,
	openPage,
	openShell,
	panel,
	pressOpen,
	railTile,
	railZone,
	recordIntro,
	row,
	settle,
	storedPrefs,
	tip,
	trigger
} from './helpers.js';

// The custom elements inside two hosts that are not React: one wired the way an Angular template is (element
// created and connected first, properties after), one the way a SolidJS component is (properties set on a
// detached element that is not defined yet). Every check runs in both.
const HOSTS = ['angular', 'solid'] as const;

test.use({ viewport: { width: 1470, height: 695 } });

const rows = (page: Page, group: 'ever' | 'more' | 'yours') => page.locator(`.ever-set-list[data-group="${group}"] .ever-set-row`);

for (const host of HOSTS) {
	test.describe(`<ever-app-rail> in a ${host} host`, () => {
		test('draws the same rail as the React component, from properties and attributes', async ({ page }) => {
			await openHost(page, host, 'own=6');
			await expect(page.locator('ever-app-rail .ever-rail-tile[data-ever-rail-item]')).toHaveCount(25);
			expect(await ids(railZone(page, 'top'))).toEqual(['gauzy']);
			await expect(page.locator('.ever-rail-add')).toHaveAttribute('href', /^https:\/\/app\.ever\.co\/.*add=app/);
			await expect(page.locator('.ever-rail-gear')).toHaveAttribute('href', /view=settings$/);
			// The picture is the React rail's own: one baseline for both renderers.
			await expect(page.locator('ever-app-rail')).toHaveScreenshot('rail-25-light.png');
		});

		test('has no accessibility violations, and the keyboard works as in React', async ({ page }) => {
			await openHost(page, host, 'own=2');
			expect(await axeViolations(page)).toEqual([]);
			await page.keyboard.press('Tab');
			await expect(railTile(page, 'gauzy')).toBeFocused();
			await expect(tip(page).locator('.ever-tip-title')).toHaveText('Ever Gauzy');
			expect(await axeViolations(page)).toEqual([]);
			await page.keyboard.press('ArrowDown');
			await expect(railTile(page, 'si')).toBeFocused();
			await page.keyboard.press('End');
			await expect(railTile(page, 'own-wiki')).toBeFocused();
			await page.keyboard.press('t');
			await expect(railTile(page, 'teams')).toBeFocused();
			await page.keyboard.press('Tab');
			await expect(page.locator('.ever-rail-add')).toBeFocused();
			await page.keyboard.press('Tab');
			await expect(page.locator('.ever-rail-gear')).toBeFocused();
			await page.keyboard.press('Tab');
			expect(await page.evaluate(() => document.activeElement?.closest('ever-app-rail') === null)).toBe(true);
			await expect(tip(page)).toHaveCount(0);
		});

		test('ever-navigate: the host hears of a pick and can take it over; otherwise the link is followed', async ({ page, context }) => {
			await context.route('https://app.ever.team/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>teams</title>' }));
			await openHost(page, host, 'hold=1');
			await railTile(page, 'teams').click();
			expect(await hostEvents(page, 'ever-navigate')).toEqual([
				{ type: 'ever-navigate', detail: { kind: 'app', href: 'https://app.ever.team', id: 'teams' } }
			]);
			expect(page.url()).toContain('/element.html');
			await page.locator('.ever-rail-gear').click();
			expect((await hostEvents(page, 'ever-navigate')).at(-1)?.detail.kind).toBe('settings');
			expect(page.url()).not.toContain('view=settings');

			await openHost(page, host);
			await railTile(page, 'teams').click();
			await page.waitForURL('https://app.ever.team/');
		});

		test('a property or an attribute that changes later redraws it', async ({ page }) => {
			await openHost(page, host, 'own=2');
			await page.evaluate(() => (window as unknown as { __host: { setCurrent(id: string): void } }).__host.setCurrent('teams'));
			await expect(railTile(page, 'teams')).toHaveAttribute('aria-current', 'page');
			await expect(railTile(page, 'gauzy')).not.toHaveAttribute('aria-current', 'page');
			expect(await ids(railZone(page, 'top'))).toEqual(['teams']);

			await page.locator('ever-app-rail').evaluate((element) => {
				element.setAttribute('exclude', 'rec, works');
				element.setAttribute('theme', 'dark');
			});
			await expect(railTile(page, 'rec')).toHaveCount(0);
			await expect(railTile(page, 'works')).toHaveCount(0);
			await expect(page.locator('ever-app-rail')).toHaveAttribute('data-theme', 'dark');
			// The property reads back what the attribute said.
			expect(await page.locator('ever-app-rail').evaluate((element) => (element as unknown as { exclude: string[] }).exclude)).toEqual([
				'rec',
				'works'
			]);
			expect(await page.locator('ever-app-rail').evaluate((element) => (element as unknown as { current: string }).current)).toBe('teams');
		});

		test('preferences: what the person pinned and hid shows at once, and the host is told', async ({ page }) => {
			await openHost(page, host, 'own=2');
			await page.evaluate(async () => {
				const session = (window as unknown as { __prefs: { update(change: (prefs: object) => object): Promise<unknown> } }).__prefs;
				await session.update((prefs) => ({ ...prefs, pinned: ['works', 'own-wiki'], hidden: ['rec'] }));
			});
			expect(await ids(railZone(page, 'top'))).toEqual(['gauzy', 'works', 'own-wiki']);
			await expect(railTile(page, 'rec')).toHaveCount(0);
			expect((await storedPrefs(page)).prefs.version).toBe(1);
			const told = await hostEvents(page, 'ever-prefs-change');
			if (host === 'solid') {
				// The element was given the session: it follows it and reports every change.
				expect(told.at(-1)?.detail).toEqual({
					prefs: { version: 1, hidden: ['rec'], pinned: ['works', 'own-wiki'], order: [] },
					status: 'ready',
					mode: 'account'
				});
			} else {
				// The host binds `prefs` itself: the element has nothing to report.
				expect(told).toEqual([]);
			}
		});

		test('taken out of the page it leaves nothing behind; put back it works again', async ({ page }) => {
			await openHost(page, host);
			await page.keyboard.press('Tab');
			await expect(tip(page)).toBeVisible();
			await page.evaluate(() => {
				const element = document.querySelector('ever-app-rail') as HTMLElement;
				const parent = element.parentElement as HTMLElement;
				element.remove();
				Object.assign(window, { __putBack: () => parent.append(element) });
			});
			await expect(tip(page)).toHaveCount(0);
			await expect(page.locator('.ever-rail-tile')).toHaveCount(0);
			await page.evaluate(() => (window as unknown as { __putBack(): void }).__putBack());
			await expect(page.locator('ever-app-rail .ever-rail-tile[data-ever-rail-item]')).toHaveCount(EVER_COUNT);
			await expect(railTile(page, 'gauzy')).toHaveAttribute('aria-current', 'page');
		});
	});

	test.describe(`<ever-app-switcher> in a ${host} host`, () => {
		test('in an app: the figure opens the list with its sections, and ever-open-change says so', async ({ page }) => {
			await openHost(page, host, 'placement=header&own=3');
			await page.evaluate(async () => {
				const session = (window as unknown as { __prefs: { update(change: (prefs: object) => object): Promise<unknown> } }).__prefs;
				await session.update((prefs) => ({ ...prefs, pinned: ['works', 'own-wiki'], hidden: ['rec'] }));
			});
			await trigger(page).click();
			await expect(panel(page)).toBeVisible();
			await settle(page);
			expect(await page.locator('.ever-sw-heading').allTextContents()).toEqual(['Pinned', 'Ever apps', 'Your apps']);
			// Ever's second list sits under Ever apps behind a divider, without a heading of its own.
			expect(
				await page.locator('.ever-sw-section').evaluateAll((sections) => sections.map((section) => section.getAttribute('data-section')))
			).toEqual(['pinned', 'ever', 'more', 'yours']);
			expect(await ids(page.locator('[data-section="more"] .ever-sw-cell'))).toEqual(['now', 'tech', 'labs', 'open']);
			await expect(page.getByRole('link', { name: 'Browse All Apps' })).toHaveCount(0);
			expect(await ids(page.locator('[data-section="pinned"] .ever-sw-cell'))).toEqual(['works', 'own-wiki']);
			await expect(page.locator('.ever-sw-cell[data-id="rec"]')).toHaveCount(0);
			await expect(page.locator('.ever-sw-cell[data-id="gauzy"]')).toHaveAttribute('aria-current', 'page');
			await expect(page.locator('.ever-sw-gear')).toHaveAttribute('href', /view=settings$/);
			await expect(page.locator('.ever-sw-add')).toHaveAttribute('href', /^https:\/\/app\.ever\.co\/.*add=app/);
			// The same list as the React component draws for the same person.
			await expect(panel(page)).toHaveScreenshot('popup-app-sections.png');
			expect(await axeViolations(page)).toEqual([]);

			await page.keyboard.press('Escape');
			await expect(panel(page)).toHaveCount(0);
			expect((await hostEvents(page, 'ever-open-change')).map((event) => event.detail)).toEqual([
				{ open: true, reason: 'press' },
				{ open: false, reason: 'press' }
			]);
		});

		test('keyboard: Enter opens on the current app, arrows cross the sections, Escape gives the focus back', async ({ page }) => {
			await openHost(page, host, 'placement=header&own=3');
			await page.evaluate(async () => {
				const session = (window as unknown as { __prefs: { update(change: (prefs: object) => object): Promise<unknown> } }).__prefs;
				await session.update((prefs) => ({ ...prefs, pinned: ['works', 'teams', 'own-wiki'] }));
			});
			await trigger(page).focus();
			await page.keyboard.press('Enter');
			await expect(panel(page)).toBeVisible();
			expect(await focusedName(page)).toBe('Gauzy');
			await page.keyboard.press('Home');
			expect(await focusedName(page)).toBe('Works');
			await page.keyboard.press('ArrowRight');
			expect(await focusedName(page)).toBe('Teams');
			// Down from the first grid's second column lands in the second column of the next grid; Up from there goes
			// to the last cell of the grid above, whose last row is shorter; Down again keeps that cell's column.
			await page.keyboard.press('ArrowDown');
			expect(await focusedName(page)).toBe('Platform');
			await page.keyboard.press('ArrowUp');
			expect(await focusedName(page)).toBe('Wiki');
			await page.keyboard.press('ArrowDown');
			expect(await focusedName(page)).toBe('SI');
			await page.keyboard.press('End');
			expect(await focusedName(page)).toBe('Help Desk');
			await page.keyboard.press('Tab');
			await expect(page.locator('.ever-sw-add')).toBeFocused();
			await page.keyboard.press('Tab');
			await expect(page.locator('.ever-sw-gear')).toBeFocused();
			await page.keyboard.press('Escape');
			await expect(panel(page)).toHaveCount(0);
			await expect(trigger(page)).toBeFocused();
		});

		test('mouse: hover opens without taking the focus; a press pins; a press outside closes', async ({ page }) => {
			await openHost(page, host, 'placement=header');
			await trigger(page).hover();
			await expect(panel(page)).toBeVisible();
			expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
			await page.mouse.move(900, 500);
			await expect(panel(page)).toHaveCount(0);
			await trigger(page).click();
			await expect(panel(page)).toBeVisible();
			await page.mouse.move(900, 500);
			await page.waitForTimeout(500);
			await expect(panel(page)).toBeVisible();
			await page.mouse.click(900, 500);
			await expect(panel(page)).toHaveCount(0);
		});

		test('a pick is told to the host first, and closes the list', async ({ page }) => {
			await openHost(page, host, 'placement=header&hold=1');
			await trigger(page).click();
			await page.locator('.ever-sw-cell[data-id="teams"]').click();
			expect((await hostEvents(page, 'ever-navigate')).map((event) => event.detail)).toEqual([
				{ kind: 'app', href: 'https://app.ever.team', id: 'teams' }
			]);
			expect(page.url()).toContain('/element.html');
			await expect(panel(page)).toHaveCount(0);
		});

		test('on a public site: the two lists, "Create your App", "Browse All Apps", no gear, and the same picture as the React site', async ({
			page
		}) => {
			await openHost(page, host, 'page=site&current=co&intro=0');
			await trigger(page).click();
			await expect(panel(page)).toBeVisible();
			await settle(page);
			await expect(page.locator('.ever-sw-heading')).toHaveCount(0);
			await expect(page.locator('.ever-sw-cell')).toHaveCount(EVER_COUNT);
			await expect(page.locator('[data-section="all"] .ever-sw-cell')).toHaveCount(MAIN_COUNT);
			expect(await ids(page.locator('[data-section="more"] .ever-sw-cell'))).toEqual(['now', 'tech', 'labs', 'open']);
			await expect(page.getByRole('link', { name: 'Create your App' })).toBeVisible();
			await expect(page.getByRole('link', { name: 'Browse All Apps' })).toHaveAttribute('href', 'https://ever.co/apps');
			await expect(page.locator('.ever-sw-gear')).toHaveCount(0);
			await expect(panel(page)).toHaveScreenshot('popup-site-panel.png');
			expect(await axeViolations(page)).toEqual([]);
		});

		test('on a public site the first-visit sequence runs once, shifts nothing, and never in an app', async ({ page }) => {
			await recordIntro(page);
			await page.goto(`/element.html?host=${host}&page=site&current=co`);
			await expect(panel(page)).toBeVisible({ timeout: 4000 });
			await expect(panel(page)).toHaveCount(0, { timeout: 7000 });
			expect(await introLog(page)).toEqual(['pointer:on', 'panel:on', 'pointer:off', 'panel:off']);
			expect(await layoutShift(page)).toBe(0);
			expect((await hostEvents(page, 'ever-open-change')).map((event) => event.detail)).toEqual([
				{ open: true, reason: 'intro' },
				{ open: false, reason: 'intro' }
			]);

			await page.reload();
			await expect(trigger(page)).toBeVisible();
			await page.waitForTimeout(2500);
			expect(await introLog(page)).toEqual([]);

			await page.evaluate(() => localStorage.clear());
			await page.goto(`/element.html?host=${host}&placement=header`);
			await expect(trigger(page)).toBeVisible();
			await page.waitForTimeout(2500);
			expect(await introLog(page)).toEqual([]);
		});

		test('a consent box the page names in intro-defer-while: the first-visit sequence waits for the answer', async ({ page }) => {
			await recordIntro(page);
			await page.goto(`/element.html?host=${host}&page=site&current=co&consent=1`);
			await expect(page.locator('.pg-consent')).toBeVisible();
			await page.waitForTimeout(2500);
			expect(await introLog(page)).toEqual([]);
			expect(await page.evaluate(() => localStorage.getItem('ever-switcher-intro-seen'))).toBeNull();
			await page.getByRole('button', { name: 'Accept' }).click();
			await expect(panel(page)).toBeVisible({ timeout: 5000 });
			await expect(panel(page)).toHaveCount(0, { timeout: 7000 });
			expect(await introLog(page)).toEqual(['pointer:on', 'panel:on', 'pointer:off', 'panel:off']);
		});

		test('a fixed box that nothing names: the first-visit sequence waits for it too', async ({ page }) => {
			await recordIntro(page);
			await page.goto(`/element.html?host=${host}&page=site&current=co&consent=region`);
			await expect(page.getByRole('region', { name: 'Cookies' })).toBeVisible();
			await page.waitForTimeout(2500);
			expect(await introLog(page)).toEqual([]);
			expect(await page.evaluate(() => localStorage.getItem('ever-switcher-intro-seen'))).toBeNull();
			await page.getByRole('button', { name: 'Accept' }).click();
			await expect(panel(page)).toBeVisible({ timeout: 5000 });
			await expect(panel(page)).toHaveCount(0, { timeout: 7000 });
			expect(await introLog(page)).toEqual(['pointer:on', 'panel:on', 'pointer:off', 'panel:off']);
		});

		test('taken out of the page while open, its list goes with it', async ({ page }) => {
			await openHost(page, host, 'placement=header');
			await trigger(page).click();
			await expect(panel(page)).toBeVisible();
			await page.evaluate(() => document.querySelector('ever-app-switcher')?.remove());
			await expect(panel(page)).toHaveCount(0);
		});
	});

	test.describe(`<ever-apps-settings> in a ${host} host`, () => {
		test('the blocks work, the switcher beside them follows, and the page has no accessibility violations', async ({ page }) => {
			await openHost(page, host, 'view=settings&own=3');
			await expect(rows(page, 'ever')).toHaveCount(MAIN_COUNT);
			await expect(rows(page, 'more')).toHaveCount(MORE_COUNT);
			await expect(rows(page, 'yours')).toHaveCount(3);
			expect(await axeViolations(page)).toEqual([]);

			await control(page, 'show:rec').click();
			await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'false');
			await expect(control(page, 'show:rec')).toBeFocused();
			await expect(railTile(page, 'rec')).toHaveCount(0);
			await control(page, 'pin:works').click();
			await expect.poll(() => ids(railZone(page, 'top'))).toEqual(['gauzy', 'works']);

			await control(page, 'grip:platform').focus();
			await page.keyboard.press('ArrowDown');
			expect((await ids(rows(page, 'ever'))).slice(0, 3)).toEqual(['si', 'works', 'platform']);
			await expect(control(page, 'grip:platform')).toBeFocused();
			await expect(page.locator('.ever-set-live')).toHaveText('Ever Platform moved to place 3 of 15.');

			await control(page, 'details:teams').click();
			await expect(page.getByRole('dialog', { name: 'Ever Teams' })).toContainText('Ever Teams is where a team plans projects');
			await page.keyboard.press('Escape');
			await expect(control(page, 'details:teams')).toBeFocused();

			await expect.poll(async () => (await storedPrefs(page)).prefs).toMatchObject({ hidden: ['rec'], pinned: ['works'] });
			const told = await hostEvents(page, 'ever-prefs-change');
			expect(told.length).toBeGreaterThan(0);
			expect(told.at(-1)?.detail.prefs).toMatchObject({ hidden: ['rec'] });
		});

		test('the placement picker and reset reach the host as changed preferences', async ({ page }) => {
			await openHost(page, host, 'view=settings');
			await page.getByRole('radio', { name: /Top bar/ }).check();
			await expect.poll(async () => (await storedPrefs(page)).prefs.placement).toBe('header');
			await control(page, 'reset').click();
			await control(page, 'reset-yes').click();
			await expect.poll(async () => (await storedPrefs(page)).prefs.placement).toBeUndefined();
			await expect(page.getByRole('radio', { name: /Left bar/ })).toBeChecked();
		});
	});
}

test.describe('the React components draw the same lists', () => {
	// The same names as the pictures above: one baseline for the React renderer and the two element hosts.
	test('in an app, with the same person’s sections', async ({ page }) => {
		await openShell(page, 'placement=header&own=3');
		await changePrefs(page, { pinned: ['works', 'own-wiki'], hidden: ['rec'] });
		await trigger(page).click();
		await expect(panel(page)).toBeVisible();
		await settle(page);
		await expect(panel(page)).toHaveScreenshot('popup-app-sections.png');
	});

	test('on a public site', async ({ page }) => {
		await openPage(page, 'current=co');
		await pressOpen(page);
		await expect(panel(page)).toHaveScreenshot('popup-site-panel.png');
	});
});

test.describe('<ever-apps-settings> without a session', () => {
	test('the host keeps the set itself: every change arrives as ever-prefs-change with the new set', async ({ page }) => {
		await openHost(page, 'angular', 'view=settings&store=none');
		await control(page, 'show:rec').click();
		await control(page, 'down:platform').click();
		const told = await hostEvents(page, 'ever-prefs-change');
		expect(told.map((event) => (event.detail.what as { kind: string }).kind)).toEqual(['show', 'move']);
		expect(told[0]?.detail.prefs).toMatchObject({ hidden: ['rec'] });
		const moved = (told[1]?.detail.prefs ?? {}) as { hidden?: string[]; order?: string[] };
		expect(moved.hidden).toEqual(['rec']);
		expect(moved.order?.slice(0, 3)).toEqual(['si', 'works', 'platform']);
		// The host set `prefs` on both elements: the blocks and the rail show the change.
		await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'false');
		await expect(railTile(page, 'rec')).toHaveCount(0);
		await expect(row(page, 'rec')).toHaveAttribute('data-hidden', '');
	});
});

test.describe('<ever-mark>', () => {
	test('draws the figure of an app from attributes, and redraws when one changes', async ({ page }) => {
		await openHost(page, 'angular');
		await page.evaluate(() => {
			const mark = document.createElement('ever-mark');
			mark.setAttribute('app', 'teams');
			mark.setAttribute('size', '48');
			mark.setAttribute('label', 'Ever Teams');
			mark.id = 'probe';
			document.body.append(mark);
		});
		const svg = page.locator('#probe svg.ever-mark');
		await expect(svg).toHaveAttribute('data-app', 'teams');
		await expect(svg).toHaveAttribute('width', '48');
		await expect(page.getByRole('img', { name: 'Ever Teams' })).toBeVisible();
		await page.locator('#probe').evaluate((element) => element.setAttribute('app', 'works'));
		await expect(svg).toHaveAttribute('data-app', 'works');
		await page.locator('#probe').evaluate((element) => {
			(element as unknown as { size: number }).size = 24;
		});
		await expect(svg).toHaveAttribute('width', '24');
	});
});
