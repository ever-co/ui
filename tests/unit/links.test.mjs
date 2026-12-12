import assert from 'node:assert/strict';
import { test } from 'node:test';

import { normalizeLinks, parseAppLinks, resolveAddItem, resolveEntries } from '../../dist/esm/app-switcher/index.js';
import { EVER_APPS } from '../../dist/esm/catalog/index.js';

const byId = (entries) => Object.fromEntries(entries.map((entry) => [entry.id, entry]));

test('parseAppLinks reads id=url pairs and drops what is not one', () => {
	assert.deepEqual(parseAppLinks('gauzy=https://gauzy.example.com,works=https://works.example.com'), {
		gauzy: 'https://gauzy.example.com/',
		works: 'https://works.example.com/'
	});
	assert.deepEqual(parseAppLinks(' Teams = https://t.example.com/app ;\n rec=http://localhost:3000 '), {
		teams: 'https://t.example.com/app',
		rec: 'http://localhost:3000/'
	});
	assert.deepEqual(parseAppLinks('noequals,=https://x.example,bad id=https://x.example,js=javascript:alert(1),ftp=ftp://x,rel=/path'), {});
	assert.deepEqual(parseAppLinks('a=https://one.example,a=https://two.example'), { a: 'https://two.example/' });
	assert.deepEqual(parseAppLinks(undefined), {});
	assert.deepEqual(parseAppLinks(null), {});
	assert.deepEqual(parseAppLinks(''), {});
});

test('overrides may be a string or a map; unsafe links are dropped', () => {
	assert.deepEqual(normalizeLinks({ works: 'https://w.example', bad: 'javascript:alert(1)', none: undefined, empty: '' }), {
		works: 'https://w.example/'
	});
	assert.deepEqual(normalizeLinks('works=https://w.example'), { works: 'https://w.example/' });
	assert.deepEqual(normalizeLinks(undefined), {});
});

test('site, production: every listed product, websites as links, the current one checked and not a link', () => {
	const entries = resolveEntries({ apps: EVER_APPS, context: 'site', current: 'platform' });
	assert.equal(entries.length, EVER_APPS.length);
	const cells = byId(entries);
	assert.equal(cells.platform.isCurrent, true);
	assert.equal(cells.platform.href, undefined);
	assert.equal(cells.platform.chip, undefined);
	assert.equal(cells.platform.ariaLabel, 'Ever Platform: One account for every Ever app, current');
	assert.equal(cells.gauzy.href, 'https://gauzy.co');
	assert.equal(cells.gauzy.shortName, 'Gauzy');
	assert.equal(cells.gauzy.ariaLabel, 'Ever Gauzy: ERP, CRM and HR in one app');
	assert.equal(cells.one.href, 'https://one.ever.co');
	assert.equal(cells.one.chip, 'beta');
	assert.equal(cells.one.ariaLabel, 'Ever One: The open platform under Ever apps, Beta');
	assert.equal(cells.jobs.href, undefined);
	assert.equal(cells.jobs.chip, 'soon');
	assert.match(cells.jobs.ariaLabel, /^Ever Jobs: .+, Soon$/);
});

test('site, dev and stage: each website on its own host for the environment', () => {
	const dev = byId(resolveEntries({ apps: EVER_APPS, context: 'site', environment: 'dev', current: 'works' }));
	assert.equal(dev.platform.href, 'https://website-dev.ever.co');
	assert.equal(dev.gauzy.href, 'https://website-dev.gauzy.co');
	assert.equal(dev.one.href, 'https://one-dev.ever.co');
	assert.equal(dev.pinler.href, 'https://pinler.com', 'no dev site: production');
	assert.equal(dev.works.href, undefined);
	assert.equal(dev.jobs.href, undefined, '"Soon" stays without a link');
	const stage = byId(resolveEntries({ apps: EVER_APPS, context: 'site', environment: 'stage' }));
	assert.equal(stage.teams.href, 'https://website-stage.ever.team');
	assert.equal(stage.hust.href, 'https://stage.hust.so');
});

test('a host link wins, and gives a "Soon" product its link', () => {
	const cells = byId(
		resolveEntries({ apps: EVER_APPS, context: 'site', links: 'works=http://localhost:3001,jobs=https://jobs.example.com' })
	);
	assert.equal(cells.works.href, 'http://localhost:3001/');
	assert.equal(cells.jobs.href, 'https://jobs.example.com/');
	assert.equal(cells.jobs.chip, undefined);
});

test('exclude: a site that must not name a product does not list it', () => {
	const entries = resolveEntries({ apps: EVER_APPS, context: 'site', current: 'tech', exclude: ['one', 'ops'] });
	assert.equal(entries.length, EVER_APPS.length - 2);
	assert.ok(!entries.some((entry) => entry.id === 'one' || entry.id === 'ops'));
});

