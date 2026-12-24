import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
	createAccountPrefsStore,
	createBrowserPrefsStore,
	createPrefsSession,
	createStandalonePrefsStore
} from '../../dist/esm/app-switcher/index.js';
import { fakeServer, fakeStorage, set } from './prefs-helpers.mjs';

const hide = (id) => (prefs) => ({ ...prefs, hidden: [...prefs.hidden, id] });
const pin = (id) => (prefs) => ({ ...prefs, pinned: [...prefs.pinned, id] });

function world(serverSets = {}, storageItems = {}) {
	const storage = fakeStorage(storageItems);
	const server = fakeServer(serverSets);
	const browser = createBrowserPrefsStore(storage);
	const account = createAccountPrefsStore(server.transport);
	const signIn = (userId) => createPrefsSession({ userId, store: account, browser });
	const signedOut = () => createPrefsSession({ browser });
	return { storage, server, browser, account, signIn, signedOut };
}

test("two people, one browser: the second person never sees the first one's set, not even for the first paint", async () => {
	const { storage, server, signIn } = world({ grace: set({ version: 2, pinned: ['works'] }) });

	const ada = signIn('ada');
	await ada.load();
	await ada.update(hide('rec'));
	await ada.update(pin('gauzy'));
	assert.deepEqual(ada.snapshot().prefs, set({ version: 2, hidden: ['rec'], pinned: ['gauzy'] }));
	assert.deepEqual(storage.json('ever-launcher:ada'), set({ version: 2, hidden: ['rec'], pinned: ['gauzy'] }));
	ada.dispose(); // Ada signs out. Nothing is cleared: nothing needs to be.

	const grace = signIn('grace');
	// First paint, before anything is read: the default, because Grace has no copy in this browser yet.
	assert.deepEqual(grace.snapshot().prefs, set());
	assert.equal(grace.snapshot().status, 'idle');
	await grace.load();
	assert.deepEqual(grace.snapshot().prefs, set({ version: 2, pinned: ['works'] }));
	await grace.update(hide('teams'));

	assert.deepEqual(storage.json('ever-launcher:grace'), set({ version: 3, pinned: ['works'], hidden: ['teams'] }));
	assert.deepEqual(storage.json('ever-launcher:ada'), set({ version: 2, hidden: ['rec'], pinned: ['gauzy'] }), "Ada's copy is untouched");
	assert.deepEqual(server.sets.get('ada'), set({ version: 2, hidden: ['rec'], pinned: ['gauzy'] }));
	assert.deepEqual(server.sets.get('grace'), set({ version: 3, pinned: ['works'], hidden: ['teams'] }));
	assert.ok(server.log.every(([, userId]) => userId === 'ada' || userId === 'grace'));
	assert.deepEqual(
		server.writes().map(([, userId]) => userId),
		['ada', 'ada', 'grace']
	);
	grace.dispose();

	// Ada comes back: her first paint is her own copy, before any request.
	const adaAgain = signIn('ada');
	assert.deepEqual(adaAgain.snapshot().prefs, set({ version: 2, hidden: ['rec'], pinned: ['gauzy'] }));
});

test("two people, one browser, backend down: each falls back to their own key, never to the other's", async () => {
	const { storage, server, signIn } = world({}, { 'ever-launcher:ada': JSON.stringify(set({ version: 4, hidden: ['rec'] })) });
	server.failReads = true;

	const grace = signIn('grace');
	await grace.load();
	assert.equal(grace.snapshot().status, 'offline');
	assert.equal(grace.snapshot().mode, 'browser');
	assert.deepEqual(grace.snapshot().prefs, set(), 'the default, not the set of the person who used this browser before');
	await grace.update(pin('teams'));
	assert.deepEqual(storage.json('ever-launcher:grace'), set({ version: 1, pinned: ['teams'] }));
	assert.deepEqual(storage.json('ever-launcher:ada'), set({ version: 4, hidden: ['rec'] }));
	assert.deepEqual(server.writes(), [], 'a failed read never leads to a write');
});

