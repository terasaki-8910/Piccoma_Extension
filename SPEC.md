# SPEC — Pikkoma Extension (userscript / ローカル完結 + JSON インポート/エクスポート)

漫画サイト「ピッコマ」(https://piccoma.com/web/) のジャンル一覧を快適にするユーザスクリプト。
初期対象ページ: `https://piccoma.com/web/genre/product/list/2/K`（ファンタジー等のジャンル一覧）。

## 決定事項（intake で確定）

| 項目 | 決定 | 理由 |
|---|---|---|
| 配信方式 | 単一 `.user.js`（ユーザスクリプト1本） | mac/Win の Chrome/Brave + mac/iOS Safari の6環境を1本で賄える。Chrome/Brave=Tampermonkey/Violentmonkey、mac/iOS Safari=Userscripts(quoid) |
| ビルド | TypeScript + vite + vite-plugin-monkey | メタバナー自動生成・単一 `.user.js` 出力・開発時 HMR |
| 注入UI | Preact + Shadow DOM。フローティングパネル + カード重畳 | 軽量で状態/コンポーネント/a11y を管理でき、Shadow DOM で piccoma の CSS と相互汚染しない |
| データ保存 | ローカル（`GM.setValue`/`GM.getValue`、localStorage フォールバック） | v1 はサーバを持たない。同期系マネージャ差を吸収 |
| デバイス間共有 | **JSON インポート/エクスポート**。ファイル転送は Nextcloud 等でユーザが各デバイスへ同期 | サーバ・認証・CORS・HTTPS・iOS クロスオリジンをすべて回避。スクリプトはファイルの生成/取り込みのみ担当 |
| 自前サーバ同期 | **v1 では作らない（phase 2 任意）** | バックエンド一式は当面不要。まずローカル + 手動共有で運用する |

## スコープ IN（v1）

すべてローカルで完結する。デバイス間共有はエクスポート/インポートのファイル経由。

1. **媒体フィルタ** — 各作品を ノベル / Webtoon / 漫画 に分類し、表示・除外をトグル。判定は一覧 API の
   作品オブジェクトのフラグ（recon 実測済み）: ノベル=`is_novel:1` / Webtoon=`is_smartoon:1` / 漫画=どちらも 0。
   追加で `is_appOnly`（Web で読めないアプリ限定）等も除外候補として扱える。
2. **最後に見た作品** — 一覧から開いた作品を記録し、次回その一覧で該当カードを強調表示 + そこへジャンプ。
   「最後に読んだ漫画が表示されない」不便への直接対応。
3. **作品の保存** — お気に入り / 後で読む の2リストにローカル保存し、パネルから一覧表示・再訪。カード上の ☆ で追加/解除。
4. **位置ジャンプ / 自動ロード** — 最上部 / 最下部 / N番目へ移動。上限を越えて一覧末尾まで到達する。実装は
   piccoma 自身の無限スクロール監視ではなく、**同一オリジンの JSON 一覧 API を `page_id` で段階取得**（下記「確定: 一覧API」）。
   `total_page`/`total_count` により末尾は既知。N番目ジャンプは該当ページを狙い撃ち取得。
5. **外部検索への橋渡し** — 各カードの ⌕ から、作品タイトルを使ってピッコマ**外**のサイトへ検索を飛ばす。検索先は
   **ユーザが追加/編集する URL テンプレート一覧**（`{title}` を URL エンコードして差し込み）。既定は Google 1件のみ同梱し、
   ユーザが自分の使うサイトを設定から追加する（設定はエクスポートに含まれる）。
6. **インポート/エクスポート** — 保存作品・最後に見た・設定（フィルタ既定・外部検索テンプレート・UI）を1つの JSON に
   書き出し / 取り込み。取り込みは**レコード単位の last-write-wins マージ**（両デバイスの追加を保持、全置換しない）。
   エクスポートはファイルダウンロード + クリップボードコピーの両方（iOS で確実な手段を用意）。インポートはファイル選択 +
   クリップボード貼り付けの両方。ファイル自体の各デバイスへの配布は Nextcloud 等でユーザが行う（スクリプトは Nextcloud に
   直接アクセスしない）。

## 確定: piccoma 一覧 API と媒体判定（recon 実測 2026-07-17）

一覧はサーバレンダ + 無限スクロールで、スクロール時に**同一オリジンの JSON API**を叩いて次ページを足していく。
この API を直接使うのが最も堅牢（DOM スクレイプ不要）。

- エンドポイント: `GET https://piccoma.com/web/next_page/list?result_id={genre}&list_type=G&sort_type={sort}&page_id={n}`
  - `/web/genre/product/list/2/K` → `result_id=2`, `sort_type=K`, `list_type=G`。URL から機械的に導出可能。
  - `page_id` は 1 始まり。1ページ 30 件。末尾を越えると `products: []`（空）を返す（`page_id=99999` で確認）。
- レスポンス: `application/json`。`{ status:0, data:{ products:[...], total_page, total_count } }`。
- 作品オブジェクトのキー: `id`(数値, 安定キー=product_key), `title`, `img`(サムネ), `genre_tag_name`, `icon_type`,
  `web_bm_type`, **`is_novel`**, `is_appOnly`, **`is_smartoon`**, `is_audio`, `is_anime`, `exclusive_type`, `cpn_text`。
- 媒体判定: ノベル=`is_novel:1` / Webtoon=`is_smartoon:1` / 漫画=両方 0。DOM バッジ(`.PCOM-prdList_badge_smartoon` 等)は補助確認に留める。
- ログイン不要でこの一覧・API は取得できる（未ログインで確認）。
- **CSP**: piccoma のドキュメント応答に CSP ヘッダ/meta とも無し（外部 fetch はブロックされない）。v1 は外部通信自体が無いので影響なし。

### 規模（recon 実測）
`result_id=2`(ファンタジー) は `total_count: 19438` / `total_page: 648`（30件/ページ）。ジャンル1つで約1.9万件。
→ **全ページ一括取得は非現実的かつ piccoma への負荷として不適切**。設計要件:
- **スロットリング必須**: 逐次 or 低並列（例: 2〜3並列）+ 小さな間隔で取得し、取得済みページはメモリ/セッションにキャッシュ。一気に全件取得しない。
- **遅延・段階ロード**: フィルタ済みビューは段階的に埋める（必要分だけ先読み）。
- **N番目ジャンプは狙い撃ち**: `page = ceil(N/30)` を計算し当該ページ（+近傍）だけ取得。全件走査しない。

### UI モード（確定: ハイブリッド）
2モード構成に確定:
- **拡張モード（既定・非侵襲）**: piccoma の一覧グリッドをそのまま使い、各カードに ☆/⌕ と「最後に見た」印を重畳するだけ。
- **自前ビューモード**: 「全件ロード / 厳密フィルタ / N番目ジャンプ」を発動した時だけ、JSON API を段階取得して自前グリッドを描画。
  件数表示（例: 1-90 / 19438）・正確なフィルタ・正確な N番目ジャンプが可能。閉じると piccoma の表示に戻る。
design_gate の代表画面は、デザイン量の多い**自前ビューモード**を主対象にトークンで作る（拡張モードの重畳 ☆/⌕ も併せて示す）。

## データモデル（ローカル保存 + エクスポート形式）

ローカル（GM ストレージ）に保持する論理レコード。すべて `updated_at` を持ち、保存作品は削除伝播用の `deleted_at`(tombstone) も持つ。

- `saved_items[]`: `{ product_key, title, url, thumbnail_url, list_type:'favorite'|'read_later', created_at, updated_at, deleted_at }`。
  `(product_key, list_type)` で一意。
- `last_viewed{ genre_key: { product_key, title, url, viewed_at } }`: 一覧(genre)ごとに最後に開いた作品。
- `settings{ filters, external_search_templates[], ui }`: フィルタ既定、外部検索テンプレート、UI 設定。各 `updated_at` 付き。

エクスポート形式（1ファイル）:
```
{ "schema_version": 1, "exported_at": "<ISO8601>", "data": { "saved_items": [...], "last_viewed": {...}, "settings": {...} } }
```
インポート = **レコード単位 last-write-wins**（`updated_at` 比較）。保存作品の削除は tombstone で伝播。全置換ではなくマージ
（各デバイスの追加が消えない）。`schema_version` 不一致は移行 or 明示エラーで、決してクラッシュしない。

## インポート/エクスポートの転送（v1）

- **エクスポート**: ワンクリックで JSON をダウンロード（`GM_download` or Blob+anchor）。加えてクリップボードにもコピー可
  （iOS でファイル DL が扱いづらい場合の確実手段）。
- **インポート**: ファイル選択（`<input type=file>`, iOS は Files 経由で Nextcloud フォルダを選べる）or クリップボード貼り付け → マージ。
- **Nextcloud**: ユーザがエクスポートファイルを各デバイスの Nextcloud 共有フォルダに置く/取ることで転送。スクリプトは Nextcloud に
  直接アクセスしない（CORS/認証を持ち込まない）。
- **(phase 2・任意) 自動 WebDAV 同期**: スクリプトが Nextcloud の WebDAV へ直接 PUT/GET して自動化する案。ただしクロスオリジンのため
  `GM.xmlHttpRequest` + `@connect <nextcloud-host>` が必要で、iOS Userscripts のクロスオリジン対応の再確認が要る。v1 は手動ファイルで回避。

## スコープ OUT（v1 では作らない — 明示）

- **自前サーバ同期一式**（Hono/drizzle/Postgres、認証、Cloudflare Tunnel、CORS）→ phase 2 任意。
- **Nextcloud への自動 WebDAV 同期** → phase 2 任意（iOS クロスオリジン要再確認）。
- ネイティブ拡張 / App Store 配布 / ブックマークレット版（配信は userscript 単一に固定）。
- ピッコマ一覧ページ以外（作品詳細・ビューア・他系ページ）への機能注入。初期対象は `genre/product/list/*` のみ。`@match` はここに限定。
- 複数ユーザ / 共有 / 権限管理。利用者は本人1人前提。
- ピッコマのコンテンツ取得・スクレイピング・再配布。DOM/API を読むのは表示補助のためのみ。
- 「最後に読んだ位置（話数）」の同期。v1 は一覧上の「最後に開いた作品」までで、ビューア内進捗は扱わない。

## リスク（recon 実測 2026-07-17 で大半を解消 / 脱サーバ化でさらに縮小）

| ID | 事項 | 状態 |
|---|---|---|
| R1 | 一覧のロード方式 | **解消**: 同一オリジン JSON API `next_page/list?...&page_id=N`。`total_page`/`total_count` 既知、末尾は空配列 |
| R2 | 媒体判別 | **解消**: 作品 JSON の `is_novel`/`is_smartoon`（漫画=両 0）。`is_appOnly` 等も利用可 |
| R3 | 作品の安定キー | **解消**: JSON の数値 `id`（= `/web/product/{id}`）を `product_key` に採用 |
| R4 | piccoma の CSP | **解消**: CSP 無し。かつ v1 は外部通信が無いので影響なし |
| R5 | iOS の GM.xmlHttpRequest | **v1 では不要**: 手動ファイル共有のため外部通信なし。phase 2 の自動 WebDAV を採る時のみ再浮上 |
| R6 | mixed-content | **N/A（v1）**: サーバを持たない |
| R7 | 一覧のログイン要否 | **解消**: 未ログインで一覧・API 取得可 |
| R9 | ピッコマ DOM/API 仕様変更 | **残**: セレクタ/エンドポイントを1箇所に集約し、壊れたら機能を無効化してページ本来の動作を邪魔しない（graceful degradation） |

## 前提（ユーザ側で用意）

- 各デバイスにユーザスクリプトマネージャ（Chrome/Brave=Tampermonkey or Violentmonkey、mac/iOS Safari=Userscripts by quoid）。
- デバイス間共有を使う場合、エクスポートファイルを配布する手段（本人は Nextcloud を使用予定。iOS は Files アプリ経由で選択）。

## 制約 / 方針

- UI はデザイントークン経由の色のみ、ハードコード hex 禁止、UI・ソースに絵文字禁止（lint 強制）。
- ピッコマの DOM/API 変更に強くする: セレクタ・エンドポイント・作品フラグ参照は1箇所に集約し、壊れたら機能を無効化して
  ページ本来の動作を邪魔しない（graceful degradation）。
- piccoma への礼儀: 一覧 API はスロットリング + キャッシュ。全件一括取得や高頻度連打をしない。
- 生成物（コード/コメント/ドキュメント/コミット/UIコピー）は日本語（CLAUDE.md > Language）。

## テスト用フィクスチャ
`tests/fixtures/next_page_list_sample.json`（公開カタログデータ、個人情報なし）は criteria/build 段階で下記から再現取得して
tracked にする（ログイン不要なので単純取得で可）: `GET /web/next_page/list?result_id=2&list_type=G&sort_type=K&page_id=1`。
生キャプチャは `state/`（gitignore 済み）へ。