test('in an app: the app for the environment, else the website; "Soon" has no link', () => {
	const cells = byId(resolveEntries({ apps: EVER_APPS, context: 'app', current: 'teams' }));
	assert.equal(cells.platform.href, 'https://app.ever.co');
	assert.equal(cells.gauzy.href, 'https://app.gauzy.co');
	assert.equal(cells.fire.href, 'https://fire.ever.co', 'no app by nature');
	assert.equal(cells.open.href, 'https://open.ever.co');
	assert.equal(cells.demand.href, 'https://everdemand.co', 'no app host yet');
	assert.equal(cells.traduora.href, 'https://traduora.co', 'no production app host yet');
	assert.equal(cells.jobs.chip, 'soon');
	assert.equal(cells.teams.isCurrent, true);
	const dev = byId(resolveEntries({ apps: EVER_APPS, context: 'app', environment: 'dev' }));
	assert.equal(dev.teams.href, 'https://demo.ever.team');
	assert.equal(dev.traduora.href, 'https://app-dev.traduora.co');
});

test('a self-hosted app passes its own entries: only configured links exist, and unlinked ones can be left out', () => {
	const own = EVER_APPS.slice(0, 4).map(({ site: _site, siteEnv: _siteEnv, app: _app, ...rest }) => rest);
	const listed = resolveEntries({ apps: own, context: 'app', current: 'gauzy', links: 'teams=https://teams.example.org' });
	assert.deepEqual(
		listed.map((entry) => [entry.id, entry.href, entry.chip]),
		[
			['platform', undefined, 'soon'],
			['works', undefined, 'soon'],
			['teams', 'https://teams.example.org/', undefined],
			['gauzy', undefined, undefined]
		]
	);
	const hidden = resolveEntries({
		apps: own,
		context: 'app',
		current: 'gauzy',
		links: 'teams=https://teams.example.org',
		unlinked: 'hide'
	});
	assert.deepEqual(
		hidden.map((entry) => entry.id),
		['teams', 'gauzy']
	);
	for (const entry of hidden) {
		assert.doesNotMatch(entry.href ?? '', /ever\.co|ever\.team|gauzy\.co/);
	}
});

test('translated lines and strings reach the cells', () => {
	const cells = byId(
		resolveEntries({
			apps: EVER_APPS,
			current: 'gauzy',
			lines: { works: 'Agents IA pour votre entreprise' },
			strings: { current: 'actuel', soon: 'Bientôt' }
		})
	);
	assert.equal(cells.works.line, 'Agents IA pour votre entreprise');
	assert.equal(cells.works.ariaLabel, 'Ever Works: Agents IA pour votre entreprise');
	assert.match(cells.gauzy.ariaLabel, /, actuel$/);
	assert.match(cells.jobs.ariaLabel, /, Bientôt$/);
});

test('the add item on a site: "Create your App" → Ever Platform\'s add page for the environment', () => {
	assert.deepEqual(resolveAddItem({ apps: EVER_APPS, context: 'site' }), {
		label: 'Create your App',
		ariaLabel: 'Create your App',
		href: 'https://app.ever.co/apps?add=app',
		target: 'platform'
	});
	assert.equal(resolveAddItem({ apps: EVER_APPS, context: 'site', environment: 'dev' }).href, 'https://app-dev.ever.co/apps?add=app');
	assert.equal(resolveAddItem({ apps: EVER_APPS, context: 'site', environment: 'stage' }).href, 'https://app-stage.ever.co/apps?add=app');
	assert.equal(resolveAddItem({ context: 'site', platformUrl: 'http://localhost:4000' }).href, 'http://localhost:4000/apps?add=app');
});

test("the add item in an app: Ever Platform when connected, the app's own settings when not; never hidden", () => {
	const connected = resolveAddItem({ context: 'app', platformUrl: 'https://app.ever.co' });
	assert.equal(connected.label, 'Add');
	assert.equal(connected.ariaLabel, 'Add your own apps in Ever Platform');
	assert.equal(connected.href, 'https://app.ever.co/apps?add=app');
	assert.equal(
		resolveAddItem({ context: 'app', platformUrl: 'https://app.ever.co', organizationHandle: 'acme inc' }).href,
		'https://app.ever.co/o/acme%20inc/apps?add=app'
	);
	const alone = resolveAddItem({ context: 'app', settingsHref: '/account/settings/apps' });
	assert.deepEqual(alone, { label: 'Add', ariaLabel: 'Add an app', href: '/account/settings/apps#add-an-app', target: 'settings' });
	assert.equal(resolveAddItem({ context: 'app' }).href, '/settings/apps#add-an-app');
	assert.equal(resolveAddItem({ context: 'app', apps: EVER_APPS }).target, 'settings', 'the catalog never connects an app by itself');
});