test('a signed-out visitor: the set lives under ever-launcher:anon, and no backend is asked', async () => {
	const { storage, server } = world();
	const session = createPrefsSession({
		userId: null,
		store: createAccountPrefsStore(server.transport),
		browser: createBrowserPrefsStore(storage)
	});
	await session.load();
	assert.equal(session.snapshot().mode, 'browser');
	await session.update(hide('rec'));
	assert.deepEqual(storage.json('ever-launcher:anon'), set({ version: 1, hidden: ['rec'] }));
	assert.deepEqual(server.log, []);
});

test('the signed-out set is copied into an account once, and only when the account has none', async () => {
	const anonymous = { 'ever-launcher:anon': JSON.stringify(set({ version: 3, hidden: ['rec'], placement: 'rail' })) };

	// Ada has no set: she takes this browser's signed-out set, and the key goes, so nobody takes it again.
	const first = world({}, anonymous);
	const ada = first.signIn('ada');
	await ada.load();
	assert.deepEqual(ada.snapshot().prefs, set({ version: 1, hidden: ['rec'], placement: 'rail' }));
	assert.deepEqual(first.server.sets.get('ada'), set({ version: 1, hidden: ['rec'], placement: 'rail' }));
	assert.equal(first.storage.json('ever-launcher:anon'), null);
	const grace = first.signIn('grace');
	await grace.load();
	assert.deepEqual(grace.snapshot().prefs, set(), 'the second person gets nothing of it');
	assert.equal(first.server.sets.get('grace'), undefined);

	// Grace already has a set: nothing is copied, her set stands, the signed-out set stays where it is.
	const second = world({ grace: set({ version: 2, pinned: ['works'] }) }, anonymous);
	const graceAgain = second.signIn('grace');
	await graceAgain.load();
	assert.deepEqual(graceAgain.snapshot().prefs, set({ version: 2, pinned: ['works'] }));
	assert.deepEqual(second.server.writes(), []);
	assert.notEqual(second.storage.json('ever-launcher:anon'), null);

	// A signed-out set that says nothing is not worth a write.
	const third = world({}, { 'ever-launcher:anon': JSON.stringify(set({ version: 2 })) });
	await third.signIn('ada').load();
	assert.deepEqual(third.server.writes(), []);

	// Another person's key is never a source: only the signed-out key is.
	const fourth = world({}, { 'ever-launcher:ada': JSON.stringify(set({ version: 5, hidden: ['rec'] })) });
	const graceThere = fourth.signIn('grace');
	await graceThere.load();
	assert.deepEqual(graceThere.snapshot().prefs, set());
	assert.deepEqual(fourth.server.writes(), []);
});

test('the account got a set while the signed-out one was being copied: the account stands, nothing is overwritten', async () => {
	const { server, storage, signIn } = world({}, { 'ever-launcher:anon': JSON.stringify(set({ version: 1, hidden: ['rec'] })) });
	server.beforeWrite = () => server.sets.set('ada', set({ version: 1, pinned: ['teams'] }));
	const ada = signIn('ada');
	await ada.load();
	assert.deepEqual(ada.snapshot().prefs, set({ version: 1, pinned: ['teams'] }));
	assert.deepEqual(server.sets.get('ada'), set({ version: 1, pinned: ['teams'] }));
	assert.notEqual(storage.json('ever-launcher:anon'), null);
});

test('a failed read never leads to a write: changes stay in this browser until a read succeeds', async () => {
	const { server, storage, signIn } = world({ ada: set({ version: 6, pinned: ['works'] }) });
	server.failReads = true;
	const errors = [];
	const ada = createPrefsSession({
		userId: 'ada',
		store: createAccountPrefsStore(server.transport),
		browser: createBrowserPrefsStore(storage),
		onError: (error) => errors.push(error)
	});
	await ada.load();
	assert.equal(ada.snapshot().status, 'offline');
	assert.equal(errors.length, 1);
	await ada.update(hide('rec'));
	assert.deepEqual(server.writes(), []);
	assert.deepEqual(storage.json('ever-launcher:ada'), set({ version: 1, hidden: ['rec'] }));
	assert.deepEqual(server.sets.get('ada'), set({ version: 6, pinned: ['works'] }), 'the account is as it was');

	// The backend is back: its set is the truth again, and writes go to it.
	server.failReads = false;
	await ada.load();
	assert.equal(ada.snapshot().status, 'ready');
	assert.equal(ada.snapshot().mode, 'account');
	assert.deepEqual(ada.snapshot().prefs, set({ version: 6, pinned: ['works'] }));
	await ada.update(hide('teams'));
	assert.deepEqual(server.sets.get('ada'), set({ version: 7, pinned: ['works'], hidden: ['teams'] }));
	assert.deepEqual(signIn('ada').snapshot().prefs, set({ version: 7, pinned: ['works'], hidden: ['teams'] }));
});

