import { expect, type Page, test } from '@playwright/test';

import {
	axeViolations,
	changePrefs,
	control,
	EVER_COUNT,
	ids,
	MAIN_COUNT,
	MORE_COUNT,
	navigations,
	openShell,
	railTile,
	railZone,
	row,
	storedPrefs,
	THEMES
} from './helpers.js';

test.use({ viewport: { width: 1470, height: 695 } });

const rows = (page: Page, group: 'ever' | 'more' | 'yours') => page.locator(`.ever-set-list[data-group="${group}"] .ever-set-row`);
const live = (page: Page) => page.locator('.ever-set-live');
const drawer = (page: Page) => page.locator('.ever-set-drawer');
const backendLog = (page: Page) => page.evaluate(() => (window as unknown as { __backendLog?: unknown[][] }).__backendLog ?? []);

/** Waits until every change made so far has been stored. */
async function settled(page: Page): Promise<Record<string, unknown>> {
	await page.evaluate(() =>
		(window as unknown as { __prefs: { update(change: (prefs: object) => object): Promise<unknown> } }).__prefs.update((prefs) => prefs)
	);
	return (await storedPrefs(page)).prefs;
}

for (const theme of THEMES) {
	test.describe(`Apps settings at 1470x695, ${theme}`, () => {
		test('looks as designed', async ({ page }) => {
			await openShell(page, `view=settings&own=3&theme=${theme}`);
			await changePrefs(page, { pinned: ['works'], hidden: ['rec'] });
			await expect(page).toHaveScreenshot(`settings-${theme}.png`);
			await page.locator('[data-part="placement"]').scrollIntoViewIfNeeded();
			await page.locator('[data-part="reset"]').scrollIntoViewIfNeeded();
			await expect(page.locator('.pg-shell-main')).toHaveScreenshot(`settings-end-${theme}.png`);
		});

		test('has no accessibility violations: the page, the reset question and the details drawer', async ({ page }) => {
			await openShell(page, `view=settings&own=3&theme=${theme}`);
			await changePrefs(page, { pinned: ['works'], hidden: ['rec'] });
			expect(await axeViolations(page)).toEqual([]);
			await control(page, 'reset').click();
			expect(await axeViolations(page)).toEqual([]);
			await control(page, 'details:teams').click();
			await expect(drawer(page)).toBeVisible();
			expect(await axeViolations(page)).toEqual([]);
		});
	});
}

test.describe('Apps settings on a phone', () => {
	test.use({ viewport: { width: 375, height: 812 } });

	test('the controls go under the name, nothing is cut off, and it has no accessibility violations', async ({ page }) => {
		await openShell(page, 'view=settings&own=1&placement=header');
		await expect(page).toHaveScreenshot('settings-phone.png');
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		for (const key of ['pin:teams', 'show:teams', 'up:teams', 'down:teams', 'details:teams']) {
			const box = await control(page, key).boundingBox();
			expect(box && box.x >= 0 && box.x + box.width <= 375, key).toBe(true);
			expect(box && box.height >= 24 && box.width >= 24, `${key} is a 24 px target`).toBe(true);
		}
		expect(await axeViolations(page)).toEqual([]);
	});
});

