#!/usr/bin/env sh
# E2E (Playwright, ACCEPTANCE.md E1-E7) against DOM/API fixtures -- no real-site access.
# Rebuilds dist/*.user.js first: tests/e2e/helpers.ts injects the actual built script,
# so a stale dist/ would silently test old behavior.
set -e
if [ -f package.json ] && grep -q '"build"' package.json; then npm run --silent build; fi
npx playwright install --with-deps chromium >/dev/null 2>&1 \
  || npx playwright install chromium >/dev/null 2>&1 || true
npx playwright test
