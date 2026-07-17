// 故意に絵文字を含む違反フィクスチャ（tests/meta/lint-rules.test.ts が検出を検証する）。
// 通常の `pnpm lint` からは eslint.config.js の ignores で除外される。
export const label = '保存する😀';
export const toast = 'エクスポート完了🎉';
