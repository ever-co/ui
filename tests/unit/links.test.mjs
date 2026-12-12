import assert from 'node:assert/strict';
import { test } from 'node:test';

import { normalizeLinks, parseAppLinks, resolveAddItem, resolveBrowseItem, resolveEntries } from '../../dist/esm/app-switcher/index.js';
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
	// "Soon" is a chip, not a dead row: the product has a host, so its row is a link.
	assert.equal(cells.one.href, 'https://one.ever.co');
	assert.equal(cells.one.chip, 'soon');
	assert.equal(cells.one.chipLabel, 'Soon');
	assert.equal(cells.one.ariaLabel, 'Ever One: The open platform under Ever apps, Soon');
	assert.equal(cells.si.href, 'https://ever.si');
	assert.equal(cells.si.chip, 'soon');
	assert.equal(cells.si.ariaLabel, 'Ever SI: Shared intelligence for companies, Soon');
	assert.equal(entries[0].id, 'platform');
	assert.equal(entries[1].id, 'si');
	assert.ok(!entries.some((entry) => entry.chip === 'beta'), 'no "Beta" chip is left');
	assert.equal(cells.jobs, undefined);
	// The second list, and each product's tile.
	assert.deepEqual(
		entries.filter((entry) => entry.more).map((entry) => entry.id),
		['now', 'tech', 'labs', 'open']
	);
	assert.deepEqual(cells.gauzy.tile, { bg: '#001F41', border: 'rgba(255,255,255,0.18)', figure: 'white' });
	assert.deepEqual(cells.platform.tile, { bg: '#000000', border: 'rgba(255,255,255,0.18)', figure: 'gradient' });
});

test('site, dev and stage: each website on its own host for the environment', () => {
	const dev = byId(resolveEntries({ apps: EVER_APPS, context: 'site', environment: 'dev', current: 'works' }));
	assert.equal(dev.platform.href, 'https://website-dev.ever.co');
	assert.equal(dev.gauzy.href, 'https://website-dev.gauzy.co');
	assert.equal(dev.one.href, 'https://one-dev.ever.co');
	assert.equal(dev.pinler.href, 'https://pinler.com', 'no dev site: production');
	assert.equal(dev.works.href, undefined);
	assert.equal(dev.si.href, 'https://ever.si', 'one domain in every environment');
	assert.equal(dev.pay.href, 'https://pay-dev.ever.co', '"Soon", and a link');
	const stage = byId(resolveEntries({ apps: EVER_APPS, context: 'site', environment: 'stage' }));
	assert.equal(stage.teams.href, 'https://website-stage.ever.team');
	assert.equal(stage.hust.href, 'https://stage.hust.so');
});

test('a host link wins; the chip follows the status, whoever gave the link', () => {
	const cells = byId(
		resolveEntries({ apps: EVER_APPS, context: 'site', links: 'works=http://localhost:3001,pay=https://pay.example.com' })
	);
	assert.equal(cells.works.href, 'http://localhost:3001/');
	assert.equal(cells.works.chip, undefined);
	assert.equal(cells.pay.href, 'https://pay.example.com/');
	assert.equal(cells.pay.chip, 'soon');
	// A host that runs the product passes its own entry, and says so.
	const own = EVER_APPS.map((app) => (app.id === 'pay' ? { ...app, status: 'live' } : app));
	assert.equal(byId(resolveEntries({ apps: own, context: 'site' })).pay.chip, undefined);
	// A host's own entry may still say "beta".
	const beta = EVER_APPS.map((app) => (app.id === 'pay' ? { ...app, status: 'beta' } : app));
	assert.equal(byId(resolveEntries({ apps: beta, context: 'site' })).pay.chipLabel, 'Beta');
});

test('exclude: a site that must not name a product does not list it', () => {
	const entries = resolveEntries({ apps: EVER_APPS, context: 'site', current: 'tech', exclude: ['one', 'ops'] });
	assert.equal(entries.length, EVER_APPS.length - 2);
	assert.ok(!entries.some((entry) => entry.id === 'one' || entry.id === 'ops'));
});

test('in an app: the app for the environment, else the website; "Soon" is a link too', () => {
	const cells = byId(resolveEntries({ apps: EVER_APPS, context: 'app', current: 'teams' }));
	assert.equal(cells.platform.href, 'https://app.ever.co');
	assert.equal(cells.gauzy.href, 'https://app.gauzy.co');
	assert.equal(cells.fire.href, 'https://fire.ever.co', 'no app by nature');
	assert.equal(cells.open.href, 'https://open.ever.co');
	assert.equal(cells.demand.href, 'https://everdemand.co', 'no app host yet');
	assert.equal(cells.traduora.href, 'https://traduora.co', 'no production app host yet');
	assert.equal(cells.ops.chip, 'soon');
	assert.equal(cells.ops.href, 'https://ops-app.ever.co');
	assert.equal(cells.si.href, 'https://ever.si');
	assert.equal(cells.teams.isCurrent, true);
	const dev = byId(resolveEntries({ apps: EVER_APPS, context: 'app', environment: 'dev' }));
	assert.equal(dev.teams.href, 'https://demo.ever.team');
	assert.equal(dev.traduora.href, 'https://app-dev.traduora.co');
});

test('a self-hosted app passes its own entries: only configured links exist, and unlinked ones can be left out', () => {
	const own = EVER_APPS.filter((app) => ['platform', 'works', 'teams', 'gauzy'].includes(app.id)).map(
		({ site: _site, siteEnv: _siteEnv, app: _app, ...rest }) => rest
	);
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
	assert.match(cells.pay.ariaLabel, /, Bientôt$/);
	assert.equal(cells.pay.chipLabel, 'Bientôt');
});

test('"Browse All Apps" on a site: the ever.co site of the environment + /apps; a host may name its own address or leave it out', () => {
	assert.deepEqual(resolveBrowseItem({ apps: EVER_APPS, context: 'site' }), { label: 'Browse All Apps', href: 'https://ever.co/apps' });
	assert.equal(resolveBrowseItem({ apps: EVER_APPS, context: 'site', environment: 'stage' }).href, 'https://website-stage.ever.co/apps');
	assert.equal(resolveBrowseItem({ apps: EVER_APPS, context: 'site', environment: 'dev' }).href, 'https://website-dev.ever.co/apps');
	assert.equal(resolveBrowseItem({ apps: EVER_APPS }).href, 'https://ever.co/apps', 'a site is the default context');
	// ever.co itself links inside its own pages.
	assert.equal(resolveBrowseItem({ apps: EVER_APPS, context: 'site', browseHref: '/apps' }).href, '/apps');
	assert.equal(resolveBrowseItem({ apps: EVER_APPS, context: 'site', strings: { browseAll: 'Toutes les apps' } }).label, 'Toutes les apps');
	assert.equal(resolveBrowseItem({ apps: EVER_APPS, context: 'site', browseHref: false }), null);
	assert.equal(
		resolveBrowseItem({ apps: EVER_APPS, context: 'site', browseHref: 'javascript:alert(1)' }).href,
		'https://ever.co/apps',
		'an unsafe address is not used'
	);
	assert.equal(resolveBrowseItem({ apps: [], context: 'site' }), null, 'no Ever Platform entry and no address: nothing to link to');
	// An app has its Apps settings there instead.
	assert.equal(resolveBrowseItem({ apps: EVER_APPS, context: 'app' }), null);
	assert.equal(resolveBrowseItem({ apps: EVER_APPS, context: 'app', browseHref: '/apps' }), null);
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
