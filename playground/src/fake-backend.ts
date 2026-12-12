import type { LauncherPrefs, PrefsTransport } from '../../src/app-switcher/index.js';

/**
 * The playground's stand-in for a host's backend: versioned sets per person, kept in `sessionStorage` so a reload
 * keeps them and a new tab starts clean. It answers a version conflict with a 409, as an HTTP API would. Every
 * call is written to `window.__backendLog` for the browser tests.
 */
export function fakeBackend(name: string): PrefsTransport {
	const key = (userId: string) => `pg-backend:${name}:${userId}`;
	const log = (entry: unknown[]) => {
		const target = window as unknown as { __backendLog?: unknown[][] };
		target.__backendLog = [...(target.__backendLog ?? []), entry];
	};
	const stored = (userId: string): LauncherPrefs | null => {
		const text = sessionStorage.getItem(key(userId));
		return text ? (JSON.parse(text) as LauncherPrefs) : null;
	};
	const isDown = () => sessionStorage.getItem('pg-backend-down') === '1';
	return {
		async read(userId) {
			log([name, 'read', userId]);
			if (isDown()) {
				throw new Error('The playground backend is switched off.');
			}
			return stored(userId);
		},
		async write(userId, next, baseVersion) {
			log([name, 'write', userId, baseVersion]);
			if (isDown()) {
				throw new Error('The playground backend is switched off.');
			}
			const held = stored(userId);
			if ((held?.version ?? 0) !== baseVersion) {
				throw Object.assign(new Error('409 Conflict'), { status: 409, stored: held });
			}
			const saved = { ...next, version: baseVersion + 1 };
			sessionStorage.setItem(key(userId), JSON.stringify(saved));
			return saved;
		}
	};
}
