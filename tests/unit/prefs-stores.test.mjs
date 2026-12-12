import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
	createAccountPrefsStore,
	createBrowserPrefsStore,
	createMirroredPrefsStore,
	createStandalonePrefsStore,
	hasPrefs,
	PrefsConflictError,
	tolerantStorage
} from '../../dist/esm/app-switcher/index.js';
import { brokenStorage, fakeServer, fakeStorage, set } from './prefs-helpers.mjs';

test('the account and the standalone store only ever call the functions the host passed in', async () => {
	const server = fakeServer({ ada: set({ version: 3, hidden: ['rec'] }) });
	const account = createAccountPrefsStore(server.transport);
	const standalone = createStandalonePrefsStore(server.transport);
	assert.equal(account.mode, 'account');
	assert.equal(standalone.mode, 'standalone');
	assert.deepEqual(await account.read('ada'), set({ version: 3, hidden: ['rec'] }));
	assert.equal(await account.read('nobody'), null);
	const stored = await account.write('ada', set({ version: 3, hidden: ['rec'], pinned: ['gauzy'] }), 3);
	assert.deepEqual(stored, set({ version: 4, hidden: ['rec'], pinned: ['gauzy'] }));
	assert.deepEqual(server.log, [
		['read', 'ada'],
		['read', 'nobody'],
		['write', 'ada', 3]
	]);
});

test('what a backend answers is made safe before it is used', async () => {
	const store = createAccountPrefsStore({
		read: async () => ({ version: '7', hidden: ['rec', 5, 'rec', ''], pinned: 'gauzy', placement: 'sideways', extra: true }),
		write: async () => undefined
	});
	assert.deepEqual(await store.read('ada'), set({ hidden: ['rec'] }));
	// A host whose write answers nothing: the set that was sent, one version on.
	assert.deepEqual(
		await store.write('ada', set({ pinned: ['works'], placement: 'rail' }), 2),
		set({ version: 3, pinned: ['works'], placement: 'rail' })
	);
});

test('a version conflict from a host (409, a code, or the error class) becomes a PrefsConflictError with the stored set', async () => {
	const server = fakeServer({ ada: set({ version: 5, pinned: ['teams'] }) });
	const store = createStandalonePrefsStore(server.transport);
	await assert.rejects(store.write('ada', set({ hidden: ['rec'] }), 4), (error) => {
		assert.ok(error instanceof PrefsConflictError);
		assert.deepEqual(error.stored, set({ version: 5, pinned: ['teams'] }));
		return true;
	});
	// 412 and `stale_version` are what an API answers to a failed `If-Match`.
	for (const thrown of [
		{ code: 'conflict' },
		{ code: 'version_conflict' },
		{ code: 'stale_version' },
		{ statusCode: 409 },
		{ status: 412 },
		{ statusCode: 412 },
		{ status: 412, code: 'stale_version' },
		new PrefsConflictError(null)
	]) {
		const failing = createAccountPrefsStore({
			read: async () => null,
			write: async () => {
				throw thrown;
			}
		});
		await assert.rejects(failing.write('ada', set(), 0), PrefsConflictError);
	}
	// Any other failure is passed on as it is.
	const offline = createAccountPrefsStore({
		read: async () => null,
		write: async () => {
			throw new Error('network');
		}
	});
	await assert.rejects(offline.write('ada', set(), 0), /network/);
});

test('a signed-out visitor has no set in an account or in an app backend: the stores refuse the call', async () => {
	const server = fakeServer();
	const store = createAccountPrefsStore(server.transport);
	await assert.rejects(store.read('anon'), /signed-in/);
	await assert.rejects(store.read(''), /signed-in/);
	await assert.rejects(store.write('anon', set({ hidden: ['rec'] }), 0), /signed-in/);
	assert.deepEqual(server.log, []);
});

test('the browser store: peek, put and remove work on one key per person', async () => {
	const storage = fakeStorage();
	const store = createBrowserPrefsStore(storage);
	assert.equal(store.peek('ada'), null);
	store.put('ada', set({ version: 9, hidden: ['rec'] }));
	assert.deepEqual(store.peek('ada'), set({ version: 9, hidden: ['rec'] }));
	assert.deepEqual([...storage.map.keys()], ['ever-launcher:ada']);
	assert.equal(store.peek('grace'), null);
	store.remove('ada');
	assert.equal(store.peek('ada'), null);
});

test('a browser that refuses storage keeps the set in memory for the page, and nothing throws', async () => {
	const store = createBrowserPrefsStore(brokenStorage());
	assert.equal(store.peek('ada'), null);
	const stored = await store.write('ada', set({ hidden: ['rec'] }), 0);
	assert.deepEqual(stored, set({ version: 1, hidden: ['rec'] }));
	assert.deepEqual(store.peek('ada'), stored);
	store.remove('ada');
	assert.equal(store.peek('ada'), null);
	const box = tolerantStorage(brokenStorage());
	box.setItem('k', 'v');
	assert.equal(box.getItem('k'), 'v');
});

test('hasPrefs: a set says something when anything is hidden, pinned, moved or placed', () => {
	assert.equal(hasPrefs(null), false);
	assert.equal(hasPrefs(set({ version: 4 })), false);
	assert.equal(hasPrefs(set({ hidden: ['rec'] })), true);
	assert.equal(hasPrefs(set({ placement: 'rail' })), true);
});

test('a mirrored store writes the account first and copies to the app store; a failed copy never fails the write', async () => {
	const account = fakeServer({ ada: set({ version: 2 }) });
	const own = fakeServer({ ada: set({ version: 7, hidden: ['old'] }) });
	const store = createMirroredPrefsStore(createAccountPrefsStore(account.transport), createStandalonePrefsStore(own.transport));
	assert.equal(store.mode, 'account');
	const stored = await store.write('ada', set({ pinned: ['gauzy'] }), 2);
	assert.deepEqual(stored, set({ version: 3, pinned: ['gauzy'] }));
	assert.deepEqual(account.sets.get('ada'), set({ version: 3, pinned: ['gauzy'] }));
	// The copy has the same content under the app store's own version.
	assert.deepEqual(own.sets.get('ada'), set({ version: 8, pinned: ['gauzy'] }));
	assert.deepEqual(await store.read('ada'), set({ version: 3, pinned: ['gauzy'] }));

	own.failWrites = true;
	assert.deepEqual(await store.write('ada', set({ pinned: [] }), 3), set({ version: 4 }));
	own.failWrites = false;
	await store.write('ada', set({ hidden: ['rec'] }), 4);
	assert.deepEqual(own.sets.get('ada'), set({ version: 9, hidden: ['rec'] }));

	// A refused account write copies nothing.
	const before = own.writes().length;
	await assert.rejects(store.write('ada', set(), 1), PrefsConflictError);
	assert.equal(own.writes().length, before);
});
