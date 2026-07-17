# CRITERIA — 受け入れ基準の機械化状況（criteria 段階の成果物）

ACCEPTANCE.md の各項目を、どのテスト/lint が判定するかの対応表。**この段階では feature コードは書かない**。
機能テスト(A/C/D/E)は `src/`・ビルド未実装のため**赤**、lint インフラのメタテスト(B)は**緑**になる（ルール自体の検証のため）。

## 実行方法
```
pnpm install
pnpm test      # vitest: ユニット(C) + インポート/エクスポート(D) + ビルドメタ(A) + lint メタ(B)
pnpm lint      # eslint: no-emoji / design-tokens-only / jsx-a11y / no-unused(^_ 無視)
pnpm build     # vite + vite-plugin-monkey（単一 .user.js）— 現段階は未設定で失敗=赤
pnpm test:e2e  # Playwright(E): 事前に pnpm build が必要（dist/*.user.js を注入）
```

## 機械判定の対応表

| ACCEPTANCE | 判定手段 | 場所 | 現状 |
|---|---|---|---|
| A1 単一 .user.js 出力 | 実ビルド起動 + dist 検査 | tests/build/userscript-meta.test.ts | 赤（build 未設定） |
| A2 メタブロック必須キー | メタブロック parse | 同上 | 赤 |
| A3 @match 限定 | メタ parse + パターン単体 | 同上 / tests/unit/api.test.ts | 赤 |
| B1 lint exit 0 | `pnpm lint` | eslint.config.js（ゲート実行） | 緑（違反ソース無し） |
| B2 no-emoji 検出 | ESLint API メタテスト | tests/meta/lint-rules.test.ts | 緑 |
| B3 design-tokens-only 検出 | 同上 | 同上 | 緑 |
| B4 jsx-a11y | eslint 構成 + メタテスト(alt-text) | eslint.config.js / tests/meta/lint-rules.test.ts | 緑 |
| C1 媒体フィルタ | 純関数ユニット（全組合せ + appOnly） | tests/unit/media-filter.test.ts | 赤 |
| C2 外部検索テンプレ | URL エンコード + 複数テンプレ | tests/unit/external-search.test.ts | 赤 |
| C3 product_key | 実フィクスチャで id/URL 一致 | tests/unit/product-key.test.ts | 赤 |
| C4 保存トグル冪等 | add→remove→re-add | tests/unit/saved-items.test.ts | 赤 |
| C5 ページング計算 | 境界含む | tests/unit/paging.test.ts | 赤 |
| C6 スロットラー | 並列上限 + キャッシュ重複排除 | tests/unit/throttle.test.ts | 赤 |
| C7 ストレージ抽象 | GM / localStorage 両スタブ | tests/unit/storage.test.ts | 赤 |
| D1 妥当エクスポート | schema_version/exported_at | tests/unit/import-export.test.ts | 赤 |
| D2 ラウンドトリップ | export→import 復元 | 同上 | 赤 |
| D3 マージ(LWW+tombstone) | 4方向のケース | 同上 | 赤 |
| D4 不正入力耐性 | 壊れJSON/未知version/欠損 | 同上 | 赤 |
| E1..E7 注入UI E2E | Playwright + DOM/API フィクスチャ | tests/e2e/*.spec.ts | 赤（要ビルド） |

補助資料: `docs/build-contract.md`（build が実装する src/ の公開API）、`tests/fixtures/README.md`（フィクスチャ来歴 + testid 契約）。

## 人手ゲート（機械判定できない → integration_accept / design_gate で本人確認）

- **F1** 実 piccoma で `next_page/list` 駆動の末尾到達 + スロットリング（第三者実サイト依存）。
- **F2** 実 piccoma で3媒体の判別・除外（実データ依存）。
- **F3** mac→Nextcloud→iPad のデバイス間共有の実運用（外部ファイル転送・実機依存）。
- **F4** 6環境（mac Safari/Brave, Win Chrome/Brave, iPad/iPhone Safari）でのパネル崩れ・操作性（実機・実ブラウザ依存）。
- **デザイン方向 / トークン**（design_gate の一度きり人手承認）。色トークン確定後の **WCAG AA コントラスト**は
  トークン対が決まってから gate_ui(axe) で機械化可能だが、確定前は人手。**レスポンシブ表示**の視覚妥当性も F4/人手。

これらは機械ゲート（A–E）と分離し、integration_accept（および UI 方向は design_gate）で目視確認する。