test('a version conflict: the newer set is read and the same change is made on top of it', async () => {
	const { server, signIn } = world({ ada: set({ version: 1, hidden: ['rec'] }) });
	const ada = signIn('ada');
	await ada.load();
	// Meanwhile Ada pins Works on her phone.
	server.beforeWrite = () => server.sets.set('ada', set({ version: 2, hidden: ['rec'], pinned: ['works'] }));
	const stored = await ada.update(hide('teams'));
	assert.deepEqual(stored, set({ version: 3, hidden: ['rec', 'teams'], pinned: ['works'] }), 'both changes are there');
	assert.deepEqual(server.sets.get('ada'), stored);
	assert.deepEqual(
		server.writes().map(([, , base]) => base),
		[1, 2]
	);
});

test('a store that keeps refusing: the change is undone on screen and the update rejects', async () => {
	const storage = fakeStorage();
	let reads = 0;
	const stubborn = {
		mode: 'account',
		read: async () => {
			reads += 1;
			return set({ version: reads });
		},
		write: async () => {
			throw Object.assign(new Error('409'), { status: 409 });
		}
	};
	const session = createPrefsSession({
		userId: 'ada',
		store: createAccountPrefsStore(stubborn),
		browser: createBrowserPrefsStore(storage)
	});
	await session.load();
	await assert.rejects(session.update(hide('rec')));
	assert.deepEqual(session.snapshot().prefs.hidden, []);
	assert.ok(reads <= 6, `gave up after a few tries (${reads} reads)`);
});

test('a change shows at once; a write that fails takes it back and tells the caller', async () => {
	const { server, signIn } = world({ ada: set({ version: 1 }) });
	const ada = signIn('ada');
	await ada.load();
	const seen = [];
	ada.subscribe(() => seen.push(ada.snapshot().prefs.hidden.join(',')));

	const saving = ada.update(hide('rec'));
	assert.deepEqual(ada.snapshot().prefs.hidden, ['rec'], 'on screen before the backend answered');
	await saving;
	assert.deepEqual(ada.snapshot().prefs, set({ version: 2, hidden: ['rec'] }));

	server.failWrites = true;
	const failing = ada.update(hide('teams'));
	assert.deepEqual(ada.snapshot().prefs.hidden, ['rec', 'teams']);
	await assert.rejects(failing, /network/);
	assert.deepEqual(ada.snapshot().prefs, set({ version: 2, hidden: ['rec'] }), 'taken back');
	assert.deepEqual(server.sets.get('ada'), set({ version: 2, hidden: ['rec'] }));
	assert.ok(seen.includes('rec,teams') && seen.at(-1) === 'rec');
});

test('quick changes are stored one after the other, each on the version the one before produced', async () => {
	const { server, signIn } = world();
	const ada = signIn('ada');
	const all = Promise.all([ada.update(hide('rec')), ada.update(pin('gauzy')), ada.update(hide('teams'))]);
	assert.deepEqual(ada.snapshot().prefs, set({ hidden: ['rec', 'teams'], pinned: ['gauzy'] }), 'all three on screen at once');
	await all;
	assert.deepEqual(server.sets.get('ada'), set({ version: 3, hidden: ['rec', 'teams'], pinned: ['gauzy'] }));
	assert.deepEqual(
		server.writes().map(([, , base]) => base),
		[0, 1, 2]
	);
	assert.equal(server.log.filter(([kind]) => kind === 'read').length, 1, 'an update before any load reads once');
});

