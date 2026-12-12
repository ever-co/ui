/**
 * Freezes a value and everything inside it, and returns it. The catalog and the colour tables are shared by
 * every consumer on a page: frozen, none of them can change what the others read.
 */
export function deepFreeze<T>(value: T): T {
	for (const inner of Object.values(value as object)) {
		if (inner && typeof inner === 'object') {
			deepFreeze(inner);
		}
	}
	return Object.freeze(value);
}