test.describe('Your switcher', () => {
	test('a row for every app in three lists, each named in full, with its controls', async ({ page }) => {
		await openShell(page, 'view=settings&own=3');
		await expect(page.getByRole('heading', { level: 1, name: 'Apps settings' })).toBeVisible();
		await expect(page.getByRole('heading', { level: 2, name: 'Your switcher' })).toBeVisible();
		await expect(rows(page, 'ever')).toHaveCount(MAIN_COUNT);
		await expect(rows(page, 'more')).toHaveCount(MORE_COUNT);
		expect(await ids(rows(page, 'more'))).toEqual(['now', 'tech', 'labs', 'open']);
		expect((await ids(rows(page, 'ever'))).slice(0, 2)).toEqual(['platform', 'si']);
		await expect(rows(page, 'yours')).toHaveCount(3);
		await expect(page.locator('.ever-set-row')).toHaveCount(EVER_COUNT + 3);
		await expect(page.getByRole('list', { name: 'Ever apps' })).toBeVisible();
		await expect(page.getByRole('list', { name: 'More from Ever' })).toBeVisible();
		await expect(page.getByRole('list', { name: 'Your apps' })).toBeVisible();
		await expect(row(page, 'teams').locator('.ever-set-name')).toHaveText('Ever Teams');
		await expect(row(page, 'teams').locator('.ever-set-line')).toHaveText('Work and project management');
		await expect(page.getByRole('switch', { name: 'Show Ever Teams' })).toBeChecked();
		await expect(page.getByRole('button', { name: 'Pin Ever Teams' })).toHaveAttribute('aria-pressed', 'false');
		await expect(page.getByRole('button', { name: 'Move Ever Teams up' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Move Ever Teams down' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Details of Ever Teams' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Reorder Ever Teams' })).toHaveAccessibleDescription(
			'Drag to reorder, or press the Up or Down arrow key.'
		);
		await expect(row(page, 'one').locator('.ever-set-chip')).toHaveText('Soon');
		await expect(page.locator('.ever-set-chip', { hasText: 'Beta' })).toHaveCount(0);
		await expect(row(page, 'jobs')).toHaveCount(0);
		// Each row shows the product's tile: its near-black square, the figure in white.
		await expect(row(page, 'teams').locator('.ever-set-tile svg.ever-tile rect')).toHaveAttribute('fill', '#001C1C');
		await expect(row(page, 'teams').locator('.ever-set-tile svg.ever-tile path')).toHaveAttribute('fill', '#fff');
		await expect(row(page, 'platform').locator('.ever-set-tile svg.ever-tile rect')).toHaveAttribute('fill', '#000000');
		await expect(row(page, 'own-shop').locator('.ever-set-name')).toHaveText('Corner Shop');
	});

	test('Show: off takes the app out of the switcher at once, and it is stored', async ({ page }) => {
		await openShell(page, 'view=settings');
		await expect(railTile(page, 'rec')).toHaveCount(1);
		await control(page, 'show:rec').click();
		await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'false');
		await expect(control(page, 'show:rec')).toBeFocused();
		await expect(row(page, 'rec')).toHaveAttribute('data-hidden', '');
		await expect(railTile(page, 'rec')).toHaveCount(0);
		expect((await settled(page)).hidden).toEqual(['rec']);
		expect((await backendLog(page)).filter((entry) => entry[1] === 'write')).toEqual([['account', 'write', 'ada', 0]]);

		// Space on the switch turns it back on.
		await page.keyboard.press(' ');
		await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'true');
		await expect(railTile(page, 'rec')).toHaveCount(1);
		expect((await settled(page)).hidden).toEqual([]);

		await control(page, 'show:teams').click();
		await page.reload();
		await expect(page.locator('.pg-shell[data-prefs-status="ready"]')).toBeVisible();
		await expect(control(page, 'show:teams')).toHaveAttribute('aria-checked', 'false');
		await expect(railTile(page, 'teams')).toHaveCount(0);
	});

	test('the app the person is in cannot be hidden', async ({ page }) => {
		await openShell(page, 'view=settings');
		const show = control(page, 'show:gauzy');
		await expect(show).toHaveAttribute('aria-checked', 'true');
		await expect(show).toHaveAttribute('aria-disabled', 'true');
		await expect(show).toHaveAccessibleDescription('The app you are in is always shown.');
		await expect(row(page, 'gauzy').locator('.ever-set-here')).toHaveText('You are here');
		await show.click({ force: true });
		await expect(show).toHaveAttribute('aria-checked', 'true');
		await expect(live(page)).toHaveText('The app you are in is always shown.');
		expect((await settled(page)).hidden).toEqual([]);
	});

	test('Pin: pinned apps go on top of the rail; six at most, and the others say why', async ({ page }) => {
		await openShell(page, 'view=settings&own=2');
		await control(page, 'pin:works').click();
		await expect(control(page, 'pin:works')).toHaveAttribute('aria-pressed', 'true');
		await expect(control(page, 'pin:works')).toBeFocused();
		await control(page, 'pin:own-wiki').click();
		expect(await ids(railZone(page, 'top'))).toEqual(['gauzy', 'works', 'own-wiki']);
		expect((await settled(page)).pinned).toEqual(['works', 'own-wiki']);

		for (const id of ['platform', 'teams', 'demand', 'traduora']) {
			await control(page, `pin:${id}`).click();
		}
		await expect(page.locator('.ever-set-pin[aria-pressed="true"]')).toHaveCount(6);
		const tech = control(page, 'pin:tech');
		await expect(tech).toHaveAttribute('aria-disabled', 'true');
		await expect(tech).toHaveAccessibleDescription('You can pin up to 6 apps. Unpin one first.');
		await tech.click({ force: true });
		await expect(tech).toHaveAttribute('aria-pressed', 'false');
		await expect(live(page)).toHaveText('You can pin up to 6 apps. Unpin one first.');

		await control(page, 'pin:teams').click();
		await expect(control(page, 'pin:teams')).toHaveAttribute('aria-pressed', 'false');
		await expect(tech).not.toHaveAttribute('aria-disabled', 'true');
		await tech.click();
		await expect(tech).toHaveAttribute('aria-pressed', 'true');
		// Pinned apps keep the order of the list, whenever they were pinned.
		expect((await settled(page)).pinned).toEqual(['platform', 'works', 'demand', 'traduora', 'tech', 'own-wiki']);
	});

	test('a hidden app cannot be pinned, and a pinned one can always be unpinned', async ({ page }) => {
		await openShell(page, 'view=settings');
		await control(page, 'show:rec').click();
		await expect(control(page, 'pin:rec')).toHaveAttribute('aria-disabled', 'true');
		await expect(control(page, 'pin:rec')).toHaveAccessibleDescription('Show the app to pin it.');
		await control(page, 'pin:teams').click();
		await control(page, 'show:teams').click();
		await expect(control(page, 'pin:teams')).not.toHaveAttribute('aria-disabled', 'true');
		await control(page, 'pin:teams').click();
		await expect(control(page, 'pin:teams')).toHaveAttribute('aria-pressed', 'false');
		await expect(control(page, 'pin:teams')).toHaveAttribute('aria-disabled', 'true');
	});
});

