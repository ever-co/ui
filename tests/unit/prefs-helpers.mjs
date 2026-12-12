/** A Map behind the three storage calls, as `localStorage` has them. */
export function fakeStorage(initial = {}) {
	const map = new Map(Object.entries(initial));
	return {
		map,
		getItem: (key) => map.get(key) ?? null,
		setItem: (key, value) => {
			map.set(key, String(value));
		},
		removeItem: (key) => {
			map.delete(key);
		},
		json: (key) => (map.has(key) ? JSON.parse(map.get(key)) : null)
	};
}

/** A storage that throws on every call, as a browser does when storage is blocked. */
export function brokenStorage() {
	const fail = () => {
		throw new Error('SecurityError: storage is not available');
	};
	return { getItem: fail, setItem: fail, removeItem: fail };
}

/**
 * A host's backend in memory: versioned sets per person, a log of every call, switches that make reads or
 * writes fail, and a 409 on a version conflict, as an HTTP API would answer.
 */
export function fakeServer(initial = {}) {
	const sets = new Map(Object.entries(initial));
	const server = {
		sets,
		log: [],
		failReads: false,
		failWrites: false,
		/** Called before a write is checked: a test changes the stored set here, as another device would. */
		beforeWrite: null,
		writes: () => server.log.filter((call) => call[0] === 'write'),
		transport: {
			async read(userId) {
				server.log.push(['read', userId]);
				if (server.failReads) {
					throw new Error('network');
				}
				return sets.get(userId) ?? null;
			},
			async write(userId, next, baseVersion) {
				server.log.push(['write', userId, baseVersion]);
				if (server.failWrites) {
					throw new Error('network');
				}
				const hook = server.beforeWrite;
				server.beforeWrite = null;
				hook?.();
				const stored = sets.get(userId);
				if ((stored?.version ?? 0) !== baseVersion) {
					throw Object.assign(new Error('409 Conflict'), { status: 409, stored });
				}
				const saved = { ...next, version: baseVersion + 1 };
				sets.set(userId, saved);
				return saved;
			}
		}
	};
	return server;
}

export const set = (overrides = {}) => ({ version: 0, hidden: [], pinned: [], order: [], ...overrides });
