import { defineConfig } from 'vitest/config';

// ユニット + インポート/エクスポート + ビルドメタ検証を vitest で走らせる。
// E2E(Playwright)は別ランナー(`pnpm test:e2e`)なので include から除外する。
export default defineConfig({
  test: {
    include: ['tests/{unit,build,meta}/**/*.test.ts'],
    exclude: ['tests/e2e/**', 'node_modules/**', 'dist/**', 'state/**', 'coverage/**'],
    environment: 'node',
    // ビルドメタ検証(A1-A3)は実ビルドを起動するため長め。個別 test でも timeout 指定するが保険。
    testTimeout: 180000,
    hookTimeout: 180000,
  },
});
