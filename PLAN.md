# PLAN — Pikkoma Extension（feature 分解 / ビルド波）

criteria 段階の `docs/build-contract.md` が `src/` の公開 API を固定済み。本 PLAN はそれを最小の
feature 単位に分解し、依存関係で波（wave）に並べる。各 feature は該当ユニット/メタテストで機械判定する
（対応は `CRITERIA.md`）。実サイト依存の F1–F4 と注入UI E2E(E1–E7) は integration_accept で確認し、
どの単一 feature のゲートにも入れない（下記「integration_accept へ回す検証」）。

## 分解の原則
- 1 feature = 1 ソースモジュール = 1 テストファイル。ソース・テストとも disjoint、純関数/ファクトリで
  共有可変状態なし → 同一波内は並列ワークツリーで安全にビルドできる。
- `tsconfig`/`eslint.config.js`/`package.json` 等の committed 設定は read-only 依存（どの feature も変更しない）。
  build 段階は `tests/` を変更しない（テストは criteria で確定した契約）。
- 依存が main に全て commit 済みになった feature だけが「次の波」。依存が未 commit のものは PLAN 注記に留め、
  前段の波がマージされた後に plan を再実行して繰り上げる。

## 依存レイヤ（波）
| 波 | feature | 依存（同リポ内） |
|---|---|---|
| 1（マージ済み） | core-api, core-media, core-search, core-product-key, core-saved, core-paging, core-loader, core-storage | なし（committed 設定のみ） |
| 2（マージ済み） | core-sync | core-saved（`SavedItem`）, core-search（`SearchTemplate`） |
| 3（マージ済み） | userscript-ui | 全 core + core-sync + design_gate トークン（`src/ui/tokens.css`） |

波1（core-* 8本）・波2（core-sync）・波3（userscript-ui）は全て main にマージ済み
（git log: `merge feature/core-sync` → `merge feature/userscript-ui` = HEAD `ca64bea`。
`src/core/*.ts` 9ファイル + `src/main.tsx` + `src/ui/**` + `vite.config.ts` + `src/ui/tokens.css` が
main に存在）。→ **PLAN の全 feature が main に commit 済みで、未ビルド feature は無い。**
よって今回の plan 再実行では `state/features.txt` を**空**にし、driver に「完成・停止」を通知する
（残るのは integration_accept での E2E E1–E7 と人手スモーク F1–F4 のみ。下記「integration_accept へ回す検証」）。

## 波1 feature（= state/features.txt、相互独立・並列可）
契約: `docs/build-contract.md`。各 feature は自分のテストファイルと自分の src だけをゲートする（state/gates/<feature>）。

| feature | src | test | ACCEPTANCE | 要点 |
|---|---|---|---|---|
| core-api | `src/core/api.ts` | `tests/unit/api.test.ts` | A3 | `INJECTION_MATCH`(=`@match`単一ソース)/`matchesGenreList`/`parseListParams`/`nextPageUrl`。作品ビューア・他ホストを弾く |
| core-media | `src/core/media.ts` | `tests/unit/media-filter.test.ts` | C1 | `classifyMedium`(novel優先)/`filterProducts`(show 3種 + excludeAppOnly) |
| core-search | `src/core/search.ts` | `tests/unit/external-search.test.ts` | C2 | `SearchTemplate`型 / `{title}`を`encodeURIComponent`で全置換 / 複数テンプレ |
| core-product-key | `src/core/product-key.ts` | `tests/unit/product-key.test.ts` | C3 | `productKeyFromItem`=`String(id)` / `productKeyFromUrl`(`/web/product/{id}`, 非該当 null) |
| core-saved | `src/core/saved.ts` | `tests/unit/saved-items.test.ts` | C4 | `SavedItem`/`ListType`型 / `toggleSaved`(墓石で冪等)/`activeSaved`/`isSaved` |
| core-paging | `src/core/paging.ts` | `tests/unit/paging.test.ts` | C5 | `PER_PAGE=30`/`totalPages`(ceil,0件=0)/`pageIdForIndex`(境界 1,30,31,total) |
| core-loader | `src/core/loader.ts` | `tests/unit/throttle.test.ts` | C6 | `createPageLoader`(低並列+間隔, キャッシュ, in-flight 合流)/`load`/`loadRange`/`has` |
| core-storage | `src/core/storage.ts` | `tests/unit/storage.test.ts` | C7 | `StorageBackend` / `createStorage`(GM優先→localStorage, JSON直列化, env DI)/`resolveBackend` |

独立性: 8 本とも別ソース・別テスト・純関数/ファクトリ（`createPageLoader`/`createStorage` は生成毎に閉じたクロージャ
状態を持つのみで、モジュール横断の共有可変状態を持たない）。`core-loader` は `core-paging` を import しない
（`fetchPage` を注入され pageId で引くだけ）ので独立。

## 波2 feature（波1マージ後に繰り上げ）
| feature | src | test | ACCEPTANCE | 依存 |
|---|---|---|---|---|
| core-sync | `src/core/sync.ts` | `tests/unit/import-export.test.ts` | D1–D4 | core-saved(`SavedItem`), core-search(`SearchTemplate`) |

