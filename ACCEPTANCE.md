# ACCEPTANCE — Pikkoma Extension

各項目は pass/fail で、テストか lint で機械判定できる。実サイト依存で決定論にできない部分だけを
末尾の「人手の統合スモーク」に分離する（本人の global process 方針: 機械判定を優先、人手ゲートは
真の判断点のみ）。

## A. ビルド / メタデータ（機械）

- A1. `pnpm build` が成功し、単一 `.user.js` を1つ出力する。
- A2. 出力の userscript メタブロックに以下が存在: `@name`, `@version`, `@match https://piccoma.com/web/genre/product/list/*`, `@grant`（使用 GM API 分）, `@connect <api-domain>`, `@run-at document-idle`。
      → メタブロックを parse して各キー存在をアサートするテストが green。
- A3. `@match` は `genre/product/list/*` に限定され、`piccoma.com` 全体や作品ビューアURLに一致しない（過剰注入防止）。パターンマッチのユニットテストが green。

## B. Lint（機械 / CLAUDE.md 必須ルール）

- B1. `pnpm lint` が exit 0。
- B2. no-emoji: ソース・UI 文字列に絵文字が1つも無い（カスタムルール）。故意に絵文字を混ぜた
      フィクスチャで**検出される**ことをメタテストで確認。
- B3. design-tokens-only: トークン定義ファイル以外に生の色（hex/rgb/hsl リテラル）が無い。
      違反フィクスチャで検出されることをメタテストで確認。
- B4. a11y: 注入UIの JSX に jsx-a11y 違反が無い（インタラクティブ要素にアクセシブル名、
      role/label 整合）。

## C. コアロジック・ユニット（機械 / フィクスチャ）

- C1. 媒体フィルタ: 一覧 API の作品オブジェクト配列（`is_novel`/`is_smartoon` フラグ付き）を入力に、
      選択媒体のみ残す純関数がケース網羅で green（ノベル/Webtoon/漫画 の全 on/off 組合せ、
      `is_appOnly` 除外オプションを含む）。
- C2. 外部検索テンプレート: `{title}` を含むテンプレートに、記号・日本語・空白・`&`/`#`/`/` を含む
      タイトルを渡すと正しく URL エンコードされた URL を返す。
- C3. 同期マージ: 2レコード集合の last-write-wins マージが `updated_at` で解決し、tombstone
      (`deleted_at`) を削除として正しく伝播する（新しい削除が古い更新に勝つ/古い削除が新しい更新に負ける両ケース）。
- C4. 保存トグル: お気に入り/後で読む の add→remove→re-add が冪等で、状態と `updated_at` が整合。
- C5. `product_key` 抽出: 一覧 API の作品 `id`（数値）、および `/web/product/{id}` URL から、同一作品で
      常に同一の `product_key` を決定論的に得る（フィクスチャ `next_page_list_sample.json` で検証）。
- C6. トークン保存: GM.* 利用可否のスタブ両方で保存/取得/失効が動く（localStorage フォールバック含む）。

## D. バックエンド契約（機械 / テスト用一時 Postgres）

- D1. drizzle マイグレーションがクリーン DB に対して成功し、想定スキーマを作る。
- D2. 認証: 正しい username/password で login がトークンを返す。誤資格情報は 401。
- D3. 認可: トークン無し/不正での保護ルート（saved_items/last_viewed/settings の read/write）は 401。
- D4. CRUD: saved_items の作成/更新/削除(tombstone)/一覧が期待どおり。`(user_id, product_key, list_type)`
      一意制約が効く。
- D5. CORS: プリフライト(OPTIONS)と実レスポンスに piccoma オリジンを許す `Access-Control-Allow-Origin`
      と `Authorization` 許可ヘッダが付く（同期の第一手段 fetch を成立させる前提）。
- D6. 差分同期: `updated_at` 以降の変更のみ返す pull エンドポイントが境界含めて正しい集合を返す。

## E. 注入UI E2E（機械 / **DOM フィクスチャ**に対して、実サイト非依存）

`tests/fixtures/` に置いた piccoma 一覧の DOM スナップショットに対し Playwright で:

- E1. パネル/起動ボタンがマウントされ、キーボードで開閉できる。
- E2. 媒体トグルでフィルタすると、対象媒体のカードだけが hidden になる（DOM 実測）。
- E3. カードの ☆ で保存すると一覧に反映され、リロード相当（storage 再読込）で復元される。
- E4. 「最下部へ」で最終アイテムまでスクロール位置が移動（フィクスチャの自動ロードはモック）。
- E5. カードの ⌕ が、設定テンプレートから生成した検索 URL を新規タブ相当で開こうとする（呼び出しを spy で検証）。
- E6. セレクタ破損時（フィクスチャからマーカーを除去）に例外を投げず機能を無効化し、ページDOMを改変しない。

## F. 人手の統合スモーク（実サイト依存 — 機械判定できない、integration_accept で本人確認）

以下は第三者サイトの実挙動依存のため自動 pass/fail にせず、統合受け入れ時の目視スモークとする
（R1–R7 は recon で確定済み。ここは実装が実サイトで動くことの最終確認）:

- F1. 実 piccoma で `next_page/list` API 駆動の自動ロードが `total_page` 末尾まで到達する。
- F2. 実 piccoma で3媒体（`is_novel`/`is_smartoon`/漫画）が正しく判別・除外される。
- F3. 実機 iOS Safari (Userscripts) で同期（login→pull→push）が標準 fetch で成立する（R8 の最終確認）。
- F4. 6環境（mac Safari/Brave, Win Chrome/Brave, iPad Safari, iPhone Safari）でパネルが崩れず操作可能。

これらは integration_accept ゲートでの目視確認とし、機械ゲート（A–E）とは分離する。
