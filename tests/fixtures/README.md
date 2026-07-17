# tests/fixtures — フィクスチャと E2E 契約

## データフィクスチャ
- `next_page_list_sample.json` — 実 piccoma `GET /web/next_page/list?result_id=2&list_type=G&sort_type=K&page_id=1`
  の実捕捉（2026-07-17、未ログイン取得、揮発フィールド `response_time` のみ除去）。30 件 / `total_page:648` /
  `total_count:19438`。C3(product_key) とスキーマ固定に使用。公開カタログデータで個人情報なし。
- `products_mixed_media.json` — 合成。実ページ1に `is_novel:1`/`is_appOnly:1` が無いため、媒体フィルタ網羅(C1/E2)用に
  ノベル/Webtoon/漫画/appOnly/両フラグを手で用意。スキーマは実 API と同一。

## E2E（tests/e2e）の方針
`helpers.ts` が `page.route` で piccoma のドキュメントと一覧 API を差し替える（実 piccoma へはアクセスしない）。
`page.goto('https://piccoma.com/web/genre/product/list/2/K')` で「一覧ページに居る」状態を作り、ビルド済み
`dist/*.user.js` を注入して UI を起動する。E2E の主対象は design_brief 準拠の**自前ビューモード**（API 段階取得の自前グリッド）。

## 注入UI の testid 契約（build はこの data-testid と挙動を実装する）
Shadow DOM は **open** モード（Playwright の locator が貫通できるように）。ホストは `document.body` 直下の `#pk-ext-root`。

| testid | 要素 / 役割 |
|---|---|
| `pk-launch` | 起動ボタン（キーボード到達可・Enter/Space で開閉、Escape で閉じる） |
| `pk-panel` | フローティングパネル（既定は非表示） |
| `pk-load-all` | 自前ビューモード起動（全件/段階ロード開始） |
| `pk-grid` | 自前グリッド（コンテナ） |
| `pk-card` | 自前グリッドのカード。属性 `data-product-key` を持つ |
| `pk-card-star` | カードの保存トグル（お気に入り） |
| `pk-card-search` | カードの外部検索起動 |
| `pk-filter-novel` / `pk-filter-webtoon` / `pk-filter-manga` | 媒体表示トグル |
| `pk-filter-apponly` | アプリ限定を除外するトグル |
| `pk-count` | 件数表示（例: `90 / 90`） |
| `pk-jump-bottom` | 最下部（末尾）まで到達 |
| `pk-export` | エクスポート実行 |
| `pk-export-output` | エクスポート JSON の出力先（value/textContent に JSON） |
| `pk-import-input` | インポート JSON の貼り付け先 |
| `pk-import-apply` | インポート適用 |
| `pk-saved-list` | 保存作品の一覧表示 |

### graceful degradation（E7）
一覧 API が壊れた形（`is_novel`/`is_smartoon` 欠落や不正 JSON）でも UI は例外を投げず機能を無効化し、
ページ本来の DOM（フィクスチャの `#piccoma-native-content`）を改変しない。