test.describe('reorder', () => {
	test('by the buttons: the row moves, the focus stays on the button, the move is announced and stored', async ({ page }) => {
		await openShell(page, 'view=settings');
		expect((await ids(rows(page, 'ever'))).slice(0, 3)).toEqual(['platform', 'si', 'works']);
		await expect(control(page, 'up:platform')).toHaveAttribute('aria-disabled', 'true');

		await control(page, 'down:platform').click();
		expect((await ids(rows(page, 'ever'))).slice(0, 3)).toEqual(['si', 'platform', 'works']);
		await expect(control(page, 'down:platform')).toBeFocused();
		await expect(live(page)).toHaveText('Ever Platform moved to place 2 of 15.');
		await page.keyboard.press('Enter');
		expect((await ids(rows(page, 'ever'))).slice(0, 3)).toEqual(['si', 'works', 'platform']);
		await expect(live(page)).toHaveText('Ever Platform moved to place 3 of 15.');
		expect(((await settled(page)).order as string[]).slice(0, 3)).toEqual(['si', 'works', 'platform']);
		// The switcher follows: the rail's list starts with the new order (the app the person is in sits on top).
		expect((await ids(railZone(page, 'list'))).slice(0, 3)).toEqual(['si', 'works', 'platform']);

		// At the top the button stays where it is and does nothing more.
		await expect(control(page, 'up:si')).toHaveAttribute('aria-disabled', 'true');
		await control(page, 'up:si').click({ force: true });
		expect((await ids(rows(page, 'ever')))[0]).toBe('si');

		// The second list is a list of its own: its first row cannot climb into the main list, its last cannot leave it.
		await expect(control(page, 'up:now')).toHaveAttribute('aria-disabled', 'true');
		await expect(control(page, 'down:open')).toHaveAttribute('aria-disabled', 'true');
		await expect(control(page, 'down:hust')).toHaveAttribute('aria-disabled', 'true');
		await control(page, 'down:now').click();
		expect(await ids(rows(page, 'more'))).toEqual(['tech', 'now', 'labs', 'open']);
		await expect(live(page)).toHaveText('Ever Now moved to place 2 of 4.');
		await expect(rows(page, 'ever')).toHaveCount(MAIN_COUNT);
	});

	test('by the keyboard on the handle: Up and Down move the row and keep the focus on it', async ({ page }) => {
		await openShell(page, 'view=settings&own=3');
		await control(page, 'grip:teams').focus();
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('ArrowDown');
		expect((await ids(rows(page, 'ever'))).slice(0, 6)).toEqual(['platform', 'si', 'works', 'gauzy', 'demand', 'teams']);
		await expect(control(page, 'grip:teams')).toBeFocused();
		await expect(live(page)).toHaveText('Ever Teams moved to place 6 of 15.');
		await page.keyboard.press('ArrowUp');
		expect((await ids(rows(page, 'ever'))).slice(0, 6)).toEqual(['platform', 'si', 'works', 'gauzy', 'teams', 'demand']);
		await expect(live(page)).toHaveText('Ever Teams moved to place 5 of 15.');

		// A person's own apps are a group of their own: a row stops at the group's edge.
		await control(page, 'grip:own-shop').focus();
		await page.keyboard.press('ArrowUp');
		expect(await ids(rows(page, 'yours'))).toEqual(['own-shop', 'own-wiki', 'own-desk']);
		await page.keyboard.press('ArrowDown');
		expect(await ids(rows(page, 'yours'))).toEqual(['own-wiki', 'own-shop', 'own-desk']);
		await expect(live(page)).toHaveText('Corner Shop moved to place 2 of 3.');
		const order = (await settled(page)).order as string[];
		expect(order.slice(-3)).toEqual(['own-wiki', 'own-shop', 'own-desk']);
	});

	test('by dragging the handle: the row follows the mouse, the others make room, letting go stores the place', async ({ page }) => {
		await openShell(page, 'view=settings');
		const grip = await control(page, 'grip:platform').boundingBox();
		const third = await row(page, 'works').boundingBox();
		if (!grip || !third) {
			throw new Error('rows not found');
		}
		await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
		await page.mouse.down();
		await page.mouse.move(grip.x + grip.width / 2, third.y + third.height / 2 + 8, { steps: 8 });
		await expect(row(page, 'platform')).toHaveAttribute('data-dragging', '');
		expect(await row(page, 'si').evaluate((element) => element.style.transform)).toMatch(/translateY\(-\d/);
		expect(await row(page, 'gauzy').evaluate((element) => element.style.transform)).toBe('');
		await page.mouse.up();
		await expect(row(page, 'platform')).not.toHaveAttribute('data-dragging', '');
		expect((await ids(rows(page, 'ever'))).slice(0, 4)).toEqual(['si', 'works', 'platform', 'teams']);
		await expect(live(page)).toHaveText('Ever Platform moved to place 3 of 15.');
		expect(((await settled(page)).order as string[]).slice(0, 3)).toEqual(['si', 'works', 'platform']);
		expect(await row(page, 'si').evaluate((element) => element.style.transform)).toBe('');
	});

	test('Escape while dragging puts the row back', async ({ page }) => {
		await openShell(page, 'view=settings');
		const grip = await control(page, 'grip:platform').boundingBox();
		if (!grip) {
			throw new Error('row not found');
		}
		await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
		await page.mouse.down();
		await page.mouse.move(grip.x + grip.width / 2, grip.y + 160, { steps: 6 });
		await expect(row(page, 'platform')).toHaveAttribute('data-dragging', '');
		await page.keyboard.press('Escape');
		await expect(row(page, 'platform')).not.toHaveAttribute('data-dragging', '');
		await page.mouse.up();
		expect((await ids(rows(page, 'ever'))).slice(0, 3)).toEqual(['platform', 'si', 'works']);
		expect((await settled(page)).order).toEqual([]);
	});

	test('dragging to the edge of the page scrolls on: the last row of a list can be brought to its top', async ({ page }) => {
		await openShell(page, 'view=settings');
		await row(page, 'hust').scrollIntoViewIfNeeded();
		const grip = await control(page, 'grip:hust').boundingBox();
		if (!grip) {
			throw new Error('row not found');
		}
		await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
		await page.mouse.down();
		await page.mouse.move(grip.x + grip.width / 2, 24, { steps: 10 });
		// Held within 48 px of the top edge of what scrolls, the page scrolls on until the list's first row is reached.
		await expect.poll(() => page.locator('.pg-shell-page').evaluate((element) => element.scrollTop), { timeout: 15_000 }).toBeLessThan(260);
		await page.mouse.move(grip.x + grip.width / 2, 26, { steps: 2 });
		await expect.poll(() => row(page, 'platform').evaluate((element) => element.style.transform)).toMatch(/translateY\(\d/);
		await page.mouse.up();
		expect((await ids(rows(page, 'ever'))).slice(0, 2)).toEqual(['hust', 'platform']);
		expect(await ids(rows(page, 'more'))).toEqual(['now', 'tech', 'labs', 'open']);
	});
});

test.describe('Where it shows', () => {
	test('the app’s default is checked; a choice moves the switcher at once and is stored; arrows work', async ({ page }) => {
		await openShell(page, 'view=settings');
		const group = page.getByRole('radiogroup', { name: 'Where it shows' });
		await expect(group.getByRole('radio')).toHaveCount(2);
		await expect(group.getByRole('radio', { name: /Left bar/ })).toBeChecked();
		await expect(page.locator('.ever-rail')).toHaveCount(1);

		await group.getByRole('radio', { name: /Top bar/ }).check();
		await expect(page.locator('.ever-rail')).toHaveCount(0);
		await expect(page.locator('.pg-shell-bar .ever-sw-trigger')).toBeVisible();
		await expect(group.getByRole('radio', { name: /Top bar/ })).toBeChecked();
		expect((await settled(page)).placement).toBe('header');

		await group.getByRole('radio', { name: /Top bar/ }).focus();
		await page.keyboard.press('ArrowLeft');
		await expect(group.getByRole('radio', { name: /Left bar/ })).toBeChecked();
		await expect(group.getByRole('radio', { name: /Left bar/ })).toBeFocused();
		await expect(page.locator('.ever-rail')).toHaveCount(1);
		expect((await settled(page)).placement).toBe('rail');

		await page.reload();
		await expect(page.locator('.pg-shell[data-prefs-status="ready"]')).toBeVisible();
		await expect(page.getByRole('radio', { name: /Left bar/ })).toBeChecked();
	});
});

test.describe('details', () => {
	test('the drawer says what the app is, with its status and links; Escape closes it and gives the focus back', async ({ page }) => {
		await openShell(page, 'view=settings&own=4');
		await control(page, 'details:teams').click();
		const dialog = page.getByRole('dialog', { name: 'Ever Teams' });
		await expect(dialog).toBeVisible();
		await expect(dialog.locator('.ever-set-about')).toContainText('Ever Teams is where a team plans projects');
		await expect(dialog.locator('.ever-set-status')).toContainText('Available');
		await expect(dialog.getByRole('link', { name: 'Open app' })).toHaveAttribute('href', 'https://app.ever.team');
		await expect(dialog.getByRole('link', { name: 'Website' })).toHaveAttribute('href', 'https://ever.team');
		// It is modal: the focus is inside and Tab stays inside.
		expect(await page.evaluate(() => document.activeElement?.closest('.ever-set-drawer') !== null)).toBe(true);
		for (let step = 0; step < 5; step += 1) {
			await page.keyboard.press('Tab');
			expect(await page.evaluate(() => document.activeElement?.closest('.ever-set-drawer, body') !== null)).toBe(true);
			expect(await page.evaluate(() => document.activeElement?.closest('.ever-set-body, .ever-rail'))).toBeNull();
		}
		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
		await expect(control(page, 'details:teams')).toBeFocused();

		await control(page, 'details:gauzy').click();
		await expect(drawer(page).locator('.ever-set-status')).toContainText('You are here');
		await expect(drawer(page).getByRole('link', { name: 'Open app' })).toHaveCount(0);
		await drawer(page).getByRole('button', { name: 'Close' }).click();
		await expect(drawer(page)).toBeHidden();

		// "Soon" is a state, not a dead end: the product has an address, so the drawer links to it.
		await control(page, 'details:pay').click();
		await expect(drawer(page).locator('.ever-set-status')).toContainText('Soon');
		await expect(drawer(page).getByRole('link', { name: 'Open app' })).toHaveAttribute('href', 'https://pay-app.ever.co');
		// A press on the dimmed page closes it too.
		await page.mouse.click(300, 300);
		await expect(drawer(page)).toBeHidden();

		await control(page, 'details:own-fleet').click();
		await expect(page.getByRole('dialog', { name: 'Fleet Board' })).toBeVisible();
		await expect(drawer(page).locator('.ever-set-status')).toContainText('Deploying');
		await expect(drawer(page).getByRole('link', { name: 'Open app' })).toHaveAttribute('href', 'https://fleet.example.test/');
	});

	test('"Open app" is a navigation the host hears of', async ({ page }) => {
		await openShell(page, 'view=settings&hold=1');
		await control(page, 'details:teams').click();
		await drawer(page).getByRole('link', { name: 'Open app' }).click();
		expect(await navigations(page)).toEqual([{ kind: 'app', id: 'teams', href: 'https://app.ever.team' }]);
	});
});

test.describe('Add an app', () => {
	test('connected to Ever Platform: a link to its add page, the text, and the docs link', async ({ page }) => {
		await openShell(page, 'view=settings&hold=1');
		const block = page.locator('#add-an-app');
		await expect(block.getByRole('heading', { name: 'Add an app' })).toBeVisible();
		await expect(block).toContainText('You create it in Ever Platform');
		await expect(block.getByRole('link', { name: 'Add an app' })).toHaveAttribute('href', /^https:\/\/app\.ever\.co\/.*add=app/);
		await expect(block.getByRole('link', { name: 'How apps are created' })).toHaveAttribute('href', '/docs/apps');
		await block.getByRole('link', { name: 'Add an app' }).click();
		expect((await navigations(page)).map((item) => item.kind)).toEqual(['add']);
	});

	test('on its own: no Ever host is named, the press goes to the host, and the rail’s add tile lands on this block', async ({ page }) => {
		await openShell(page, 'view=settings&standalone=1&hold=1');
		const block = page.locator('#add-an-app');
		await expect(block).not.toContainText('Ever Platform');
		await expect(block.getByRole('link', { name: 'Add an app' })).toHaveCount(0);
		await block.getByRole('button', { name: 'Add an app' }).click();
		expect(await navigations(page)).toEqual([{ kind: 'add', href: '' }]);
		expect(
			await page
				.locator('.ever-set')
				.evaluate((element) => /ever\.co|ever\.team/.test(element.querySelector('[data-part="add"]')?.outerHTML ?? ''))
		).toBe(false);

		await openShell(page, 'view=settings&standalone=1');
		await page.locator('.ever-rail-add').click();
		await expect(page).toHaveURL(/#add-an-app$/);
		await expect(page.locator('#add-an-app')).toBeInViewport();
	});
});

test.describe('Reset to default', () => {
	test('nothing to reset: the button waits; after a change it asks first, and Cancel changes nothing', async ({ page }) => {
		await openShell(page, 'view=settings');
		await expect(control(page, 'reset')).toHaveAttribute('aria-disabled', 'true');
		await control(page, 'reset').click({ force: true });
		await expect(control(page, 'reset-yes')).toHaveCount(0);

		await control(page, 'show:rec').click();
		await control(page, 'pin:works').click();
		await control(page, 'down:platform').click();
		await page.getByRole('radio', { name: /Top bar/ }).check();
		const before = await settled(page);
		await expect(control(page, 'reset')).not.toHaveAttribute('aria-disabled', 'true');
		await control(page, 'reset').click();
		await expect(page.locator('.ever-set-confirm')).toHaveText('Reset your switcher?');
		await expect(control(page, 'reset-no')).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(control(page, 'reset')).toBeFocused();
		expect(await settled(page)).toEqual(before);

		await control(page, 'reset').click();
		await control(page, 'reset-yes').click();
		await expect(live(page)).toHaveText('Your switcher is back to default.');
		await expect(control(page, 'reset')).toBeFocused();
		const after = await settled(page);
		expect({ hidden: after.hidden, pinned: after.pinned, order: after.order, placement: after.placement }).toEqual({
			hidden: [],
			pinned: [],
			order: [],
			placement: undefined
		});
		expect(after.version).toBe((before.version as number) + 1);
		await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'true');
		expect((await ids(rows(page, 'ever'))).slice(0, 2)).toEqual(['platform', 'si']);
		await expect(page.locator('.ever-rail')).toHaveCount(1);
		expect(await ids(railZone(page, 'top'))).toEqual(['gauzy']);
	});
});

test.describe('whose settings', () => {
	test('two people, one browser: each has their own set, and a signed-out visitor has neither', async ({ page }) => {
		await openShell(page, 'view=settings&user=ada');
		await control(page, 'show:rec').click();
		await control(page, 'pin:works').click();
		await settled(page);

		await openShell(page, 'view=settings&user=bob');
		await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'true');
		await expect(control(page, 'pin:works')).toHaveAttribute('aria-pressed', 'false');
		expect(await ids(railZone(page, 'top'))).toEqual(['gauzy']);
		await control(page, 'show:teams').click();
		await settled(page);

		await page.goto('/index.html?page=shell&current=gauzy&view=settings&user=');
		await expect(page.locator('.pg-shell[data-prefs-status="ready"]')).toBeVisible();
		await expect(page.locator('.pg-shell')).toHaveAttribute('data-prefs-mode', 'browser');
		await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'true');
		await expect(control(page, 'show:teams')).toHaveAttribute('aria-checked', 'true');
		await expect(page.locator('.ever-set-pin[aria-pressed="true"]')).toHaveCount(0);

		await openShell(page, 'view=settings&user=ada');
		await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'false');
		await expect(control(page, 'show:teams')).toHaveAttribute('aria-checked', 'true');
		await expect(control(page, 'pin:works')).toHaveAttribute('aria-pressed', 'true');

		const keys = await page.evaluate(() =>
			Object.keys(localStorage)
				.filter((key) => key.startsWith('ever-launcher'))
				.sort()
		);
		expect(keys).toEqual(['ever-launcher:ada', 'ever-launcher:bob']);
		const writers = (await backendLog(page)).filter((entry) => entry[1] === 'write').map((entry) => entry[2]);
		expect(writers.every((user) => user === 'ada')).toBe(true);
	});

	test('what a visitor set before signing in becomes theirs once, when they have no set yet', async ({ page }) => {
		await page.goto('/index.html?page=shell&current=gauzy&view=settings&user=');
		await expect(page.locator('.pg-shell[data-prefs-status="ready"]')).toBeVisible();
		await control(page, 'show:rec').click();
		await settled(page);
		expect(await page.evaluate(() => localStorage.getItem('ever-launcher:anon') !== null)).toBe(true);

		await openShell(page, 'view=settings&user=cy');
		await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'false');
		expect(await page.evaluate(() => localStorage.getItem('ever-launcher:anon'))).toBeNull();

		// The next person to sign in on this browser starts from the default.
		await openShell(page, 'view=settings&user=dee');
		await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'true');
	});

	test('the saved set cannot be read: a note says so, changes stay in this browser, nothing is written to the backend', async ({
		page
	}) => {
		await page.addInitScript(() => sessionStorage.setItem('pg-backend-down', '1'));
		await openShell(page, 'view=settings');
		await expect(page.locator('.pg-shell')).toHaveAttribute('data-prefs-status', 'offline');
		await expect(page.locator('.ever-set-note')).toHaveText(
			'Your saved settings could not be loaded. What you change now is kept in this browser only, until they load again.'
		);
		await control(page, 'show:rec').click();
		await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'false');
		await expect(railTile(page, 'rec')).toHaveCount(0);
		await settled(page);
		expect((await backendLog(page)).filter((entry) => entry[1] === 'write')).toEqual([]);
		expect(await page.evaluate(() => JSON.parse(localStorage.getItem('ever-launcher:ada') ?? '{}').hidden)).toEqual(['rec']);
		expect(await page.evaluate(() => sessionStorage.getItem('pg-backend:account:ada'))).toBeNull();
	});

	test('a standalone install keeps the set in its own backend, per person', async ({ page }) => {
		await openShell(page, 'view=settings&standalone=1&store=standalone');
		await expect(page.locator('.pg-shell')).toHaveAttribute('data-prefs-mode', 'standalone');
		await control(page, 'show:rec').click();
		await settled(page);
		expect((await backendLog(page)).filter((entry) => entry[1] === 'write')).toEqual([['standalone', 'write', 'ada', 0]]);
		expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('pg-backend:standalone:ada') ?? '{}').hidden)).toEqual(['rec']);
	});
});

