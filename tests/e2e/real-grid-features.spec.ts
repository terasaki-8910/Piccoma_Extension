import { test, expect } from '@playwright/test';
import { mockSite, bootOnGenrePage, distUserScript, spyClipboard, copiedTexts, makeProducts } from './helpers';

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
  await page.getByTestId('pk-data-menu-trigger').click(); // ⋮メニューを開く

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

// フィルタの抜け穴修正の回帰テスト: ピッコマ純正の無限スクロールで増えたカード(=当拡張が一切
// 関与していない、生の <li><a> がDOMに直接現れるケース)にも、DOM順から page_id を逆算して
// 分類・フィルタが効くことを確認する。
test('ピッコマ純正ロード相当の未分類カードにもフィルタが効く', async ({ page }) => {
  const products = makeProducts(31, (i) => (i === 30 ? { is_novel: 1 } : {})); // 31番目だけノベル
  await mockSite(page, { products, perPage: 30, totalCount: 31 });
  await page.goto('https://piccoma.com/web/genre/product/list/2/K');
  // 31件ぶんの生カード(当拡張の injectProducts を経由しない)を先に直接 DOM へ挿入し、
  // その後にスクリプトを注入する(=ピッコマが先にレンダリング済みの状態を模す)。
  await page.evaluate((items) => {
    const ul = document.querySelector('.PCOM-prdTile ul');
    if (!ul) throw new Error('grid not found');
    for (const item of items as Array<{ id: number; title: string }>) {
      const li = document.createElement('li');
      li.setAttribute('data-product-key', String(item.id)); // テストのロケータ用(実サイトの生カードには無い)
      const a = document.createElement('a');
      a.href = `/web/product/${item.id}`;
      const titleWrap = document.createElement('div');
      titleWrap.className = 'PCOM-prdList_title';
      const span = document.createElement('span');
      span.textContent = item.title;
      titleWrap.appendChild(span);
      a.appendChild(titleWrap);
      li.appendChild(a);
      ul.appendChild(li);
    }
  }, products.map((p) => ({ id: p.id, title: p.title })));
  await page.addScriptTag({ content: distUserScript() });

  const novelCard = page.locator('li[data-product-key="500030"]');
  const mangaCard = page.locator('li[data-product-key="500000"]');
  // 分類が完了するまでは安全側(非表示)。分類後、既定(全媒体表示)では両方見える。
  await expect(novelCard).toBeVisible({ timeout: 10000 });
  await expect(mangaCard).toBeVisible();

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-filter-novel').click(); // ノベルを除外

  await expect(novelCard).toBeHidden();
  await expect(mangaCard).toBeVisible();
});

// Webtoon等が完全には除外されない不具合の回帰テスト: ピッコマ純正の無限スクロールが、当拡張が
// 既に分類済みの商品を「別の(重複)DOM要素」として再度差し込むケースを模す。以前は
// classification マップに商品キーが載っている、という理由だけで2つ目の要素への
// data-pk-medium 付与がスキップされ、その要素だけがフィルタを無視して表示され続けていた。
test('分類済み商品の重複DOM要素にもフィルタが効く(ピッコマ純正ロードの再挿入を模す)', async ({ page }) => {
  const products = makeProducts(1, () => ({ is_smartoon: 1 })); // Webtoon 1件
  await mockSite(page, { products, perPage: 30, totalCount: 1 });
  await page.goto('https://piccoma.com/web/genre/product/list/2/K');
  // ピッコマがサーバレンダ済みの初期カードを模す(当拡張の injectProducts を一切経由しない。
  // E21 と同じパターン: 生カードには data-product-key は無いので href で識別する)。
  await page.evaluate(() => {
    const ul = document.querySelector('.PCOM-prdTile ul');
    if (!ul) throw new Error('grid not found');
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '/web/product/500000';
    const titleWrap = document.createElement('div');
    titleWrap.className = 'PCOM-prdList_title';
    const span = document.createElement('span');
    span.textContent = '作品1';
    titleWrap.appendChild(span);
    a.appendChild(titleWrap);
    li.appendChild(a);
    ul.appendChild(li);
  });
  await page.addScriptTag({ content: distUserScript() });

  const original = page.locator('li').filter({ has: page.locator('a[href="/web/product/500000"]') }).first();
  // 初回表示で分類が確定するのを待つ。
  await expect(original).toHaveAttribute('data-pk-medium', 'webtoon', { timeout: 10000 });

  // 同じ商品を指す「重複」<li><a> を、当拡張の injectProducts を経由せず直接 DOM へ追加する
  // (=ピッコマ自身の内部カーソルによる再挿入を模す。当拡張からは区別できないため
  //  data-pk-test-duplicate だけをテスト側の目印として付与する)。
  await page.evaluate(() => {
    const ul = document.querySelector('.PCOM-prdTile ul');
    if (!ul) throw new Error('grid not found');
    const li = document.createElement('li');
    li.setAttribute('data-pk-test-duplicate', '1');
    const a = document.createElement('a');
    a.href = '/web/product/500000';
    const titleWrap = document.createElement('div');
    titleWrap.className = 'PCOM-prdList_title';
    const span = document.createElement('span');
    span.textContent = '重複カード';
    titleWrap.appendChild(span);
    a.appendChild(titleWrap);
    li.appendChild(a);
    ul.appendChild(li);
  });

  const duplicate = page.locator('li[data-pk-test-duplicate="1"]');
  await expect(duplicate).toHaveAttribute('data-pk-medium', 'webtoon', { timeout: 10000 });

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-filter-webtoon').click(); // Webtoon を除外

  await expect(duplicate).toBeHidden();
  await expect(original).toBeHidden();
});

