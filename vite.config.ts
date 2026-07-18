import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';
import { INJECTION_MATCH } from './src/core/api';

// 単一 .user.js を出力する（A1）。CSS は各コンポーネントが ?inline import して
// Shadow DOM 内の <style> に手動注入するため、通常の CSS 自動注入経路は使わない。
export default defineConfig({
  // GreasyFork のコードルール(https://greasyfork.org/en/help/code-rules)は難読化/圧縮されたコードを
  // 禁止しており、レビュー可能な可読性を要求する。既定の esbuild minify は変数名を1〜2文字に潰すため
  // 明示的に無効化する(ファイルサイズは増えるが GreasyFork 公開が前提のため可読性を優先)。
  build: {
    minify: false,
  },
  plugins: [
    monkey({
      entry: 'src/main.tsx',
      userscript: {
        name: 'ピッコマ拡張（ジャンル一覧）',
        namespace: 'https://greasyfork.org/users/1625091',
        author: 'terasaki-8910',
        description:
          'ピッコマのジャンル一覧を快適にする: 媒体フィルタ・最後に見た・保存・全件ロード・外部検索・インポート/エクスポート',
        version: '0.1.0',
        license: 'MIT',
        match: INJECTION_MATCH,
        grant: ['GM.getValue', 'GM.setValue', 'GM.deleteValue'],
        'run-at': 'document-idle',
        homepage: 'https://github.com/terasaki-8910/Piccoma_Extension',
        supportURL: 'https://github.com/terasaki-8910/Piccoma_Extension/issues',
      },
      build: {
        fileName: 'pikkoma-extension.user.js',
      },
    }),
  ],
});
