# Project: Pikkoma Extension (for particulary search)

## What this is
漫画サイトピッコマの漫画検索（https://piccoma.com/web/）を快適にする。現段階の対象は（https://piccoma.com/web/genre/product/list/2/K）特にピッコマはジャンルごとに分けられてはいるが、ページごとには分けられていない。なので、ジャンル（ファンタジー）で、例えば500作品目まで見て次の500作品目以降を探そうとしてもいちいちスクロールしないといけない。それは解決できないかもだけど、最後に読んだ漫画が表示されない。これが不便。あと、ノベルとWebtoonとタグなし（漫画）などに分かれており、特定の媒体を読みたい際に排除することが元のサイトでは不可能。これらを解決するユーザスクリプトを作成したい。なぜユーザスクリプトなのかというと、macのsafari,brave、windowsのchrome,brave、ipadのsafari、iphoneのsafariで使いたいからである。それらを満たせるなら、ユーザスクリプトに限らなくてOK。具体的な案はこれから決めていきたいが、特定の位置へのジャンプや、最下部へのジャンプ、読み込み上限の突破や、読みたい漫画の保存とか...欲を言えば、各デバイスとのデータの共有。もし、サイトの挙動を確認したい時などはplaywrightなどを使用してほしい。. Scope in SPEC.md; pass/fail criteria in ACCEPTANCE.md.

## Workflow
Driven by scripts/run.sh through gated stages (see pipeline.yaml). Do NOT skip gates.
Intake proposes per-project tools (MCP/plugins/skills): Claude proposes, I approve, I
run state/init-tools.sh myself. Never auto-install or enable tools.

## Language
Generated artifacts (code, comments, docs, commit messages, UI copy) default to 日本語.
Change here to override per project. The language I chat in is separate and unaffected.

## Commands
- Tests: `pnpm test`      (vitest: ユニット + インポート/エクスポート) / `pnpm test:e2e` (Playwright: DOM フィクスチャ)
- Lint:  `pnpm lint`      (eslint: no-emoji + design-tokens-only + jsx-a11y のカスタム構成)
- Build: `pnpm build`     (vite + vite-plugin-monkey → 単一 dist/*.user.js)

## UI rules
IMPORTANT: colors ONLY via design tokens; never hardcode hex. No emoji in UI or source.
Shared personal UI direction: @~/.claude/rules/ui.md

## Stack recipes
If the chosen stack matches a doc under docs/recipes/ (e.g. docs/recipes/
tauri-desktop-app.md for a Tauri + pnpm desktop app), read it during intake/design and
follow its documented patterns/gotchas -- each one there cost real debugging time on a
prior project, not guessed in advance. If personal shared-infrastructure notes exist at
~/.claude/rules/infra.md (e.g. a self-hosted DB server reused across projects), check
there too -- it stays out of this repo, never committed, since this template is public.

## Do not touch
state/ (runtime), design tokens (change only via the design gate), auto-generated files.

## Git
Local only by default; do NOT push unless asked. Feature branches merge to main with --no-ff.
