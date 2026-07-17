import { test, expect } from '@playwright/test';
import { mockSite, bootOnGenrePage, spyWindowOpen, openedUrls, makeProducts } from './helpers';

// E4: 「最下部へ」でピッコマ本体グリッドへ最終アイテムまで注入される（API はモック、total_page 末尾で停止）。
test('E4: 最下部へ で最終アイテムまで到達し、末尾を越えて要求しない', async ({ page }) => {
  const products = makeProducts(90); // id 500000..500089、30/ページ = 3ページ
  await mockSite(page, { products, perPage: 30, totalCount: 90 });

  const requestedPages: number[] = [];
  page.on('request', (r) => {
    const url = r.url();
    if (url.includes('/web/next_page/list')) {
      requestedPages.push(Number(new URL(url).searchParams.get('page_id')));
    }
  });

  await bootOnGenrePage(page);
  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-jump-bottom').click();

  await expect(page.locator('li[data-product-key="500089"]')).toBeAttached({ timeout: 10000 });
  expect(Math.max(...requestedPages)).toBeLessThanOrEqual(3); // total_page を越えない
});

// E5: カードの検索が、設定テンプレートから生成した検索 URL を新規タブ相当で開こうとする。
test('E5: カードの検索が検索テンプレートの URL を開こうとする', async ({ page }) => {
  const products = makeProducts(1); // 作品1
  await mockSite(page, { products, perPage: 30, totalCount: 1 });
  await spyWindowOpen(page);

  await bootOnGenrePage(page);
  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await page.keyboard.press('Escape'); // パネルを閉じる（フィクスチャは短くパネルとカードが重なるため。pk-launchはパネル表示中は隠れて押せない）
  await page.locator('li[data-product-key="500000"]').getByTestId('pk-card-search').click();

  const opened = await openedUrls(page);
  expect(opened.length).toBeGreaterThan(0);
  const u = new URL(opened[0]);
  expect(u.searchParams.get('q')).toBe('作品1'); // 既定 Google テンプレにタイトルがエンコードされて入る
});