// 重複作成そのものの回帰テスト: 実サイトのDOM調査で判明したバグ。knownKeys は以前
// injectProducts() の初回呼び出し時に一度だけスナップショットしており、以後ピッコマ純正の
// 無限スクロールが独自に追加したカードを一切知らないままだった。そのため後続の「全件ロード」が
// 同じ商品を一覧APIから取得すると「まだ知らない商品」と誤判定し、二重に注入していた
// (実サイトで出現作品の92%がこのパターンで重複していたことを確認済み)。
test('ピッコマ純正ロードが後から追加した商品を、後続のロードが二重に注入しない(重複作成の回帰)', async ({ page }) => {
  const products = makeProducts(60); // 30件/ページ = 2ページ
  await mockSite(page, { products, perPage: 30, totalCount: 60 });

  // 2ページ目の取得だけ遅らせ、その間にピッコマ純正の無限スクロール相当(生の<li>、当拡張の
  // injectProducts を経由しない)を先に追加できるようにする。
  await page.route('**/web/next_page/list**', async (route) => {
    const url = new URL(route.request().url());
    if (url.searchParams.get('page_id') === '2') {
      await new Promise((r) => setTimeout(r, 400));
    }
    await route.fallback();
  });

  await bootOnGenrePage(page);
  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();

  // page_id=1 の注入(knownKeysに1ページ目分だけ登録された状態)を待ってから、2ページ目にしか
  // 存在しない商品(index 30 = id 500030)を純正カードとして先回りで追加する。
  await expect(page.locator('li[data-product-key="500000"]')).toBeAttached({ timeout: 10000 });
  await page.evaluate(() => {
    const ul = document.querySelector('.PCOM-prdTile ul');
    if (!ul) throw new Error('grid not found');
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '/web/product/500030';
    const titleWrap = document.createElement('div');
    titleWrap.className = 'PCOM-prdList_title';
    const span = document.createElement('span');
    span.textContent = '作品31';
    titleWrap.appendChild(span);
    a.appendChild(titleWrap);
    li.appendChild(a);
    ul.appendChild(li);
  });

  // 全件ロード完了(2ページ目の注入も終わる)を待つ。
  await expect(page.getByTestId('pk-progress')).toHaveCount(0, { timeout: 10000 });

  const cards = page.locator('li').filter({ has: page.locator('a[href="/web/product/500030"]') });
  await expect(cards).toHaveCount(1);
});

// 重複統合トグル: 同じ商品を指す複数カードのうち、DOM順で最初の1枚だけ残して以降を隠せる。
test('重複を除外トグルで、同一商品の2枚目以降が隠れる', async ({ page }) => {
  const products = makeProducts(1);
  await mockSite(page, { products, perPage: 30, totalCount: 1 });
  await page.goto('https://piccoma.com/web/genre/product/list/2/K');
  await page.evaluate(() => {
    const ul = document.querySelector('.PCOM-prdTile ul');
    if (!ul) throw new Error('grid not found');
    for (let i = 0; i < 2; i++) {
      const li = document.createElement('li');
      li.setAttribute('data-pk-test-copy', String(i));
      const a = document.createElement('a');
      a.href = '/web/product/500000';
      const titleWrap = document.createElement('div');
      titleWrap.className = 'PCOM-prdList_title';
      const span = document.createElement('span');
      span.textContent = '作品1';
      titleWrap.appendChild(span);
      a.appendChild(titleWrap);
      li.appendChild(a);
      ul.appendChild(li);
    }
  });
  await page.addScriptTag({ content: distUserScript() });

  const first = page.locator('li[data-pk-test-copy="0"]');
  const second = page.locator('li[data-pk-test-copy="1"]');
  await expect(second).toHaveAttribute('data-pk-duplicate', '1', { timeout: 10000 });
  await expect(first).toBeVisible();
  await expect(second).toBeVisible(); // トグルOFFの既定では両方見える

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-filter-duplicates').click();

  await expect(first).toBeVisible();
  await expect(second).toBeHidden();

  await page.getByTestId('pk-filter-duplicates').click();
  await expect(second).toBeVisible();
});

