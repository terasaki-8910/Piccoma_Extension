# SPEC — Pikkoma Extension (userscript + 自前同期)

漫画サイト「ピッコマ」(https://piccoma.com/web/) のジャンル一覧を快適にするユーザスクリプト。
初期対象ページ: `https://piccoma.com/web/genre/product/list/2/K`（ファンタジー等のジャンル一覧）。

## 決定事項（intake で確定）

| 項目 | 決定 | 理由 |
|---|---|---|
| 配信方式 | 単一 `.user.js`（ユーザスクリプト1本） | mac/Win の Chrome/Brave + mac/iOS Safari の6環境を1本で賄える。Chrome/Brave=Tampermonkey/Violentmonkey、mac/iOS Safari=Userscripts(quoid) |
| ビルド | TypeScript + vite + vite-plugin-monkey | メタバナー自動生成・単一 `.user.js` 出力・開発時 HMR |
| 注入UI | Preact +（下記デザイントークン）。フローティングパネル + カード重畳 | 軽量(~4KB)で状態/コンポーネント/ a11y を管理できる。framework は確認事項（異論あれば vanilla TS に差し替え可） |
| 同期 | 自前サーバ同期（既存 self-hosted Postgres） | デバイス間で保存作品・設定を共有 |
| バックエンド | Hono + drizzle-orm / Postgres、docker compose | `~/.claude/rules/infra.md` の drizzle 移行方針・least-privilege ロール規約に一致 |
| 認証 | ユーザ名 + パスワード → トークン発行、以降 Bearer | 単一ユーザだが堅牢側を選択 |
| 到達性 | 公開ドメイン + Cloudflare Tunnel（HTTPS） | iOS の mixed-content 回避のため HTTPS 必須。cellular でも到達 |

## スコープ IN（v1）

各機能はまず**ローカルで完結**し、同期は保存作品・設定に対してのみ上乗せする。

1. **媒体フィルタ** — 各作品を ノベル / Webtoon / 漫画 に分類し、表示・除外をトグル。
   判定は一覧 API の各作品オブジェクトのフラグ `is_novel` / `is_smartoon` に基づく（recon 実測済み、
   下記「確定: 一覧API」参照）: ノベル=`is_novel:1`、Webtoon=`is_smartoon:1`、漫画(タグなし)=どちらも 0。
   追加で `is_appOnly`（Webで読めないアプリ限定）等も除外候補として扱える。
2. **最後に見た作品** — 一覧から開いた作品を記録し、次回その一覧で該当カードを強調表示 +
   そこへジャンプ。「最後に読んだ漫画が表示されない」不便への直接対応。
3. **作品の保存** — お気に入り / 後で読む の2リストにローカル保存し、パネルから一覧表示・
   再訪。カード上の ☆ で追加/解除。同期対象。
4. **位置ジャンプ / 自動ロード** — 最上部 / 最下部 / N番目へ移動。上限を越えて一覧末尾まで
   全作品をロードする。ロードは piccoma 自身の無限スクロール（DOM スクレイプ）ではなく、
   **同一オリジンの JSON 一覧 API を `page_id` で直接ページングして取得**する（recon 実測済み）。
   `total_page` / `total_count` が返るため末尾は既知で、N番目ジャンプは該当ページまで取得して移動。
5. **外部検索への橋渡し** — 各カードの ⌕ から、作品タイトルを使ってピッコマ**外**のサイトへ
   検索を飛ばす。検索先はユーザ設定の URL テンプレート一覧（`{title}` を URL エンコードして
   差し込み）。既定は Google 1件のみ同梱し、ユーザが自分の使うサイトを追加する（設定は同期）。

## 確定: piccoma 一覧 API と媒体判定（recon 実測 2026-07-17）

一覧はサーバレンダ + 無限スクロールで、スクロール時に**同一オリジンの JSON API**を叩いて次ページを
足していく。この API を直接使うのが最も堅牢（DOM スクレイプ不要）。

- エンドポイント: `GET https://piccoma.com/web/next_page/list?result_id={genre}&list_type=G&sort_type={sort}&page_id={n}`
  - `/web/genre/product/list/2/K` → `result_id=2`, `sort_type=K`, `list_type=G`。URL から機械的に導出可能。
  - `page_id` は 1 始まり。1ページ 30 件。末尾を越えると `products: []`（空）を返す（`page_id=99999` で確認）。
- レスポンス: `application/json`。`{ status:0, data:{ products:[...], total_page, total_count } }`。
  `total_page`/`total_count` により全件数・最終ページが既知 → 自動ロード・N番目ジャンプ・件数表示が容易。
- 作品オブジェクトのキー: `id`(数値, 安定キー=product_key), `title`, `img`(サムネ), `genre_tag_name`,
  `icon_type`, `web_bm_type`, **`is_novel`**, `is_appOnly`, **`is_smartoon`**, `is_audio`, `is_anime`,
  `exclusive_type`, `cpn_text`(キャンペーン文言)。
- 媒体判定: ノベル=`is_novel:1` / Webtoon=`is_smartoon:1` / 漫画=両方 0。DOM バッジ(`.PCOM-prdList_badge_smartoon` 等)は
  補助確認に留め、判定の一次ソースはこの JSON フラグとする。
- ログイン不要でこの一覧・API は取得できる（未ログインで確認）。個人化情報（待てば無料の残時間等）は
  ログイン依存だが v1 の対象外。
- **CSP**: piccoma のドキュメント応答に `Content-Security-Policy` ヘッダは無い（meta CSP も無い）。
  → userscript の標準 `fetch()` で外部（自前同期API）への通信が可能。`GM.xmlHttpRequest` 依存を避けられる。

### 規模（recon 実測）
`result_id=2`(ファンタジー) は `total_count: 19438` / `total_page: 648`（30件/ページ）。ジャンル1つで約1.9万件。
→ **全ページ一括取得は非現実的かつ piccoma への負荷（648 リクエスト）として不適切**。設計要件:
- **スロットリング必須**: 逐次 or 低並列（例: 2〜3並列）+ 小さな間隔で取得し、取得済みページはメモリ/セッションに
  キャッシュ。一気に全件取得しない。ページ礼儀（サイトを叩きすぎない）を守る。
- **遅延・段階ロード**: フィルタ済みビューは段階的に埋める（無限スクロール的に、必要分だけ先読み）。
- **N番目ジャンプは狙い撃ち**: `page = ceil(N/30)` を計算し当該ページ（+近傍）だけ取得。全件走査しない。

### 設計上の含意（design/plan で詰める）
フィルタ+ジャンプを最もよく満たすのは **この JSON API を段階取得してフィルタ済み一覧を自前描画する
（API 駆動ビュー）**方式。piccoma の DOM カードを id で hide する非侵襲方式より確実だが、カードのスタイル
再実装が要る。通常閲覧は piccoma のまま、「フィルタ/全件ロード/ジャンプ」時に自前ビューへ、のハイブリッドを
推奨候補とする（design_gate で確定）。

## スコープ OUT（v1 では作らない — 明示）

- ネイティブ拡張 / App Store 配布 / ブックマークレット版（配信方式は userscript 単一に固定）。
- ピッコマ一覧ページ以外（作品詳細・ビューア・他ジャンル系ページ）への機能注入。初期対象は
  `genre/product/list/*` のみ。`@match` はここに限定して始める。
- 複数ユーザ / 共有 / 権限管理。利用者は本人1人前提。
- ピッコマのコンテンツ取得・スクレイピング・再配布。DOM を読むのは表示補助のためのみ。
- 「最後に読んだ位置（話数）」の同期。v1 は一覧上の「最後に開いた作品」までで、ビューア内進捗は扱わない。
- オフライン同期の高度な衝突解決（下記は last-write-wins のみ）。

## データモデル（同期対象、Postgres / drizzle）

- `users(id, username, password_hash, created_at)` — 単一ユーザだが認証スキーマは持つ。
- `saved_items(id, user_id, product_key, title, url, thumbnail_url, list_type['favorite'|'read_later'], created_at, updated_at, deleted_at)`
  — `deleted_at` は tombstone（同期削除の伝播用）。`(user_id, product_key, list_type)` 一意。
- `last_viewed(user_id, genre_key, product_key, title, url, viewed_at)` — 一覧(genre)ごとに最後に開いた作品。
- `settings(user_id, key, value_json, updated_at)` — フィルタ既定、外部検索テンプレート、UI 設定。
- **衝突解決**: レコード単位の last-write-wins（`updated_at` 比較）。削除は tombstone で伝播。
- **同期方式**: 起動時 pull + 変更時 push（差分は `updated_at` ベース）。単純な全件/差分同期で十分。

## 同期クライアントの通信手段

- **第一手段: 標準 `fetch()`**（recon で成立を確認: piccoma は CSP を送らないため外部 fetch がブロック
  されない）。API は自前なので CORS を自分で許可（`Access-Control-Allow-Origin` に piccoma オリジン、
  `Authorization` 許可、preflight 対応）。これで Tampermonkey / Violentmonkey / Userscripts(quoid, iOS 含む)
  すべてで同一に動く見込み。
- **保険: `GM.xmlHttpRequest` + `@connect <api-domain>`**。CSP 前提が将来変わった場合の予備。メタデータに
  `@connect` を最初から記載（無害）。CSP 不在が確認できたため通常は不要（R4/R5 解消）。
- トークンはデバイス毎に `GM.setValue`/`GM.getValue`（async GM.* API）で保存。同期系マネージャ差を
  吸収するため GM.* 非対応環境は localStorage にフォールバック。

## リスク（recon 実測 2026-07-17 で大半を解消）

| ID | 事項 | 状態 |
|---|---|---|
| R1 | 一覧のロード方式 | **解消**: 同一オリジン JSON API `next_page/list?...&page_id=N`。`total_page`/`total_count` 既知、末尾は空配列 |
| R2 | 媒体（ノベル/Webtoon/漫画）判別 | **解消**: 作品 JSON の `is_novel`/`is_smartoon` フラグ（漫画=両 0）。`is_appOnly` 等も利用可 |
| R3 | 作品の安定キー | **解消**: JSON の数値 `id`（= `/web/product/{id}`）を `product_key` に採用 |
| R4 | piccoma の CSP | **解消**: CSP ヘッダ/meta とも無し → 外部 API への標準 `fetch` 可 |
| R5 | iOS の GM.xmlHttpRequest 要否 | **解消（実質）**: R4 により標準 fetch で足りる。GM.xmlHttpRequest は保険のみ |
| R6 | mixed-content | **対応済**: 同期 API は Cloudflare Tunnel で HTTPS 化（前提） |
| R7 | 一覧のログイン要否 | **解消**: 未ログインで一覧・API 取得可 |
| R8 | iOS 実機での同期の実挙動 | **残**: 標準 fetch で通る見込みだが実機確認は integration スモーク(F3)で最終確認 |

テスト用フィクスチャ `tests/fixtures/next_page_list_sample.json`（公開カタログデータ、個人情報なし）は
criteria/build 段階で下記エンドポイントから再現取得して tracked にする（ログイン不要なので単純取得で可）:
`GET /web/next_page/list?result_id=2&list_type=G&sort_type=K&page_id=1`。生キャプチャは `state/`（gitignore 済み）へ。

## 前提（ユーザ側で用意が必要）

- Cloudflare 管理下の独自ドメイン（同期 API のホスト先）。`*.trycloudflare.com` の一時トンネルは
  URL が変わるため `@connect`/固定先に不向き。
- 各デバイスにユーザスクリプトマネージャの導入（Chrome/Brave=Tampermonkey or Violentmonkey、
  mac/iOS Safari=Userscripts by quoid）。
- 同期を使うデバイスから公開ドメインへ到達可能なこと（Cloudflare Tunnel 経由で満たす）。

## 制約 / 方針

- UI はデザイントークン経由の色のみ、ハードコード hex 禁止、UI・ソースに絵文字禁止（lint 強制）。
- ピッコマの DOM 構造変更に強くする: セレクタは1箇所に集約し、壊れたら機能を無効化して
  ページ本来の動作を邪魔しない（graceful degradation）。
- 生成物（コード/コメント/ドキュメント/コミット/UIコピー）は日本語（CLAUDE.md > Language）。
