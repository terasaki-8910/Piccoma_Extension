import { test, expect } from '@playwright/test';
import { mockSite, bootOnGenrePage, makeProducts } from './helpers';

// E6: エクスポートで妥当 JSON が出力され、その JSON をインポートすると状態が更新される（UI 経路の往復）。
test('E6: エクスポート出力が妥当 JSON、インポートでマージ更新される', async ({ page }) => {
  const products = makeProducts(2);
  await mockSite(page, { products, perPage: 30, totalCount: 2 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await page.keyboard.press('Escape'); // パネルを閉じる（フィクスチャは短くパネルとカードが重なるため。pk-launchはパネル表示中は隠れて押せない）

  // 1件保存してからエクスポート(⋮メニュー配下に集約されているので、まずメニューを開く)
  await page.locator('li[data-product-key="500000"]').getByTestId('pk-card-star').click();
  await page.getByTestId('pk-launch').click(); // パネルを再度開く
  await page.getByTestId('pk-data-menu-trigger').click();
  await page.getByTestId('pk-export').click();

  const output = page.getByTestId('pk-export-output');
  const asInput = await output.inputValue().catch(() => '');
  const text = asInput || (await output.textContent()) || '';
  const obj = JSON.parse(text);
  expect(obj.schema_version).toBe(1);
  expect(obj.data.saved_items.length).toBeGreaterThan(0);

  // 別デバイス由来の保存を含む JSON をインポート（レコード単位マージ）
  const incoming = JSON.stringify({
    schema_version: 1,
    exported_at: '2026-07-17T00:00:00Z',
    data: {
      saved_items: [
        {
          product_key: '999',
          list_type: 'favorite',
          title: '外部作品',
          url: 'https://piccoma.com/web/product/999',
          thumbnail_url: '//example.invalid/999',
          created_at: '2026-07-17T00:00:00Z',
          updated_at: '2026-07-18T00:00:00Z',
          deleted_at: null,
        },
      ],
      last_viewed: {},
      settings: {
        filters: { show: { novel: true, webtoon: true, manga: true }, excludeAppOnly: false, updated_at: '2026-07-17T00:00:00Z' },
        external_search_templates: { items: [{ id: 'g', name: 'Google', url: 'https://www.google.com/search?q={title}' }], updated_at: '2026-07-17T00:00:00Z' },
        ui: { updated_at: '2026-07-17T00:00:00Z' },
      },
    },
  });

  await page.getByTestId('pk-import-text-toggle').click(); // 「テキストから取り込み」を展開
  await page.getByTestId('pk-import-input').fill(incoming);
  await page.getByTestId('pk-import-apply').click();

  // 元の1件 + インポートの1件 = 2件（全置換ではなくマージ）
  await expect(page.getByTestId('pk-saved-list').getByTestId('pk-card')).toHaveCount(2);
});
