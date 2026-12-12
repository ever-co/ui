import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { EVER_APP_ABOUT } from '../../dist/esm/catalog/about.js';
import { EVER_APPS, englishLines, everAppLinks, getEverApp, LINE_MAX_LENGTH, lineKey } from '../../dist/esm/catalog/index.js';

const root = new URL('../../', import.meta.url);

test('the first eight keep the order the apps have today, and the new apps follow', () => {
	assert.deepEqual(
		EVER_APPS.map((app) => app.id),
		[
			'platform',
			'works',
			'teams',
			'gauzy',
			'demand',
			'rec',
			'traduora',
			'tech',
			'one',
			'now',
			'ops',
			'pay',
			'fire',
			'pinler',
			'async',
			'hust',
			'open',
			'labs',
			'jobs',
			'si'
		]
	);
});

test('Ever Zero is never listed, and neither are Sift (Pinler under its old name) and Lens (no Ever host)', () => {
	for (const app of EVER_APPS) {
		assert.ok(!['zero', 'sift', 'lens'].includes(app.id), app.id);
		assert.doesNotMatch(app.name, /zero/i);
	}
});

test('every entry has a short name without "Ever", a full name with it, and a line of at most 42 characters', () => {
	const ids = new Set();
	for (const app of EVER_APPS) {
		assert.match(app.id, /^[a-z][a-z0-9-]*$/);
		assert.ok(!ids.has(app.id), `duplicate id ${app.id}`);
		ids.add(app.id);
		assert.doesNotMatch(app.shortName, /^Ever\b/);
		assert.equal(app.name, `Ever ${app.shortName}`);
		assert.ok(app.line.length > 0 && app.line.length <= LINE_MAX_LENGTH, `${app.id}: "${app.line}" is ${app.line.length} long`);
		assert.doesNotMatch(app.line, /[.!]$/, `${app.id}: the line ends with a full stop`);
		assert.ok(['live', 'beta', 'soon'].includes(app.status));
		assert.equal(app.group, 'ever');
		assert.match(app.figure.from, /^#[0-9A-F]{6}$/);
		assert.match(app.figure.to, /^#[0-9A-F]{6}$/);
		assert.ok(EVER_APP_ABOUT[app.id].length > 20, `${app.id} has no about text`);
	}
});

test('links are https, and a "Soon" product has none on Ever hosting', () => {
	for (const app of EVER_APPS) {
		for (const url of [app.site, app.siteEnv?.stage, app.siteEnv?.dev, app.app?.prod, app.app?.stage, app.app?.dev]) {
			if (url !== undefined) {
				assert.match(url, /^https:\/\/[a-z0-9.-]+$/, `${app.id}: ${url}`);
			}
		}
	}
	const prod = everAppLinks('prod');
	assert.equal(prod.platform, 'https://app.ever.co');
	assert.equal(prod.fire, 'https://fire.ever.co', 'no app by nature: its site');
	assert.equal(prod.demand, 'https://everdemand.co', 'no app host yet: its site');
	assert.equal(prod.traduora, 'https://traduora.co', 'no production app host yet: its site');
	assert.equal(everAppLinks('dev').traduora, 'https://app-dev.traduora.co');
	assert.equal(prod.jobs, undefined);
	assert.equal(prod.si, undefined);
});

test('Platform keeps the ever.co figure and nobody else has it', () => {
	assert.deepEqual(getEverApp('platform').figure, { slot: 'platform', from: '#FF1CF7', to: '#00F0FF' });
	const slots = EVER_APPS.map((app) => app.figure.slot);
	assert.equal(new Set(slots).size, slots.length, 'two entries share a slot');
});

test('lines have message keys for hosts that translate', () => {
	assert.equal(lineKey('gauzy'), 'apps.gauzy.line');
	assert.equal(englishLines()['apps.gauzy.line'], 'ERP, CRM and HR in one app');
});

test('the generated modules are in step with catalog/apps.json and tokens/palette.json', () => {
	execFileSync(process.execPath, ['tools/gen-data.mjs', '--check'], { cwd: root, stdio: 'pipe' });
});

test('every path in the exports map exists in dist', () => {
	const manifest = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
	const targets = [];
	const collect = (value) => {
		if (typeof value === 'string') {
			targets.push(value);
		} else {
			Object.values(value).forEach(collect);
		}
	};
	collect(manifest.exports);
	for (const target of targets.filter((path) => !path.includes('*') && !path.includes('/icons/'))) {
		assert.ok(existsSync(new URL(target, root)), `${target} is missing`);
	}
	assert.ok(existsSync(new URL('dist/mark/svg/platform.svg', root)));
});
