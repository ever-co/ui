/** The two timer calls the state machines need, so a test can drive them with a fake clock. */
export interface TimerApi {
    set(callback: () => void, delayMs: number): unknown;
    clear(handle: unknown): void;
}
export declare const systemTimers: TimerApi;