test.describe('settings renderers', () => {
	test('server render then hydration: the blocks are in the markup, no error, and they work', async ({ page }) => {
		const problems: string[] = [];
		page.on('console', (message) => {
			if (message.type() === 'error' || message.type() === 'warning') {
				problems.push(message.text());
			}
		});
		page.on('pageerror', (error) => problems.push(error.message));
		const served = await (await page.request.get('/ssr-shell.html')).text();
		expect((served.match(/class="ever-set-row"/g) ?? []).length).toBe(EVER_COUNT + 2);
		expect(served).toContain('id="add-an-app"');
		await page.goto('/ssr-shell.html');
		await expect(page.locator('.pg-shell[data-prefs-status="ready"]')).toBeVisible();
		await control(page, 'show:rec').click();
		await expect(control(page, 'show:rec')).toHaveAttribute('aria-checked', 'false');
		await expect(railTile(page, 'rec')).toHaveCount(0);
		expect(problems.filter((text) => !/favicon|404/.test(text))).toEqual([]);
	});

	test('React 18', async ({ page }) => {
		await page.goto('/react18.html?page=shell&current=gauzy&view=settings');
		await expect(page.locator('.pg-shell[data-prefs-status="ready"]')).toBeVisible();
		await control(page, 'down:platform').click();
		expect((await ids(rows(page, 'ever'))).slice(0, 2)).toEqual(['si', 'platform']);
		await expect(control(page, 'down:platform')).toBeFocused();
	});
});
