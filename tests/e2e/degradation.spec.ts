import { test, expect } from '@playwright/test';
import { mockSite, bootOnGenrePage, makeProducts } from './helpers';

// E7: セレクタ/フラグ破損時に例外を投げず機能を無効化し、ページ DOM を改変しない。
test('E7: 壊れた API JSON でも例外を投げず、ページ本来の DOM を改変しない', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));

  await mockSite(page, { brokenApi: true, products: [], totalCount: 30 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click().catch(() => undefined);
  await page.waitForTimeout(300);

  expect(pageErrors).toEqual([]);
  // piccoma 本来の DOM は無改変。
  await expect(page.locator('#piccoma-native-content')).toHaveAttribute('data-native', '1');
  await expect(page.locator('#piccoma-native-grid')).toBeAttached();
});

test('E7: 媒体フラグ(is_novel/is_smartoon)欠落でも例外を投げない', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));

  // フラグキーを除去した product（graceful degradation の対象）。
  const products = makeProducts(2).map((p) => {
    const { is_novel: _n, is_smartoon: _s, ...rest } = p as Record<string, unknown>;
    return rest;
  });
  await mockSite(page, { products, perPage: 30, totalCount: 2 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await page.waitForTimeout(300);

  expect(pageErrors).toEqual([]);
});
