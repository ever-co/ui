import { defineConfig } from '@playwright/test';

const port = Number(process.env.PORT ?? 4319);

/**
 * Browser tests of the playground (`pnpm playground:build` first). They run in the installed Chrome, so no
 * browser download is needed. The pictures in tests/e2e/__screenshots__ were taken on Windows; on another
 * system take new ones with `--update-snapshots`.
 */
export default defineConfig({
	testDir: 'tests/e2e',
	outputDir: 'test-results',
	snapshotPathTemplate: 'tests/e2e/__screenshots__/{arg}{ext}',
	fullyParallel: true,
	// This PC is shared with other sessions' builds: fewer workers and one retry keep a timing test honest under
	// that load. A test that needed its retry is reported as flaky, not hidden.
	workers: Number(process.env.PW_WORKERS) || 3,
	retries: 1,
	reporter: [['list']],
	timeout: 60_000,
	expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01 } },
	use: {
		baseURL: `http://127.0.0.1:${port}`,
		channel: 'chrome',
		// A trace of every action makes an axe scan some eight times slower: only a failed test's retry records one.
		trace: 'on-first-retry'
	},
	webServer: {
		command: 'node tools/serve.mjs',
		url: `http://127.0.0.1:${port}/index.html`,
		env: { PORT: String(port) },
		reuseExistingServer: true,
		timeout: 20_000
	}
});