test('reset: back to the default, stored as the next version', async () => {
	const { server, signIn } = world({ ada: set({ version: 4, hidden: ['rec'], pinned: ['gauzy'], order: ['works'], placement: 'rail' }) });
	const ada = signIn('ada');
	await ada.load();
	assert.deepEqual(await ada.reset(), set({ version: 5 }));
	assert.deepEqual(server.sets.get('ada'), set({ version: 5 }));
});

test('a standalone store serves the session the same way; the snapshot keeps its identity until something changes', async () => {
	const server = fakeServer({ ada: set({ version: 1, placement: 'header' }) });
	const session = createPrefsSession({ userId: 'ada', store: createStandalonePrefsStore(server.transport), browser: null });
	const before = session.snapshot();
	assert.equal(session.snapshot(), before);
	assert.equal(before.mode, 'standalone');
	await session.load();
	assert.notEqual(session.snapshot(), before);
	assert.equal(session.snapshot(), session.snapshot());
	assert.equal(session.snapshot().prefs.placement, 'header');
	let calls = 0;
	const stop = session.subscribe(() => {
		calls += 1;
	});
	await session.update(hide('rec'));
	assert.ok(calls >= 2);
	stop();
	const counted = calls;
	await session.update(hide('teams'));
	assert.equal(calls, counted);
});

test('no backend: every load reads the browser again, so a change made elsewhere shows', async () => {
	const { storage, browser, signedOut } = world({}, { 'ever-launcher:anon': JSON.stringify(set({ version: 1, hidden: ['rec'] })) });
	const elsewhere = (prefs) => storage.setItem('ever-launcher:anon', JSON.stringify(prefs));

	const visitor = signedOut();
	assert.deepEqual(await visitor.load(), set({ version: 1, hidden: ['rec'] }));
	elsewhere(set({ version: 2, pinned: ['works'] }));
	assert.deepEqual(await visitor.load(), set({ version: 2, pinned: ['works'] }));
	assert.deepEqual(visitor.snapshot().prefs, set({ version: 2, pinned: ['works'] }));
	assert.equal(visitor.snapshot().status, 'ready');

	// Two changes in one turn of the event loop, each followed by a load that nobody waits for: the last one shows.
	elsewhere(set({ version: 3, pinned: ['gauzy'] }));
	void visitor.load();
	elsewhere(set({ version: 4, pinned: ['teams'] }));
	void visitor.load();
	assert.deepEqual(visitor.snapshot().prefs, set({ version: 4, pinned: ['teams'] }));

	// The set was removed elsewhere: back to the default.
	storage.removeItem('ever-launcher:anon');
	assert.deepEqual(await visitor.load(), set());

	// A signed-in person whose site keeps preferences only in the browser.
	const ada = createPrefsSession({ userId: 'ada', browser });
	assert.deepEqual(await ada.load(), set());
	storage.setItem('ever-launcher:ada', JSON.stringify(set({ version: 1, hidden: ['teams'] })));
	assert.deepEqual(await ada.load(), set({ version: 1, hidden: ['teams'] }));
});

test('no backend and nothing kept in the browser: another load does not lose the changes made on this page', async () => {
	const session = createPrefsSession({ browser: null });
	await session.load();
	await session.update(hide('rec'));
	assert.deepEqual(await session.load(), set({ version: 1, hidden: ['rec'] }));
});

test('loads at the same time share one read of the backend, and a load after them reads again', async () => {
	const { server, signIn } = world({ ada: set({ version: 1, hidden: ['rec'] }) });
	const reads = () => server.log.filter(([kind]) => kind === 'read').length;
	const ada = signIn('ada');
	const [first, second] = await Promise.all([ada.load(), ada.load()]);
	assert.deepEqual(first, set({ version: 1, hidden: ['rec'] }));
	assert.deepEqual(second, first);
	assert.equal(reads(), 1);

	server.sets.set('ada', set({ version: 2, pinned: ['works'] }));
	assert.deepEqual(await ada.load(), set({ version: 2, pinned: ['works'] }));
	assert.equal(reads(), 2);
});

