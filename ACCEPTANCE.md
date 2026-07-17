# ACCEPTANCE — Pikkoma Extension

各項目は pass/fail で、テストか lint で機械判定できる。実サイト依存で決定論にできない部分だけを末尾の
「人手の統合スモーク」に分離する（本人の global process 方針: 機械判定を優先、人手ゲートは真の判断点のみ）。
v1 はサーバを持たない（ローカル完結 + JSON インポート/エクスポート）ため、バックエンド契約の項目は無い。

## A. ビルド / メタデータ（機械）

- A1. `pnpm build` が成功し、単一 `.user.js` を1つ出力する。
- A2. 出力の userscript メタブロックに以下が存在: `@name`, `@version`, `@match https://piccoma.com/web/genre/product/list/*`,
      `@grant`（使用 GM API 分: storage / download / clipboard 等）, `@run-at document-idle`。
      → メタブロックを parse して各キー存在をアサートするテストが green。（v1 は外部通信が無いので `@connect` は不要。）
- A3. `@match` は `genre/product/list/*` に限定され、`piccoma.com` 全体や作品ビューアURLに一致しない。パターンマッチのユニットテストが green。

## B. Lint（機械 / CLAUDE.md 必須ルール）

- B1. `pnpm lint` が exit 0。
- B2. no-emoji: ソース・UI 文字列に絵文字が1つも無い。故意に絵文字を混ぜたフィクスチャで**検出される**ことをメタテストで確認。
- B3. design-tokens-only: トークン定義ファイル以外に生の色（hex/rgb/hsl リテラル）が無い。違反フィクスチャで検出されることをメタテストで確認。
- B4. a11y: 注入UIの JSX に jsx-a11y 違反が無い（インタラクティブ要素にアクセシブル名、role/label 整合）。

## C. コアロジック・ユニット（機械 / フィクスチャ）

- C1. 媒体フィルタ: 一覧 API の作品オブジェクト配列（`is_novel`/`is_smartoon` フラグ付き）を入力に、選択媒体のみ残す純関数が
      ケース網羅で green（ノベル/Webtoon/漫画 の全 on/off 組合せ、`is_appOnly` 除外オプションを含む）。
- C2. 外部検索テンプレート: `{title}` を含むテンプレートに、記号・日本語・空白・`&`/`#`/`/` を含むタイトルを渡すと正しく
      URL エンコードされた URL を返す。ユーザ追加テンプレート（複数）を保持・適用できる。
- C3. `product_key` 抽出: 一覧 API の作品 `id`、および `/web/product/{id}` URL から、同一作品で常に同一の `product_key` を
      決定論的に得る（フィクスチャ `next_page_list_sample.json` で検証）。
- C4. 保存トグル: お気に入り/後で読む の add→remove→re-add が冪等で、状態と `updated_at` が整合。
- C5. ページング計算: `total_count`/30 から `total_page` を、N番目から該当 `page_id`(`ceil(N/30)`) を正しく算出。境界（N=1,30,31,total）を含む。
- C6. スロットラー: 低並列 + 間隔でページ取得し、取得済みページをキャッシュして重複 fetch しない（フェイク fetch で呼び出し回数を検証）。
- C7. ストレージ抽象: GM.* 利用可否のスタブ両方で保存/取得/削除が動く（localStorage フォールバック含む）。

## D. インポート/エクスポート（機械）

- D1. エクスポートは `schema_version` と `exported_at` を持つ**妥当な JSON** を生成する（`JSON.parse` 可、スキーマ検証 green）。
- D2. ラウンドトリップ: 任意の状態を export → 別ストレージへ import すると、同一の論理状態（saved_items/last_viewed/settings）に復元される。
- D3. マージ: 2つの状態集合の import マージがレコード単位 last-write-wins（`updated_at`）で解決し、tombstone(`deleted_at`) を削除として
      正しく伝播する（新しい削除が古い更新に勝つ / 古い削除が新しい更新に負ける 両ケース）。全置換ではなくマージ（両側の追加が残る）。
- D4. 不正入力: 壊れた JSON / 未知の `schema_version` / 欠損フィールドの import は、例外でクラッシュせずエラーを返し既存状態を破壊しない。

## E. 注入UI E2E（機械 / **DOM フィクスチャ**に対して、実サイト非依存）

`tests/fixtures/` に置いた一覧 DOM + API JSON フィクスチャに対し Playwright（API はモック）で:

- E1. パネル/起動ボタンがマウントされ、キーボードで開閉できる。
- E2. 媒体トグルでフィルタすると、対象媒体の作品だけが表示から除外される。
- E3. カードの ☆ で保存すると一覧に反映され、ストレージ再読込で復元される。
- E4. 「最下部へ」で最終アイテムまで到達する（API はフィクスチャでモック、`total_page` 末尾で停止）。
- E5. カードの ⌕ が、設定テンプレートから生成した検索 URL を新規タブ相当で開こうとする（呼び出しを spy で検証）。
- E6. エクスポートでファイル DL（or クリップボード）に妥当 JSON が出力され、その JSON をインポートすると状態が更新される（UI 経路の往復）。
- E7. セレクタ/フラグ破損時（フィクスチャから該当キーを除去）に例外を投げず機能を無効化し、ページ DOM を改変しない。

## F. 人手の統合スモーク（実サイト依存 — 機械判定できない、integration_accept で本人確認）

以下は第三者サイトの実挙動依存のため自動 pass/fail にせず、統合受け入れ時の目視スモークとする（R1–R7 は recon で確定済み。
ここは実装が実サイトで動くことの最終確認）:

- F1. 実 piccoma で `next_page/list` API 駆動の自動ロードが `total_page` 末尾まで到達し、連打せずスロットリングされている。
- F2. 実 piccoma で3媒体（`is_novel`/`is_smartoon`/漫画）が正しく判別・除外される。
- F3. mac でエクスポート → Nextcloud 経由で iPad に配布 → インポートで保存作品・設定が復元される（デバイス間共有の実運用）。
- F4. 6環境（mac Safari/Brave, Win Chrome/Brave, iPad Safari, iPhone Safari）でパネルが崩れず操作可能。

これらは integration_accept ゲートでの目視確認とし、機械ゲート（A–E）とは分離する。
