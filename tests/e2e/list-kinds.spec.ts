import { test, expect } from '@playwright/test';
import { mockSite, bootOnListPage, THEME_URL, makeProducts } from './helpers';

// ジャンル別一覧だけでなくテーマ別一覧でも同じ機能が動くことの回帰テスト(実サイトで
// next_page/list API・商品カード構造が同一と実測確認済み。違いは result_id の意味空間と
// API に渡す list_type=T のみ)。
test('テーマ別一覧でもパネル起動・媒体フィルタ・全件ロードが動き、list_type=T で取得する', async ({ page }) => {
  const products = makeProducts(2, (i) => (i === 1 ? { is_smartoon: 1 } : {}));
  await mockSite(page, { products, perPage: 30, totalCount: 2, url: THEME_URL });

  const requestedUrls: string[] = [];
  page.on('request', (req) => {
    if (req.url().includes('/web/next_page/list')) requestedUrls.push(req.url());
  });

  await bootOnListPage(page, THEME_URL);

  await page.getByTestId('pk-launch').click();
  await expect(page.getByTestId('pk-panel')).toBeVisible();

  await page.getByTestId('pk-load-all').click();
  await expect(page.locator('li[data-product-key="500000"]')).toHaveCount(1);
  await expect(page.locator('li[data-product-key="500001"]')).toHaveCount(1);

  // 媒体フィルタ(Webtoon除外)が効く。
  await page.getByTestId('pk-filter-webtoon').click();
  await expect(page.locator('li[data-product-key="500001"]')).toBeHidden();
  await expect(page.locator('li[data-product-key="500000"]')).toBeVisible();

  expect(requestedUrls.length).toBeGreaterThan(0);
  for (const url of requestedUrls) {
    const params = new URL(url).searchParams;
    expect(params.get('list_type')).toBe('T');
    expect(params.get('result_id')).toBe('1');
  }
});