test('no backend: a listener that loads in its turn comes to an end, and two sessions can follow each other', async () => {
	const { storage, signedOut } = world();
	const [one, two] = [signedOut(), signedOut()];
	await one.load();
	await two.load();
	one.subscribe(() => void two.load());
	two.subscribe(() => void one.load());
	assert.deepEqual(await one.update(hide('rec')), set({ version: 1, hidden: ['rec'] }));
	assert.deepEqual(two.snapshot().prefs, set({ version: 1, hidden: ['rec'] }));
	assert.deepEqual(await two.update(pin('works')), set({ version: 2, hidden: ['rec'], pinned: ['works'] }));
	assert.deepEqual(one.snapshot().prefs, set({ version: 2, hidden: ['rec'], pinned: ['works'] }));
	assert.deepEqual(storage.json('ever-launcher:anon'), set({ version: 2, hidden: ['rec'], pinned: ['works'] }));
	assert.equal(one.snapshot().status, 'ready');
});

test('no backend: a load that finds nothing new keeps the snapshot and tells nobody', async () => {
	const { storage, signedOut } = world({}, { 'ever-launcher:anon': JSON.stringify(set({ version: 1, hidden: ['rec'] })) });
	const visitor = signedOut();
	await visitor.load();
	const before = visitor.snapshot();
	let calls = 0;
	visitor.subscribe(() => {
		calls += 1;
	});
	await visitor.load();
	assert.equal(visitor.snapshot(), before);
	assert.equal(calls, 0);
	storage.setItem('ever-launcher:anon', JSON.stringify(set({ version: 2, hidden: ['rec'] })));
	await visitor.load();
	assert.equal(calls, 1, 'a newer version of the same set is told, once');
	assert.equal(visitor.snapshot().prefs.version, 2);
});

test('no backend: a load beside a change that is being stored never shows the change twice', async () => {
	const { signedOut } = world({}, { 'ever-launcher:anon': JSON.stringify(set({ version: 1, order: ['a', 'b', 'c'] })) });
	const lastFirst = (prefs) => ({ ...prefs, order: [prefs.order.at(-1), ...prefs.order.slice(0, -1)] });
	for (let turns = 0; turns < 6; turns += 1) {
		const visitor = signedOut();
		await visitor.load();
		const expected = lastFirst(visitor.snapshot().prefs).order;
		const seen = [];
		visitor.subscribe(() => seen.push(visitor.snapshot().prefs.order));
		const saving = visitor.update(lastFirst);
		for (let turn = 0; turn < turns; turn += 1) {
			await null;
		}
		assert.deepEqual((await visitor.load()).order, expected, `a load ${turns} turns after the change`);
		await saving;
		assert.ok(
			seen.every((order) => order.join() === expected.join()),
			`shown on the way, ${turns} turns: ${seen.join(' | ')}`
		);
		visitor.dispose();
	}
});

test('a backend: a listener that loads at every notification shares the read that is under way', async () => {
	const { server, signIn } = world({ ada: set({ version: 1, hidden: ['rec'] }) });
	const ada = signIn('ada');
	const seen = [];
	ada.subscribe(() => {
		seen.push(ada.snapshot().status);
		void ada.load();
	});
	assert.deepEqual(await ada.load(), set({ version: 1, hidden: ['rec'] }));
	assert.equal(server.log.filter(([kind]) => kind === 'read').length, 1);
	assert.deepEqual(seen, ['loading', 'ready']);
});

test('a listener that throws when the set was read does not make the session offline', async () => {
	const { server, signIn } = world({ ada: set({ version: 1 }) });
	const ada = signIn('ada');
	const stop = ada.subscribe(() => {
		if (ada.snapshot().status === 'ready') {
			throw new Error('the listener failed');
		}
	});
	await ada.load().catch(() => undefined);
	stop();
	assert.equal(ada.snapshot().status, 'ready');
	await ada.update(hide('rec'));
	assert.deepEqual(server.sets.get('ada'), set({ version: 2, hidden: ['rec'] }), 'changes still go to the account');
});