// 保存の取消: 保存一覧の星バッジをもう一度押すと保存が解除される。
test('保存一覧から星で保存を取り消せる', async ({ page }) => {
  const products = makeProducts(1);
  await mockSite(page, { products, perPage: 30, totalCount: 1 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await page.keyboard.press('Escape');
  await page.locator('li[data-product-key="500000"]').getByTestId('pk-card-star').click();
  await page.getByTestId('pk-launch').click();
  await expect(page.getByTestId('pk-saved-list').getByTestId('pk-card')).toHaveCount(1);

  await page.getByTestId('pk-saved-unstar').click();

  await expect(page.getByTestId('pk-saved-list').getByTestId('pk-card')).toHaveCount(0);
  await expect(page.getByTestId('pk-saved-list')).toContainText('保存した作品はまだありません');
});

// 保存一覧の全削除: 確認を経て一括削除でき、キャンセルすれば何も消えない。
test('保存一覧を全て削除できる(確認あり、キャンセルもできる)', async ({ page }) => {
  const products = makeProducts(2);
  await mockSite(page, { products, perPage: 30, totalCount: 2 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await page.keyboard.press('Escape');
  await page.locator('li[data-product-key="500000"]').getByTestId('pk-card-star').click();
  await page.locator('li[data-product-key="500001"]').getByTestId('pk-card-star').click();
  await page.getByTestId('pk-launch').click();
  await expect(page.getByTestId('pk-saved-list').getByTestId('pk-card')).toHaveCount(2);

  // キャンセルでは何も消えない。
  await page.getByTestId('pk-saved-delete-all-trigger').click();
  await expect(page.getByTestId('pk-saved-delete-all-confirm')).toBeVisible();
  await page.getByTestId('pk-saved-delete-all-cancel').click();
  await expect(page.getByTestId('pk-saved-delete-all-confirm')).toHaveCount(0);
  await expect(page.getByTestId('pk-saved-list').getByTestId('pk-card')).toHaveCount(2);

  // 確認して実行すると全て消え、空状態になる(0件なので操作自体も消える)。
  await page.getByTestId('pk-saved-delete-all-trigger').click();
  await page.getByTestId('pk-saved-delete-all-confirm-yes').click();
  await expect(page.getByTestId('pk-saved-list').getByTestId('pk-card')).toHaveCount(0);
  await expect(page.getByTestId('pk-saved-list')).toContainText('保存した作品はまだありません');
  await expect(page.getByTestId('pk-saved-delete-all-trigger')).toHaveCount(0);
});

// 保存一覧の表示切替: グリッド/リスト、列数を変更できる。
test('保存一覧の表示形式(グリッド/リスト・列数)を切り替えられる', async ({ page }) => {
  const products = makeProducts(2);
  await mockSite(page, { products, perPage: 30, totalCount: 2 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await page.keyboard.press('Escape');
  await page.locator('li[data-product-key="500000"]').getByTestId('pk-card-star').click();
  await page.locator('li[data-product-key="500001"]').getByTestId('pk-card-star').click();
  await page.getByTestId('pk-launch').click();

  const grid = page.locator('[data-testid="pk-saved-list"] .pk-saved-grid');
  await expect(grid).toHaveAttribute('data-columns', '2');
  await expect(grid).not.toHaveClass(/pk-saved-grid--list/);

  await page.getByTestId('pk-saved-columns-3').click();
  await expect(grid).toHaveAttribute('data-columns', '3');

  await page.getByTestId('pk-saved-view-list').click();
  await expect(grid).toHaveClass(/pk-saved-grid--list/);

  await page.getByTestId('pk-saved-view-grid').click();
  await expect(grid).not.toHaveClass(/pk-saved-grid--list/);
});

// 保存カードのコピー: 保存一覧の作品からもタイトルをコピーできる(通常カードと同じ体験)。
test('保存一覧のカードからもタイトルをコピーできる', async ({ page }) => {
  const products = makeProducts(1, () => ({ title: '保存済みタイトル' }));
  await mockSite(page, { products, perPage: 30, totalCount: 1 });
  await spyClipboard(page);
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await page.keyboard.press('Escape');
  await page.locator('li[data-product-key="500000"]').getByTestId('pk-card-star').click();
  await page.getByTestId('pk-launch').click();

  await page.getByTestId('pk-saved-copy').click();

  expect(await copiedTexts(page)).toEqual(['保存済みタイトル']);
});

// 永続キャッシュ: 一度取得したページは保存され、再訪時に同じページを再取得しない。
test('取得済みページは永続キャッシュされ、再訪時に同じページを再取得しない', async ({ page }) => {
  const products = makeProducts(60); // 30件/ページ = 2ページ
  await mockSite(page, { products, perPage: 30, totalCount: 60 });

  let requestCount = 0;
  page.on('request', (r) => {
    if (r.url().includes('/web/next_page/list')) requestCount++;
  });

  await bootOnGenrePage(page);
  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await expect(page.locator('li[data-product-key="500059"]')).toBeAttached();
  expect(requestCount).toBeGreaterThan(0);
  await page.waitForTimeout(1200); // 永続キャッシュへの書き込み(デバウンス1秒)を待つ

  await page.reload();
  await page.addScriptTag({ content: distUserScript() });
  requestCount = 0;
  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await expect(page.locator('li[data-product-key="500059"]')).toBeAttached();

  expect(requestCount).toBe(0); // 永続キャッシュから復元され、新規APIは叩かない
});

// ページ範囲ピッカー: 選択したページまでしか注入されない(全件ロードより軽い)。
test('ページ範囲ピッカーで選択したページまでだけロードされる', async ({ page }) => {
  const products = makeProducts(300); // 30件/ページ = 10ページ
  await mockSite(page, { products, perPage: 30, totalCount: 300 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  const ticks = page.getByTestId('pk-range-tick');
  await expect(ticks.first()).toBeAttached({ timeout: 10000 });

  const count = await ticks.count();
  const middleIndex = Math.floor(count / 2);
  const targetPage = Number(await ticks.nth(middleIndex).textContent());
  await ticks.nth(middleIndex).click();

  const lastOnTargetPage = 500000 + targetPage * 30 - 1;
  const firstOnNextPage = 500000 + targetPage * 30;
  await expect(page.locator(`li[data-product-key="${lastOnTargetPage}"]`)).toBeAttached({ timeout: 10000 });
  await expect(page.locator(`li[data-product-key="${firstOnNextPage}"]`)).toHaveCount(0);
  // 注入して終わりではなく、そのページの最後の作品までスクロールして連れて行く(「そこへ遷移する」意図)。
  await expect(page.locator(`li[data-product-key="${lastOnTargetPage}"]`)).toBeInViewport();
});

// サムネイル欠落の回帰テスト: 本体グリッド(実際は lazysizes 由来で data-original に真の画像URLを持つ
// ことがある、recon確認済み)の星操作で保存すると、保存一覧にサムネイルが表示される。
test('本体グリッドの星操作で保存一覧にサムネイルが表示される', async ({ page }) => {
  const products = makeProducts(1);
  await mockSite(page, { products, perPage: 30, totalCount: 1 });
  await page.goto('https://piccoma.com/web/genre/product/list/2/K');
  // lazysizes 由来のカード(recon確認済み): src はプレースホルダ、真のURLは data-original。
  await page.evaluate(() => {
    const ul = document.querySelector('.PCOM-prdTile ul');
    if (!ul) throw new Error('grid not found');
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '/web/product/500000';
    const img = document.createElement('img');
    img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; // プレースホルダ
    img.setAttribute('data-original', '//piccoma.kakaocdn.net/dn/real-cover/cover_x1');
    const titleWrap = document.createElement('div');
    titleWrap.className = 'PCOM-prdList_title';
    const span = document.createElement('span');
    span.textContent = '作品1';
    titleWrap.appendChild(span);
    a.append(img, titleWrap);
    li.appendChild(a);
    ul.appendChild(li);
  });
  await page.addScriptTag({ content: distUserScript() });

  await page.locator('li').first().getByTestId('pk-card-star').click();
  await page.getByTestId('pk-launch').click();

  const savedImg = page.getByTestId('pk-saved-list').locator('img');
  await expect(savedImg).toHaveAttribute('src', '//piccoma.kakaocdn.net/dn/real-cover/cover_x1');
});

// showSaveFilePicker がキャンセル以外のエラーを返した場合(例: サンドボックス化された実行コンテキストで
// API 自体が使えない)、ダウンロードへフォールバックする(以前はキャンセルと誤判定し握りつぶしていた)。
test('showSaveFilePicker が失敗してもダウンロードへフォールバックする', async ({ page }) => {
  await mockSite(page, { products: [], perPage: 30, totalCount: 0 });
  await page.addInitScript(() => {
    (window as unknown as { showSaveFilePicker: () => Promise<never> }).showSaveFilePicker = () =>
      Promise.reject(new DOMException('not allowed in this context', 'NotAllowedError'));
  });
  await page.goto('https://piccoma.com/web/genre/product/list/2/K');
  await page.addScriptTag({ content: distUserScript() });

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-data-menu-trigger').click();

  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('pk-export').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^pikkoma-export-\d+\.json$/);
});

// 初回表示分(=ピッコマがサーバレンダ済みで最初からDOMにある実カード)にもフィルタが効くことの回帰テスト。
// 以前は mount 時の初回取得が分類マップだけ更新し、DOM の data-pk-medium タグ付けを行っていなかったため、
// 「全件ロード」等のボタンを一度も押していない初期表示カードはフィルタを無視して表示され続けていた。
test('ボタン操作なしでも初回表示カードにフィルタが効く', async ({ page }) => {
  const products = makeProducts(2, (i) => (i === 1 ? { is_smartoon: 1 } : {})); // 0=漫画, 1=Webtoon
  await mockSite(page, { products, perPage: 30, totalCount: 2 });
  await page.goto('https://piccoma.com/web/genre/product/list/2/K');
  // ピッコマがサーバレンダ済みの初期カードを模す(当拡張の injectProducts を一切経由しない)。
  await page.evaluate((items) => {
    const ul = document.querySelector('.PCOM-prdTile ul');
    if (!ul) throw new Error('grid not found');
    for (const item of items as Array<{ id: number; title: string }>) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `/web/product/${item.id}`;
      const titleWrap = document.createElement('div');
      titleWrap.className = 'PCOM-prdList_title';
      const span = document.createElement('span');
      span.textContent = item.title;
      titleWrap.appendChild(span);
      a.appendChild(titleWrap);
      li.appendChild(a);
      ul.appendChild(li);
    }
  }, products.map((p) => ({ id: p.id, title: p.title })));
  await page.addScriptTag({ content: distUserScript() });

  const webtoonCard = page.locator('li').filter({ has: page.locator('a[href="/web/product/500001"]') });
  await expect(webtoonCard).toBeVisible({ timeout: 10000 }); // 分類完了まで待つ(既定は全媒体表示)

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-filter-webtoon').click(); // 全件ロード等のボタンには一切触れない

  await expect(webtoonCard).toBeHidden();
});

// 保存一覧のリストモードで星とコピーが重ならず、両方とも個別に操作できること
// (以前はグリッド用のサムネイル重畳をそのまま流用しており、小さいサムネイル上で重なって押せなかった)。
test('保存一覧のリスト表示で星とコピーが重ならず両方押せる', async ({ page }) => {
  const products = makeProducts(1, () => ({ title: 'リストモード確認用' }));
  await mockSite(page, { products, perPage: 30, totalCount: 1 });
  await spyClipboard(page);
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-load-all').click();
  await page.keyboard.press('Escape');
  await page.locator('li[data-product-key="500000"]').getByTestId('pk-card-star').click();
  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-saved-view-list').click();

  const copyBtn = page.getByTestId('pk-saved-copy-list');
  const unstarBtn = page.getByTestId('pk-saved-unstar-list');
  await expect(copyBtn).toBeVisible();
  await expect(unstarBtn).toBeVisible();

  await copyBtn.click();
  expect(await copiedTexts(page)).toEqual(['リストモード確認用']);

  await unstarBtn.click();
  await expect(page.getByTestId('pk-saved-list').getByTestId('pk-card')).toHaveCount(0);
});

// ⋮メニューのポップオーバーがパネル幅からはみ出さない(見切れない)ことの回帰テスト。
test('⋮メニューがパネル内に収まる', async ({ page }) => {
  await mockSite(page, { products: [], perPage: 30, totalCount: 0 });
  await bootOnGenrePage(page);

  await page.getByTestId('pk-launch').click();
  await page.getByTestId('pk-data-menu-trigger').click();

  const panelBox = await page.getByTestId('pk-panel').boundingBox();
  const menuBox = await page.getByTestId('pk-data-menu').boundingBox();
  if (!panelBox || !menuBox) throw new Error('bounding box not available');
  expect(menuBox.x).toBeGreaterThanOrEqual(panelBox.x - 1); // 1pxの丸め誤差を許容
});
