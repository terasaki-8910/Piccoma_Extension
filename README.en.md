<div align="right">

[![日本語](https://img.shields.io/badge/lang-日本語-2b7489?style=flat-square)](./README.md)

</div>

# Pikkoma Extension

A single userscript that makes the genre and theme lists on the manga site Piccoma (https://piccoma.com/web/) easier to browse, via medium filtering, saving titles, position jumps, external search, and JSON sync. It targets `https://piccoma.com/web/genre/product/list/*` (all genres) and `https://piccoma.com/web/theme/product/list/*` (theme lists).

Everything runs locally. There is no server; cross-device sharing is done through exported/imported JSON files that the user distributes to each device (e.g. via Nextcloud).

## Requirements

For users:

- A userscript manager per browser
  - Chrome / Brave (mac / Windows): Tampermonkey or Violentmonkey
  - Safari (mac / iPad / iPhone): Userscripts by quoid
- (Only if using cross-device sharing) A way to distribute the export file. The maintainer uses Nextcloud; on iOS the file can be picked through the Files app.

For development / build:

- Node + pnpm (TypeScript / vite / vite-plugin-monkey / Preact + Shadow DOM)

## Install

For users:

1. Install the distributed single `.user.js` into your userscript manager.
2. It targets `https://piccoma.com/web/genre/product/list/*` and `https://piccoma.com/web/theme/product/list/*` only. It does not run on other Piccoma pages (product detail, viewer, ranking, etc.).

For developers (build from source):

- `pnpm build` — build a single `.user.js` (`dist/*.user.js`) with vite + vite-plugin-monkey. The metadata banner is generated automatically.
- `pnpm test` — vitest (unit + import/export).
- `pnpm test:e2e` — Playwright (E2E of the injected UI against DOM fixtures, independent of the live site).
- `pnpm lint` — eslint (custom config: no-emoji + design-tokens-only + jsx-a11y).

During development the vite-plugin-monkey HMR is available.

## Usage

Opening a genre list mounts a floating panel (launch button) plus overlay UI on each card.

1. **Medium filter** — classify each title as Novel / Webtoon / Manga and toggle showing or excluding each. There is also an option to exclude app-only titles (not readable on the web).
2. **Last viewed title** — record the title opened from a list, then on the next visit to that list highlight and jump to that card.
3. **Saved titles** — save into two local lists, Favorites / Read later. Use the star button (☆) on a card to add or remove, and list/revisit them from the panel.
4. **Position jump / auto-load** — move to the top / bottom / Nth item. Rather than relying on Piccoma's infinite scroll, it incrementally fetches the same-origin JSON list API to reach the end of the list. An Nth-item jump targets the specific page directly.
5. **Bridge to external search** — from the search button (⌕) on each card, send the title to a search on a site outside Piccoma. Targets are a list of URL templates that substitute `{title}`, which the user adds/edits (a single Google entry is the default).
6. **Import / export** — write out and read back the saved titles, last-viewed data, and settings (filter defaults, external-search templates, UI) as a single JSON. Export supports both file download and clipboard copy; import supports both file selection and clipboard paste (to give a reliable path on iOS). Import is a per-record last-write-wins merge that keeps additions from both devices (never a full replace). Distributing the file itself to each device is done by the user via Nextcloud etc. (the script never accesses Nextcloud directly).

### UI modes (hybrid, two modes)

- **Extension mode (default, non-invasive)** — reuse Piccoma's own list grid and only overlay ☆/⌕ and the "last viewed" mark on each card.
- **Custom view mode** — only when "load all / strict filter / Nth-item jump" is triggered, incrementally fetch the JSON API and render a custom grid. Enables a count display (e.g. 1-90 / 19438), accurate filtering, and accurate Nth-item jumps. Closing it returns to Piccoma's view.

## Output and behavior

- Emits a single `.user.js`. Its metadata block contains `@name` / `@version` / `@match https://piccoma.com/web/genre/product/list/*` / `@match https://piccoma.com/web/theme/product/list/*` / `@grant` (storage / download / clipboard etc.) / `@run-at document-idle`. `@match` is limited to genre/theme `product/list/*` and does not match the whole site or product-viewer/ranking URLs.
- Data is stored locally (`GM.setValue`/`GM.getValue`, with a localStorage fallback). v1 has no server and performs no external communication.
- Export JSON format:

  ```json
  { "schema_version": 1, "exported_at": "<ISO8601>", "data": { "saved_items": [], "last_viewed": {}, "settings": {} } }
  ```

  Import is a per-record last-write-wins by `updated_at`. Deletion of a saved title propagates via a tombstone (`deleted_at`). A `schema_version` mismatch is handled by migration or an explicit error, never a crash.
- As a courtesy to Piccoma, the list API is fetched with throttling + caching; it never fetches everything at once or hammers the endpoint. A single genre reaches roughly 19k titles (e.g. Fantasy `total_count: 19438` / `total_page: 648`), so it loads incrementally.
- Robustness: selectors, endpoints, and product-flag references are centralized in one place; if a Piccoma-side change breaks them, the feature is disabled so it does not interfere with the page's own behavior (graceful degradation).

## Constraints / Out of scope (v1)

Constraints:

- UI colors only via design tokens. No hardcoded hex. No emoji in UI or source (lint-enforced).
- Assumes a single user (the maintainer).
- Generated artifacts (code / comments / docs / commits / UI copy) default to Japanese.

Explicitly out of scope (not built in v1):

- A full self-hosted sync stack (Hono/drizzle/Postgres, auth, Cloudflare Tunnel, CORS) → optional in phase 2.
- Automatic WebDAV sync to Nextcloud → optional in phase 2 (iOS cross-origin needs re-confirmation).
- Native extension / App Store distribution / bookmarklet variant (distribution is fixed to a single userscript).
- Injecting features into any Piccoma page other than the genre list (product detail, viewer, other pages).
- Multiple users / sharing / permission management.
- Fetching, scraping, or redistributing Piccoma content (DOM/API is read only to assist display).
- Syncing the "last read position (chapter)" (v1 only tracks the "last opened title" in a list).

## Developed via the gated pipeline

This README is generated from SPEC.md (not hand-authored). The project advances through gated stages.

- Re-run from a stage: `sh scripts/run.sh from <stage>`
- Watch it run in the TUI: `INTERACTIVE=1 sh scripts/run.sh from <stage>`
- Pass/fail criteria are in `ACCEPTANCE.md`; the stage definitions are in `pipeline.yaml`.
