import { defineConfig, devices } from '@playwright/test';

// 注入UIの E2E は実サイト非依存: tests/fixtures/ の DOM + API JSON に対して駆動する。
// piccoma への実アクセスはしない（helpers.ts が page.route でドキュメント/APIを差し替える）。
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    // 実 piccoma URL を装って route で差し替えるため baseURL は piccoma に合わせる。
    baseURL: 'https://piccoma.com',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
