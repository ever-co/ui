import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
	connectLater,
	connectOfferKey,
	createAccountPrefsStore,
	createStandalonePrefsStore,
	mergeOnConnect
} from '../../dist/esm/app-switcher/index.js';
import { fakeServer, fakeStorage, set } from './prefs-helpers.mjs';

test("merge on connect: an account without a set takes the app's set whole", () => {
	const own = set({ version: 9, hidden: ['rec'], pinned: ['gauzy'], order: ['gauzy', 'works'], placement: 'rail' });
	for (const account of [null, set()]) {
		const merge = mergeOnConnect(own, account);
		assert.deepEqual(merge.prefs, set({ version: 0, hidden: ['rec'], pinned: ['gauzy'], order: ['gauzy', 'works'], placement: 'rail' }));
		assert.deepEqual(merge.taken, ['hidden', 'pinned', 'order', 'placement']);
	}
});

test('merge on connect: the account wins field by field where it already says something', () => {
	const own = set({ version: 9, hidden: ['rec'], pinned: ['gauzy'], order: ['gauzy', 'works'], placement: 'rail' });
	const account = set({ version: 4, hidden: ['teams'], placement: 'header' });
	const merge = mergeOnConnect(own, account);
	assert.deepEqual(merge.prefs, set({ version: 4, hidden: ['teams'], pinned: ['gauzy'], order: ['gauzy', 'works'], placement: 'header' }));
	assert.deepEqual(merge.taken, ['pinned', 'order']);
	assert.deepEqual(account, set({ version: 4, hidden: ['teams'], placement: 'header' }), 'neither set is changed in place');

	assert.deepEqual(mergeOnConnect(null, account), { prefs: account, taken: [] });
	assert.deepEqual(mergeOnConnect(set({ version: 3 }), account).taken, []);
	const full = set({ version: 2, hidden: ['a'], pinned: ['b'], order: ['c'], placement: 'sidebar' });
	assert.deepEqual(mergeOnConnect(own, full), { prefs: full, taken: [] });
});

function world({ own = null, account = null, memory = {} } = {}) {
	const ownServer = fakeServer(own ? { ada: own } : {});
	const accountServer = fakeServer(account ? { ada: account } : {});
	const storage = fakeStorage(memory);
	const asked = [];
	const run = (answer = true) =>
		connectLater({
			userId: 'ada',
			account: createAccountPrefsStore(accountServer.transport),
			standalone: createStandalonePrefsStore(ownServer.transport),
			memory: storage,
			confirm: (merge) => {
				asked.push(merge.taken);
				return answer;
			}
		});
	return { ownServer, accountServer, storage, asked, run };
}

test("connect later: asked once; yes stores the merge in the account and leaves the app's own set alone", async () => {
	const { ownServer, accountServer, storage, asked, run } = world({
		own: set({ version: 2, hidden: ['rec'], placement: 'rail' }),
		account: set({ version: 5, placement: 'header' })
	});
	const first = await run(true);
	assert.equal(first.outcome, 'merged');
	assert.deepEqual(first.prefs, set({ version: 6, hidden: ['rec'], placement: 'header' }));
	assert.deepEqual(accountServer.sets.get('ada'), first.prefs);
	assert.deepEqual(ownServer.sets.get('ada'), set({ version: 2, hidden: ['rec'], placement: 'rail' }));
	assert.deepEqual(asked, [['hidden']]);
	assert.equal(storage.getItem(connectOfferKey('ada')), 'merged');

	assert.deepEqual(await run(true), { outcome: 'asked-before' });
	assert.equal(asked.length, 1);
	assert.equal(accountServer.writes().length, 1);
});

test('connect later: no is remembered, and nothing is written', async () => {
	const { accountServer, storage, run } = world({ own: set({ version: 1, pinned: ['gauzy'] }) });
	assert.deepEqual(await run(false), { outcome: 'declined' });
	assert.deepEqual(accountServer.writes(), []);
	assert.equal(storage.getItem('ever-launcher-connect:ada'), 'declined');
	assert.deepEqual(await run(true), { outcome: 'asked-before' });
});

test('connect later: nothing to merge means no question', async () => {
	for (const sets of [
		{},
		{ own: set({ version: 3 }) },
		{ own: set({ hidden: ['rec'] }), account: set({ version: 1, hidden: ['teams'] }) }
	]) {
		const { asked, accountServer, run } = world(sets);
		assert.deepEqual(await run(true), { outcome: 'nothing-to-merge' });
		assert.deepEqual(asked, []);
		assert.deepEqual(accountServer.writes(), []);
	}
});

test('connect later: a store that cannot be read ends it without a write, and the one offer is kept', async () => {
	for (const failing of ['ownServer', 'accountServer']) {
		const scene = world({ own: set({ version: 1, hidden: ['rec'] }) });
		scene[failing].failReads = true;
		assert.deepEqual(await scene.run(true), { outcome: 'unreachable' });
		assert.deepEqual(scene.asked, []);
		assert.deepEqual(scene.accountServer.writes(), []);
		assert.equal(scene.storage.getItem('ever-launcher-connect:ada'), null);
		scene[failing].failReads = false;
		assert.equal((await scene.run(true)).outcome, 'merged');
	}
	const scene = world({ own: set({ version: 1, hidden: ['rec'] }) });
	scene.accountServer.failWrites = true;
	assert.deepEqual(await scene.run(true), { outcome: 'unreachable' });
	assert.equal(scene.storage.getItem('ever-launcher-connect:ada'), null);
});

test('connect later: the account changed while the person read the question: merged again on what it holds now', async () => {
	const scene = world({ own: set({ version: 1, hidden: ['rec'], pinned: ['gauzy'] }) });
	scene.accountServer.beforeWrite = () => scene.accountServer.sets.set('ada', set({ version: 1, pinned: ['works'] }));
	const result = await scene.run(true);
	assert.equal(result.outcome, 'merged');
	assert.deepEqual(
		result.prefs,
		set({ version: 2, hidden: ['rec'], pinned: ['works'] }),
		'the account keeps its pins, the app adds what it leaves open'
	);
});
