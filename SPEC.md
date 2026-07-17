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
   判定は各カードの媒体マーカー（バッジ/クラス/データ属性）に基づく。マーカーの実体は
   recon spike（後述 R2）で特定する。フィルタはロード済み DOM に対するクライアント側の
   表示/非表示で行う。
2. **最後に見た作品** — 一覧から開いた作品を記録し、次回その一覧で該当カードを強調表示 +
   そこへジャンプ。「最後に読んだ漫画が表示されない」不便への直接対応。
3. **作品の保存** — お気に入り / 後で読む の2リストにローカル保存し、パネルから一覧表示・
   再訪。カード上の ☆ で追加/解除。同期対象。
4. **位置ジャンプ / 自動ロード** — 最上部 / 最下部 / N番目へ移動。上限を越えて一覧末尾まで
   全作品をロードする。ロード方式（無限スクロール / 追加ボタン / API ページング / ハード上限）
   は recon spike（R1）で特定し、実装手段を確定する。N番目ジャンプは必要数までロード後に
   スクロール。
5. **外部検索への橋渡し** — 各カードの ⌕ から、作品タイトルを使ってピッコマ**外**のサイトへ
   検索を飛ばす。検索先はユーザ設定の URL テンプレート一覧（`{title}` を URL エンコードして
   差し込み）。既定は Google 1件のみ同梱し、ユーザが自分の使うサイトを追加する（設定は同期）。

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

- **第一手段: 標準 `fetch()`**。API は自前なので CORS を自分で許可（`Access-Control-Allow-Origin`
  に piccoma オリジン、`Authorization` 許可、preflight 対応）。これなら Tampermonkey /
  Violentmonkey / Userscripts(quoid, iOS 含む) すべてで同一に動く。
- **フォールバック: `GM.xmlHttpRequest` + `@connect <api-domain>`**。piccoma の CSP `connect-src`
  が API オリジンへの `fetch` を禁じていた場合のみ使用。メタデータには `@connect` を最初から
  記載（無害）。iOS Userscripts でのクロスオリジン `GM.xmlHttpRequest` 可否は未確認（R5）。
- トークンはデバイス毎に `GM.setValue`/`GM.getValue`（async GM.* API）で保存。同期系マネージャ差を
  吸収するため GM.* 非対応環境は localStorage にフォールバック。

## 未確認リスク（build 前の recon spike で潰す）

| ID | 未確認事項 | 影響 | 解消方法 |
|---|---|---|---|
| R1 | 一覧のロード方式（無限スクロール/追加ボタン/API/ハード上限） | 自動ロード・N番目ジャンプの実装手段 | Playwright で実測 |
| R2 | 媒体（ノベル/Webtoon/漫画）の DOM 判別マーカー | 媒体フィルタの判定キー | Playwright で DOM 実測 |
| R3 | 作品ごとの安定 ID/URL | 保存・最後に見た の識別キー(`product_key`) | Playwright で DOM 実測 |
| R4 | piccoma の CSP `connect-src` | 標準 fetch 可否 / GM.xmlHttpRequest 要否 | レスポンスヘッダ実測 |
| R5 | iOS Safari Userscripts の GM.xmlHttpRequest / @connect / メニュー対応 | R4 が fetch を許せば無関係。許さない場合の iOS 同期可否 | 実機 or Userscripts ドキュメント/ソース確認 |
| R6 | mixed-content（HTTPS ページ→HTTP API はブロック） | 同期が全 iOS で不能になり得る | **Cloudflare Tunnel で HTTPS 化により解消済み（前提）** |
| R7 | 一覧ページのログイン要否（未ログインで全件見えるか） | 機能が使える前提条件 | Playwright で実測 |

recon spike は plan 段階の**最初のタスク**として独立させ、上記を DOM フィクスチャ + ヘッダ実測で
確定してから feature build に入る。フィクスチャは未ログイン（or サニタイズ済み）で取得し
`tests/fixtures/` に配置（テストソースとして tracked）。生キャプチャは `state/`（gitignore 済み）へ。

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
