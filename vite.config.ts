import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';
import { INJECTION_MATCH } from './src/core/api';

// 単一 .user.js を出力する（A1）。CSS は各コンポーネントが ?inline import して
// Shadow DOM 内の <style> に手動注入するため、通常の CSS 自動注入経路は使わない。
export default defineConfig({
  plugins: [
    monkey({
      entry: 'src/main.tsx',
      userscript: {
        name: 'ピッコマ拡張（ジャンル一覧）',
        description:
          'ピッコマのジャンル一覧を快適にする: 媒体フィルタ・最後に見た・保存・全件ロード・外部検索・インポート/エクスポート',
        version: '0.1.0',
        match: [INJECTION_MATCH],
        grant: ['GM.getValue', 'GM.setValue', 'GM.deleteValue'],
        'run-at': 'document-idle',
      },
      build: {
        fileName: 'pikkoma-extension.user.js',
      },
    }),
  ],
});
