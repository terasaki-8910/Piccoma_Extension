import { test, expect } from '@playwright/test';
import { mockSite, bootOnGenrePage, distUserScript, makeProducts } from './helpers';

// E2: 媒体トグルでフィルタすると、対象媒体の作品だけがピッコマ本体グリッド上で表示から除外される。
test('E2: 媒体トグルで対象媒体が表示から除外される', async ({ page }) => {
  // card0=漫画 / card1=Webtoon / card2=ノベル
  const products = makeProducts(3, (i) =>
    i === 1 ? { is_smartoon: 1 } : i === 2 ? { is_novel: 1 } : {},
  );
  await mockSite(page, { products, perPage: 30, totalCount: 3 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await expect(page.locator('li[data-product-key]:visible')).toHaveCount(3);

  // Webtoon を除外 → 2件
  await page.getByTestId('pk-filter-webtoon').click();
  await expect(page.locator('li[data-product-key]:visible')).toHaveCount(2);

  // ノベルも除外 → 1件（漫画のみ）
  await page.getByTestId('pk-filter-novel').click();
  await expect(page.locator('li[data-product-key]:visible')).toHaveCount(1);
  await expect(page.locator('li[data-product-key]:visible').first()).toHaveAttribute(
    'data-product-key',
    '500000',
  );
});

// E3: 本体グリッド上のカードで star 保存すると保存一覧に反映され、ストレージ再読込で復元される。
test('E3: star 保存がリロード後も復元される', async ({ page }) => {
  const products = makeProducts(2);
  await mockSite(page, { products, perPage: 30, totalCount: 2 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await page.keyboard.press('Escape'); // パネルを閉じる（フィクスチャは短くパネルとカードが重なるため。pk-launchはパネル表示中は隠れて押せない）

  const firstCard = page.locator('li[data-product-key="500000"]');
  await firstCard.getByTestId('pk-card-star').click();
  await expect(firstCard.getByTestId('pk-card-star')).toHaveAttribute('aria-pressed', 'true');

  // リロード + 再注入（localStorage フォールバックに永続化されている想定）
  await page.reload();
  await page.addScriptTag({ content: distUserScript() });
  await page.getByTestId('pk-launch').click();

  await expect(page.getByTestId('pk-saved-list').getByTestId('pk-card')).toHaveCount(1);
});
