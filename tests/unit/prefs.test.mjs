import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
	ANONYMOUS_USER,
	createBrowserPrefsStore,
	EMPTY_PREFS,
	PrefsConflictError,
	prefsKey,
	sanitizePrefs
} from '../../dist/esm/app-switcher/index.js';

function memory() {
	const data = new Map();
	return {
		data,
		getItem: (key) => (data.has(key) ? data.get(key) : null),
		setItem: (key, value) => {
			data.set(key, value);
		}
	};
}

test('one key per person', () => {
	assert.equal(prefsKey('u-1'), 'ever-launcher:u-1');
	assert.equal(prefsKey(''), 'ever-launcher:anon');
	assert.equal(ANONYMOUS_USER, 'anon');
});

test("two people on one browser never read each other's set", async () => {
	const storage = memory();
	const store = createBrowserPrefsStore(storage);
	assert.equal(store.mode, 'browser');
	assert.equal(await store.read('ada'), null);
	const saved = await store.write('ada', { ...EMPTY_PREFS, hidden: ['rec'], pinned: ['gauzy'] }, 0);
	assert.equal(saved.version, 1);
	assert.equal(await store.read('grace'), null);
	assert.equal(await store.read(ANONYMOUS_USER), null);
	assert.deepEqual(await store.read('ada'), { version: 1, hidden: ['rec'], pinned: ['gauzy'], order: [] });
	assert.deepEqual([...storage.data.keys()], ['ever-launcher:ada']);
});

test('a stale write is refused and changes nothing', async () => {
	const storage = memory();
	const store = createBrowserPrefsStore(storage);
	await store.write('ada', { ...EMPTY_PREFS, hidden: ['rec'] }, 0);
	const second = await store.write('ada', { ...EMPTY_PREFS, hidden: ['rec', 'tech'] }, 1);
	assert.equal(second.version, 2);
	await assert.rejects(
		() => store.write('ada', { ...EMPTY_PREFS, hidden: [] }, 1),
		(error) => error instanceof PrefsConflictError && error.stored.version === 2
	);
	assert.deepEqual((await store.read('ada')).hidden, ['rec', 'tech']);
	await assert.rejects(() => store.write('grace', EMPTY_PREFS, 3), PrefsConflictError);
});

test('what is read is made safe', async () => {
	assert.equal(sanitizePrefs(null), null);
	assert.equal(sanitizePrefs('x'), null);
	assert.deepEqual(sanitizePrefs({ version: -3, hidden: 'rec', pinned: ['a', 'a', 7, ''], order: null, placement: 'floating' }), {
		version: 0,
		hidden: [],
		pinned: ['a'],
		order: []
	});
	assert.equal(sanitizePrefs({ placement: 'rail' }).placement, 'rail');
	assert.equal(sanitizePrefs({ placement: 'header' }).placement, 'header');
	assert.equal(sanitizePrefs({ placement: 'topbar' }).placement, undefined);
	const storage = memory();
	storage.setItem('ever-launcher:ada', '{not json');
	assert.equal(await createBrowserPrefsStore(storage).read('ada'), null);
});
