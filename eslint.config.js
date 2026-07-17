import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import globals from 'globals';
import local from './tools/eslint-rules/index.js';

// フラット構成。CLAUDE.md 必須ルール(no-emoji / design-tokens-only / jsx-a11y)を強制する。
// 未使用変数は _ 接頭辞を意図的未使用として無視する（args/vars/caughtErrors/配列分割）。
const IGNORE_UNUSED = {
  argsIgnorePattern: '^_',
  varsIgnorePattern: '^_',
  caughtErrorsIgnorePattern: '^_',
  destructuredArrayIgnorePattern: '^_',
};

export default tseslint.config(
  // ランタイム/ビルド生成物・スクラッチは lint 対象外（state/ の残置ワークツリーを絶対に lint しない）。
  {
    ignores: [
      'state/**',
      'dist/**',
      'node_modules/**',
      'coverage/**',
      'test-results/**',
      'playwright-report/**',
      'blob-report/**',
      '.playwright/**',
      '.playwright-mcp/**',
      'prompts/**',
      // 故意に違反を仕込んだ lint メタテスト用フィクスチャ。通常の lint 対象からは除外し、
      // tests/meta/lint-rules.test.ts が ESLint API でルールを明示的にかける。
      'tests/lint-fixtures/**',
      '**/*.local',
    ],
  },

  js.configs.recommended,

  // 全ソース共通: ローカル必須ルール。
  {
    files: ['**/*.{ts,tsx,js,mjs,cjs}'],
    plugins: { local },
    rules: {
      'local/no-emoji': 'error',
      'local/design-tokens-only': ['error', { tokenFiles: ['src/ui/tokens.ts', 'src/ui/tokens.css'] }],
    },
  },

  // JS(設定/プラグイン等)は node 実行。未使用は core ルールで ^_ を無視。
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: { globals: { ...globals.node } },
    rules: {
      'no-unused-vars': ['error', IGNORE_UNUSED],
    },
  },

  // design/ の代表画面スクリプトは reference-screen.html からブラウザで実行される（node ではない）。
  {
    files: ['design/**/*.js'],
    languageOptions: { globals: { ...globals.browser } },
  },

  // TS/TSX にのみ typescript-eslint を適用（.js を ts パーサで走らせない）。
  {
    files: ['**/*.{ts,tsx}'],
    extends: [...tseslint.configs.recommended],
    // テストとブラウザ実行の両方を含むため globals は browser+node を許可
    // （TS では no-undef 無効なので実害なし。build/meta テストは node API を使う）。
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      // 未定義参照は TypeScript 側で検出するため no-undef は無効（GM 等の userscript グローバルの誤検出も防ぐ）。
      'no-undef': 'off',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['error', IGNORE_UNUSED],
    },
  },

  // 注入UI(Preact/JSX)は a11y を強制。
  {
    ...jsxA11y.flatConfigs.recommended,
    files: ['src/**/*.tsx'],
  },
);
