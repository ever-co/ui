/** A clock the tests move by hand, in the shape the state machines take (`TimerApi`). */
export function fakeTimers() {
	let now = 0;
	let nextId = 1;
	const pending = new Map();
	return {
		api: {
			set(callback, delayMs) {
				const id = nextId;
				nextId += 1;
				pending.set(id, { at: now + delayMs, callback });
				return id;
			},
			clear(id) {
				pending.delete(id);
			}
		},
		now: () => now,
		/** Moves the clock forward and runs what came due, in time order. */
		advance(ms) {
			const target = now + ms;
			for (;;) {
				const due = [...pending.entries()].filter(([, timer]) => timer.at <= target).sort((a, b) => a[1].at - b[1].at)[0];
				if (!due) {
					break;
				}
				pending.delete(due[0]);
				now = due[1].at;
				due[1].callback();
			}
			now = target;
		},
		advanceTo(time) {
			this.advance(time - now);
		}
	};
}
