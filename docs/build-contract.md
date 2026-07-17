# build-contract — criteria が固定する src/ の公開API

criteria 段階のテストは以下のモジュール/シグネチャを import して検証する。build 段階は**この契約に合わせて**
`src/` を実装する（名前・引数・戻り値を変えるとテストが赤のまま）。型は構造的に満たせばよい。
色はデザイントークン経由のみ（`src/ui/tokens.ts` / `src/ui/tokens.css` だけが生の色を持てる）。

## src/core/api.ts  （A3 / ページング / E4）
- `INJECTION_MATCH = 'https://piccoma.com/web/genre/product/list/*'` — userscript の `@match` と同一の単一ソース。
- `matchesGenreList(url: string): boolean` — `piccoma.com` の `/web/genre/product/list/...` のみ true。作品ビューア/他系/他ホストは false。
- `parseListParams(url): { result_id, list_type, sort_type } | null` — 一覧URLから API パラメータを機械導出（`list_type='G'`）。
- `nextPageUrl(params, pageId: number): string` — `https://piccoma.com/web/next_page/list?result_id=..&list_type=G&sort_type=..&page_id=N`。

## src/core/media.ts  （C1 / E2）
- `type Medium = 'novel' | 'webtoon' | 'manga'`
- `classifyMedium(item): Medium` — `is_novel:1`→novel、次に `is_smartoon:1`→webtoon、両0→manga（novel 優先）。
- `filterProducts(items, { show:{novel,webtoon,manga}, excludeAppOnly? }): items` — 表示ONの媒体のみ残す。`excludeAppOnly` 時 `is_appOnly:1` を除外。

## src/core/search.ts  （C2 / E5）
- `type SearchTemplate = { id: string; name: string; url: string }`（url は `{title}` を含む）
- `buildSearchUrl(template, title): string` — `{title}` を `encodeURIComponent(title)` で全置換。
- `buildSearchLinks(templates, title): { id, name, url }[]` — 複数テンプレートを一括適用。

## src/core/product-key.ts  （C3）
- `productKeyFromItem(item: { id }): string` — `String(item.id)`。
- `productKeyFromUrl(url): string | null` — `/web/product/{id}` から id 抽出。非該当は null。

## src/core/saved.ts  （C4 / E3）
- `type ListType = 'favorite' | 'read_later'`
- `interface SavedItem { product_key; title; url; thumbnail_url; list_type; created_at; updated_at; deleted_at: string | null }`
- `toggleSaved(items, { product_key, list_type, title?, url?, thumbnail_url? }, now): SavedItem[]` —
  未保存/墓石なら追加(deleted_at=null)、アクティブなら削除(deleted_at=now)。`(product_key,list_type)` は一意（重複を作らない）。
- `activeSaved(items, list_type?): SavedItem[]` — deleted_at===null のみ。
- `isSaved(items, product_key, list_type): boolean`

## src/core/paging.ts  （C5）
- `PER_PAGE = 30`
- `totalPages(totalCount, perPage=PER_PAGE): number` — `ceil`（0 件は 0）。
- `pageIdForIndex(n, perPage=PER_PAGE): number` — 1始まりの N から `ceil(n/perPage)`。

## src/core/loader.ts  （C6 / F1）
- `createPageLoader({ fetchPage, concurrency?, intervalMs? })` →
  - `load(pageId): Promise<T>` — 取得済みはキャッシュ、同一ページの多重 in-flight はまとめる。
  - `loadRange(from, to): Promise<T[]>` — 低並列(concurrency)＋間隔(intervalMs)で取得。キャッシュ済みは再 fetch しない。
  - `has(pageId): boolean`

## src/core/storage.ts  （C7）
- `interface StorageBackend { get(key): Promise<unknown>; set(key, value): Promise<void>; remove(key): Promise<void> }`
- `createStorage(env?): StorageBackend` — `env.GM`(getValue/setValue/deleteValue) を優先、無ければ `env.localStorage`。既定は globalThis。
  値は JSON 直列化。DI 用に `env` を必ず受けられること（テスト用）。
- `resolveBackend(env?): StorageBackend`

## src/core/sync.ts  （D1–D4 / E6）
- `SCHEMA_VERSION = 1`
- `interface AppState { saved_items: SavedItem[]; last_viewed: Record<string, LastViewed>; settings: Settings }`
- `interface Settings { filters:{ show, excludeAppOnly, updated_at }; external_search_templates:{ items: SearchTemplate[]; updated_at }; ui: { updated_at } & Record<string, unknown> }`
- `interface LastViewed { product_key; title; url; viewed_at }`
- `interface ExportEnvelope { schema_version; exported_at; data: AppState }`
- `emptyState(): AppState`
- `exportState(state, now?): string` — 妥当な JSON 文字列（schema_version=1、exported_at は ISO8601）。
- `parseImport(text): { ok:true, envelope } | { ok:false, error }` — 例外を投げない。
- `mergeState(current, incoming): AppState` — レコード単位 last-write-wins（updated_at / viewed_at 比較）、tombstone(deleted_at) を削除として伝播。全置換ではなくマージ。
- `importInto(current, text): { ok:true, state } | { ok:false, error }` — parse→検証→merge。不正入力でも throw せず、失敗時は current を破壊しない。

## userscript メタ（A1/A2/A3）— vite-plugin-monkey 設定
- 単一 `dist/*.user.js` を出力。メタブロックに `@name` / `@version` / `@grant`(1つ以上) / `@run-at document-idle` /
  `@match https://piccoma.com/web/genre/product/list/*`。`@match` は `piccoma.com/*` 全体や作品ビューアに一致させない。

## 注入UI の E2E 契約（E1–E7）— data-testid
tests/fixtures/README.md に列挙。build は該当 testid とキーボード操作/フィルタ/保存/最下部到達/外部検索/入出力/graceful degradation を満たす。
