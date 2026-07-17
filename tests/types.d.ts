// eslint-plugin-jsx-a11y は型定義を同梱せず、@types/eslint-plugin-jsx-a11y も存在しないため、
// テスト(tests/meta/lint-rules.test.ts)からの ESLint プラグインとしての利用に必要な最小限の
// アンビエント宣言をここに置く。
declare module 'eslint-plugin-jsx-a11y' {
  import type { ESLint, Linter } from 'eslint';

  interface JsxA11yPlugin extends ESLint.Plugin {
    flatConfigs: {
      recommended: Linter.Config;
      strict: Linter.Config;
    };
  }

  const plugin: JsxA11yPlugin;
  export default plugin;
}
