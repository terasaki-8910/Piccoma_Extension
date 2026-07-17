import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import { describe, it, expect } from 'vitest';
import local from '../../tools/eslint-rules/index.js';

// B2/B3/B4: lint ルールが違反フィクスチャを実際に検出することをメタテストで確認する。
// eslint.config.js の ignores は tests/lint-fixtures/** を除外しているため、ここでは
// ESLint API でルールを明示的にかけて検証する。
const HERE = dirname(fileURLToPath(import.meta.url));
const fx = (name: string) => resolve(HERE, '../lint-fixtures', name);

const localLinter = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ['**/*.ts'],
      languageOptions: { parser: tseslint.parser },
      plugins: { local },
      rules: {
        'local/no-emoji': 'error',
        'local/design-tokens-only': ['error', { tokenFiles: ['src/ui/tokens.ts', 'src/ui/tokens.css'] }],
      },
    },
  ],
});

const a11yLinter = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ['**/*.tsx'],
      languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
      plugins: { 'jsx-a11y': jsxA11y },
      rules: { 'jsx-a11y/alt-text': 'error' },
    },
  ],
});

const ruleIds = (results: ESLint.LintResult[]) => results.flatMap((r) => r.messages.map((m) => m.ruleId));

describe('B2: no-emoji', () => {
  it('絵文字を含むソースを検出する', async () => {
    const ids = ruleIds(await localLinter.lintFiles([fx('emoji-bad.ts')]));
    expect(ids).toContain('local/no-emoji');
  });
  it('絵文字の無いソースは検出しない', async () => {
    const ids = ruleIds(await localLinter.lintFiles([fx('clean-good.ts')]));
    expect(ids).not.toContain('local/no-emoji');
  });
});

describe('B3: design-tokens-only', () => {
  it('生の色リテラル(hex/rgb)を検出する', async () => {
    const ids = ruleIds(await localLinter.lintFiles([fx('hex-bad.ts')]));
    expect(ids).toContain('local/design-tokens-only');
  });
  it('トークン参照(var(--...))のみのソースは検出しない', async () => {
    const ids = ruleIds(await localLinter.lintFiles([fx('clean-good.ts')]));
    expect(ids).not.toContain('local/design-tokens-only');
  });
});

describe('B4: jsx-a11y', () => {
  it('alt 欠落の img を検出する', async () => {
    const ids = ruleIds(await a11yLinter.lintFiles([fx('a11y-bad.tsx')]));
    expect(ids).toContain('jsx-a11y/alt-text');
  });
  it('alt のある img は検出しない', async () => {
    const ids = ruleIds(await a11yLinter.lintFiles([fx('a11y-good.tsx')]));
    expect(ids).not.toContain('jsx-a11y/alt-text');
  });
});