test('a failed read: onError hears of it before the listeners do, and a load right after them reads again', async () => {
	const { server, storage } = world({ ada: set({ version: 1, pinned: ['works'] }) });
	server.failReads = true;
	const told = [];
	let retry;
	const ada = createPrefsSession({
		userId: 'ada',
		store: createAccountPrefsStore(server.transport),
		browser: createBrowserPrefsStore(storage),
		onError: async () => {
			told.push('onError');
			await null;
			server.failReads = false;
			retry = ada.load();
		}
	});
	ada.subscribe(() => told.push(ada.snapshot().status));
	await ada.load();
	assert.deepEqual(await retry, set({ version: 1, pinned: ['works'] }));
	assert.deepEqual(told, ['loading', 'onError', 'offline', 'loading', 'ready']);
});

test('a browser store that throws: load rejects, it does not throw at its caller, and the next one reads again', async () => {
	const browser = createBrowserPrefsStore(fakeStorage());
	const session = createPrefsSession({ browser });
	const { peek } = browser;
	browser.peek = () => {
		throw new Error('no storage');
	};
	await assert.rejects(session.load(), /no storage/);
	browser.peek = peek;
	assert.deepEqual(await session.load(), set());
});

test('an onError that throws: the session still says it is offline, and the next load reads again', async () => {
	const { server, storage } = world({ ada: set({ version: 1, pinned: ['works'] }) });
	server.failReads = true;
	const ada = createPrefsSession({
		userId: 'ada',
		store: createAccountPrefsStore(server.transport),
		browser: createBrowserPrefsStore(storage),
		onError: () => {
			throw new Error('the reporter failed');
		}
	});
	await ada.load().catch(() => undefined);
	assert.equal(ada.snapshot().status, 'offline');
	server.failReads = false;
	assert.deepEqual(await ada.load(), set({ version: 1, pinned: ['works'] }));
	assert.equal(ada.snapshot().status, 'ready');
});

test('a store that throws at once, before it gives a promise: offline, and the next load tries it again', async () => {
	let isDown = true;
	const store = {
		mode: 'account',
		read: () => {
			if (isDown) {
				throw new Error('no transport yet');
			}
			return Promise.resolve(set({ version: 1, pinned: ['works'] }));
		},
		write: async (_userId, next) => next
	};
	const ada = createPrefsSession({ userId: 'ada', store, browser: createBrowserPrefsStore(fakeStorage()) });
	await ada.load();
	assert.equal(ada.snapshot().status, 'offline');
	isDown = false;
	assert.deepEqual(await ada.load(), set({ version: 1, pinned: ['works'] }));
	assert.equal(ada.snapshot().status, 'ready');
});

test('a change that changes nothing is not written: not to the backend, not to the browser', async () => {
	const { storage, server, signIn, signedOut } = world({ ada: set({ version: 4, hidden: ['rec'], placement: 'rail' }) });
	const ada = signIn('ada');
	await ada.load();
	const before = server.writes().length;
	assert.deepEqual(await ada.update((prefs) => prefs), set({ version: 4, hidden: ['rec'], placement: 'rail' }));
	assert.deepEqual(
		await ada.update((prefs) => ({ ...prefs, hidden: ['rec', 'rec'], placement: 'rail' })),
		set({ version: 4, hidden: ['rec'], placement: 'rail' })
	);
	assert.equal(server.writes().length, before, 'no request');
	assert.equal(server.sets.get('ada').version, 4);
	// A real change after them is still written once, on the version that stands.
	assert.equal((await ada.update(hide('teams'))).version, 5);
	assert.equal(server.writes().length, before + 1);
	ada.dispose();

	const visitor = signedOut();
	await visitor.load();
	await visitor.update((prefs) => prefs);
	assert.equal(storage.json('ever-launcher:anon'), null, 'nothing was stored for a visitor who changed nothing');
	await visitor.update(pin('works'));
	await visitor.update((prefs) => ({ ...prefs }));
	assert.equal(storage.json('ever-launcher:anon').version, 1);
	visitor.dispose();
});