`SCHEMA_VERSION`/`emptyState`/`exportState`/`parseImport`/`mergeState`/`importInto`。`AppState`/`Settings` が
`SavedItem[]`・`SearchTemplate[]` を型として使うため、型を再宣言せず `../core/saved`・`../core/search` から import する
（重複定義とドリフトを避ける）→ この 2 本が main に無い波1では買えない。マージは updated_at/viewed_at の
レコード単位 LWW、削除は tombstone(deleted_at) 伝播、不正入力は throw せず current 非破壊。
波2 ゲート = `tests/unit/import-export.test.ts` + `src/core/sync.ts` の単体 typecheck + lint。

## 波3 feature（波2マージ後 + 前提: 下記トークン commit 済み）
| feature | src | feature ゲート | integration | 依存 |
|---|---|---|---|---|
| userscript-ui | `src/main.tsx`(entry), `src/ui/**`(Preact+Shadow DOM), `vite.config.ts`, `src/ui/tokens.css`(design_gate 既存) | A1–A3 = `tests/build/userscript-meta.test.ts`（`pnpm build`→単一 `dist/*.user.js` を検査）+ 全 src typecheck + lint(a11y/no-emoji/tokens) | E1–E7 = `tests/e2e/*.spec.ts` | 全 core + core-sync + トークン |

注入UI と vite-plugin-monkey メタ/エントリは同一エントリ・同一ルートコンポーネントを共有し、どの E2E も
「パネルがマウントされ userscript 全体が動く」ことに依存する（panel/filter-save/load-search/import-export/
degradation は個別 spec だが全て完全な `dist/*.user.js` を注入して走る）。よって分割不能な 1 feature とし、
**波3 は単独 feature**（並列化しない）。testid 契約とモード（拡張/自前ビュー）は `tests/fixtures/README.md`・
`design_brief.md` に従う。`@match` は `core-api` の `INJECTION_MATCH` を単一ソースとして monkey 設定へ渡し A2/A3 と一致させる。

### 波3 の前提（plan 段階の注記 / plan ではまだ実装しない）
- design_gate 産物 `src/ui/tokens.css` は **main に commit 済み**（baseline `4961772`）。よって波3 のワークツリー
  （main から分岐）にトークンが含まれる前提は満たされている。もし UI 実装で TS 側トークン（`src/ui/tokens.ts`）が
  必要になった場合は、それも design_gate 産物として波3 着手前に main へ commit すること（現状 `tokens.ts` は無い）。
  波1・波2 は tokens に依存しないので影響なし。UI は生 hex を持たず `var(--pk-*)` のみ参照（design-tokens-only lint 強制）。

## integration_accept へ回す検証（どの単一 feature ゲートにも入れない）
- 注入UI E2E E1–E7（`tests/e2e/*.spec.ts`）: 完全な `dist/*.user.js` 必須の横断テスト。波3実装後、integration_accept で走らせる。
- 人手スモーク F1–F4（実 piccoma / Nextcloud 実運用 / 6環境実機）: `ACCEPTANCE.md` §F。機械判定しない。
- デザイン方向の一度きり承認は design_gate 済み。以降トークンは lint で固定。

## ゲート設計の根拠
単一 feature ワークツリーには兄弟 feature の src が無いため、`pnpm test`/`pnpm typecheck`(=`tsc -p`, include 全体)は
そこでは必ず赤になる。よって各ゲートは「自分のテストファイル」を `vitest run <file>` で、「自分の src」を
tsc へファイル指定（tsconfig の include を無視し当該ファイルの import グラフのみ検査）で回し、lint も自分の src に絞る。

## 波3後の再設計（波1〜3マージ後、実運用フィードバックにより実施 / このセッションで直接実施・波非適用）
Tampermonkey での実地確認で「自前ビューモード」がユーザーの想定（閲覧・動的ロードは piccoma 本体ページで行う）と
異なると判明し、加えて保存一覧の同期バグ・タイトル抽出の混入バグが発覚した。対応は以下（詳細は SPEC.md/
design_brief.md/ACCEPTANCE.md 更新箇所を参照）:
- `src/ui/App.tsx`/`state.ts`: 自前ビュー(`pk-grid`)を除去し、パネルは操作面のみに。
- `src/ui/store.ts`(新規): パネルと拡張モードが共有する単一の購読可能ストア(同期バグの根絶)。
- `src/ui/realGridLoader.ts`(新規): 全件ロード/最下部へ/タイトルジャンプを、piccoma 本体グリッドへ実カード
  (`<li><a>`)を注入する形で実装。フィルタも実DOMへ作用。
- `src/ui/extendedOverlay.ts`: タイトル抽出を `.PCOM-prdList_title span` に限定（販促文言混入バグ修正）、
  コピーバッジ追加、最後に見た記録をカードクリックへ移設。
- `src/ui/tokens.css`: アクセント色を piccoma 実測ブランド色(`rgb(244,207,45)`)へ更新。
- 機能境界を跨ぐ一体化した変更のため、build ステージ（worktree 並列）は使わずこのセッションで直接実装・
  `gate_all` で検証・コミットした。既存の波の枠組み（features.txt 等）には乗せていない。
