import { test, expect } from '@playwright/test';
import { mockSite, bootOnGenrePage, spyClipboard, copiedTexts, makeProducts } from './helpers';

// タイトルジャンプ: 番号ではなくタイトルの部分一致で最初に見つかった作品まで実グリッドへ注入しつつ
// スクロールする（「N番目」は覚えていないタイトルを名前で探したいという実意図を満たさなかったため置換）。
test('タイトルジャンプ: 該当作品まで実グリッドに注入されビューポートに入る', async ({ page }) => {
  const products = makeProducts(40, (i) => (i === 35 ? { title: 'お目当てのタイトル' } : {})); // 2ページ目に配置
  await mockSite(page, { products, perPage: 30, totalCount: 40 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-jump-title-input').fill('お目当て');
  await page.getByTestId('pk-jump-title').click();

  const target = page.locator('li[data-product-key="500035"]');
  await expect(target).toBeAttached({ timeout: 10000 });
  await expect(target).toBeInViewport();
});

// 保存一覧の即時同期: 本体グリッド(extendedOverlay)の star 操作が、リロードせずパネルの保存一覧に
// 反映される（実運用で発覚したバグ: 別々の storage 読み書きパスが同期していなかった）。
test('本体グリッドの星操作がリロードせず保存一覧へ即時反映される', async ({ page }) => {
  const products = makeProducts(1);
  await mockSite(page, { products, perPage: 30, totalCount: 1 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await expect(page.getByTestId('pk-saved-list')).toContainText('保存した作品はまだありません');
  await page.keyboard.press('Escape'); // パネルを閉じる（フィクスチャは短くパネルとカードが重なるため。pk-launchはパネル表示中は隠れて押せない）

  await page.locator('li[data-product-key="500000"]').getByTestId('pk-card-star').click();

  // パネルを開き直しても(=usePikkomaState を再マウントしても)反映されている = store.ts で同期している証拠。
  await page.getByTestId('pk-launch').click();
  await expect(page.getByTestId('pk-saved-list').getByTestId('pk-card')).toHaveCount(1);
});

// コピー機能: 実運用で発覚したバグ（タイトルに販促文言「3巻分無料」が混入）の回帰テスト。
// .PCOM-prdList_title span のみを読み、隣接する .PCOM-prdList_campaign は含めない。
test('コピーアイコンで販促文言を含まない正しいタイトルがクリップボードへ入る', async ({ page }) => {
  const products = makeProducts(1, () => ({ title: '育ちの魔王城', cpn_text: '3巻分無料' }));
  await mockSite(page, { products, perPage: 30, totalCount: 1 });
  await spyClipboard(page);
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await page.locator('li[data-product-key="500000"]').getByTestId('pk-card-copy').click();

  expect(await copiedTexts(page)).toEqual(['育ちの魔王城']);
});

// インポート: 貼り付けだけでなく、ファイル選択でも取り込める。
test('インポートはファイル選択でも取り込める', async ({ page }) => {
  await mockSite(page, { products: [], perPage: 30, totalCount: 0 });
  await bootOnGenrePage(page);
  await page.getByTestId('pk-launch').click();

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
          thumbnail_url: '',
          created_at: '2026-07-17T00:00:00Z',
          updated_at: '2026-07-17T00:00:00Z',
          deleted_at: null,
        },
      ],
      last_viewed: {},
      settings: {
        filters: { show: { novel: true, webtoon: true, manga: true }, excludeAppOnly: false, updated_at: '2026-07-17T00:00:00Z' },
        external_search_templates: {
          items: [{ id: 'g', name: 'Google', url: 'https://www.google.com/search?q={title}' }],
          updated_at: '2026-07-17T00:00:00Z',
        },
        ui: { updated_at: '2026-07-17T00:00:00Z' },
      },
    },
  });

  await page.getByTestId('pk-import-file-input').setInputFiles({
    name: 'import.json',
    mimeType: 'application/json',
    buffer: Buffer.from(incoming),
  });

  await expect(page.getByTestId('pk-saved-list').getByTestId('pk-card')).toHaveCount(1);
});
