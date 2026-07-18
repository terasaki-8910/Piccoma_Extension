<div align="right">

[![English](https://img.shields.io/badge/lang-English-2b7489?style=flat-square)](./README.en.md)

</div>

# Pikkoma Extension

漫画サイト「ピッコマ」(https://piccoma.com/web/) のジャンル別/テーマ別一覧を、媒体フィルタ・作品保存・位置ジャンプ・外部検索・JSON 同期で快適にする単一ユーザスクリプト。対象は `https://piccoma.com/web/genre/product/list/*`（全ジャンル）と `https://piccoma.com/web/theme/product/list/*`（テーマ別一覧）。

すべてローカルで完結する。デバイス間共有はサーバを持たず、JSON のエクスポート/インポートファイルを（Nextcloud 等で）ユーザが各デバイスへ配る方式。

## 要件

利用者に必要なもの:

- 各ブラウザのユーザスクリプトマネージャ
  - Chrome / Brave（mac・Windows）: Tampermonkey または Violentmonkey
  - Safari（mac・iPad・iPhone）: Userscripts by quoid
- （デバイス間共有を使う場合のみ）エクスポートファイルを配布する手段。本人は Nextcloud を利用予定。iOS は Files アプリ経由でフォルダを選択できる。

開発・ビルドに必要なもの:

- Node + pnpm（TypeScript / vite / vite-plugin-monkey / Preact + Shadow DOM）

## インストール

利用者向け:

1. 配布された単一 `.user.js` をユーザスクリプトマネージャにインストールする。
2. 対象は `https://piccoma.com/web/genre/product/list/*` のみ。他のピッコマページ（作品詳細・ビューア等）では動作しない。

開発者向け（ソースからビルド）:

- `pnpm build` — vite + vite-plugin-monkey で単一 `.user.js`（`dist/*.user.js`）を出力。メタバナーは自動生成。
- `pnpm test` — vitest（ユニット + インポート/エクスポート）。
- `pnpm test:e2e` — Playwright（DOM フィクスチャに対する注入UIの E2E、実サイト非依存）。
- `pnpm lint` — eslint（no-emoji + design-tokens-only + jsx-a11y のカスタム構成）。

開発時は vite-plugin-monkey の HMR を利用できる。

## 使い方

一覧ページを開くとフローティングパネル（起動ボタン）と、各カードへの重畳UIがマウントされる。

1. **媒体フィルタ** — 各作品を ノベル / Webtoon / 漫画 に分類し、表示・除外をトグルする。アプリ限定作品（Web で読めないもの）の除外オプションも持つ。
2. **最後に見た作品** — 一覧から開いた作品を記録し、次回その一覧で該当カードを強調表示してそこへジャンプする。
3. **作品の保存** — お気に入り / 後で読む の2リストにローカル保存する。カード上の星ボタン（☆）で追加/解除し、パネルから一覧表示・再訪する。
4. **位置ジャンプ / 自動ロード** — 最上部 / 最下部 / N番目へ移動する。ピッコマの無限スクロールに頼らず、同一オリジンの JSON 一覧 API を段階取得して一覧末尾まで到達する。N番目ジャンプは該当ページを狙い撃ちする。
5. **外部検索への橋渡し** — 各カードの検索ボタン（⌕）から、作品タイトルでピッコマ外のサイトへ検索を飛ばす。検索先は `{title}` を差し込む URL テンプレート一覧で、ユーザが追加/編集する（既定は Google 1件）。
6. **インポート/エクスポート** — 保存作品・最後に見た・設定（フィルタ既定・外部検索テンプレート・UI）を1つの JSON に書き出し/取り込みする。エクスポートはファイルダウンロードとクリップボードコピーの両方、インポートはファイル選択とクリップボード貼り付けの両方に対応（iOS で確実な手段を用意）。取り込みはレコード単位の last-write-wins マージで、両デバイスの追加を保持する（全置換しない）。ファイル自体の各デバイスへの配布は Nextcloud 等でユーザが行う（スクリプトは Nextcloud に直接アクセスしない）。

### UI モード（ハイブリッド2モード）

- **拡張モード（既定・非侵襲）** — ピッコマの一覧グリッドをそのまま使い、各カードに ☆/⌕ と「最後に見た」印を重畳するだけ。
- **自前ビューモード** — 「全件ロード / 厳密フィルタ / N番目ジャンプ」を発動したときだけ、JSON API を段階取得して自前グリッドを描画する。件数表示（例: 1-90 / 19438）・正確なフィルタ・正確な N番目ジャンプが可能。閉じるとピッコマの表示に戻る。

## 出力と挙動

- 単一 `.user.js` を1つ出力する。メタブロックに `@name` / `@version` / `@match https://piccoma.com/web/genre/product/list/*` / `@grant`（storage / download / clipboard 等）/ `@run-at document-idle` を持つ。`@match` は `genre/product/list/*` に限定され、サイト全体や作品ビューアURLには一致しない。
- データはローカル保存（`GM.setValue`/`GM.getValue`、localStorage フォールバック）。v1 はサーバを持たず、外部通信も行わない。
- エクスポート JSON 形式:

  ```json
  { "schema_version": 1, "exported_at": "<ISO8601>", "data": { "saved_items": [], "last_viewed": {}, "settings": {} } }
  ```

  インポートは `updated_at` 比較のレコード単位 last-write-wins。保存作品の削除は tombstone（`deleted_at`）で伝播する。`schema_version` 不一致は移行または明示エラーで、決してクラッシュしない。
- ピッコマへの配慮として、一覧 API はスロットリング + キャッシュで取得し、全件一括取得や高頻度連打をしない。1ジャンルは約1.9万件（例: ファンタジー `total_count: 19438` / `total_page: 648`）に達するため段階ロードする。
- 堅牢性: セレクタ・エンドポイント・作品フラグ参照は1箇所に集約し、ピッコマ側の仕様変更で壊れたら機能を無効化してページ本来の動作を邪魔しない（graceful degradation）。

## 制約 / 対象外（v1）

制約:

- UI の色はデザイントークン経由のみ。ハードコード hex 禁止。UI・ソースに絵文字禁止（lint 強制）。
- 利用者は本人1人前提。
- 生成物（コード/コメント/ドキュメント/コミット/UIコピー）は日本語。

明示的にスコープ外（v1 では作らない）:

- 自前サーバ同期一式（Hono/drizzle/Postgres、認証、Cloudflare Tunnel、CORS）→ phase 2 任意。
- Nextcloud への自動 WebDAV 同期 → phase 2 任意（iOS クロスオリジン要再確認）。
- ネイティブ拡張 / App Store 配布 / ブックマークレット版（配信は userscript 単一に固定）。
- ピッコマ一覧ページ以外（作品詳細・ビューア・他系ページ）への機能注入。
- 複数ユーザ / 共有 / 権限管理。
- ピッコマのコンテンツ取得・スクレイピング・再配布（DOM/API を読むのは表示補助のためのみ）。
- 「最後に読んだ位置（話数）」の同期（v1 は一覧上の「最後に開いた作品」まで）。

## ゲート付きパイプラインでの開発

この README は SPEC.md から自動生成される（手書きしない）。プロジェクトはゲート付きの各段階を通して進める。

- 途中段階から再実行: `sh scripts/run.sh from <stage>`
- TUI で見ながら回す: `INTERACTIVE=1 sh scripts/run.sh from <stage>`
- 合否基準（pass/fail）は `ACCEPTANCE.md`、段階の定義は `pipeline.yaml` を参照。
