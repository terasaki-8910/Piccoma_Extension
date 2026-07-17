// ローカル ESLint プラグイン（本リポジトリ専用の必須ルール）。
import noEmoji from './no-emoji.js';
import designTokensOnly from './design-tokens-only.js';

/** @type {import('eslint').ESLint.Plugin} */
export default {
  meta: { name: 'local', version: '0.1.0' },
  rules: {
    'no-emoji': noEmoji,
    'design-tokens-only': designTokensOnly,
  },
};
