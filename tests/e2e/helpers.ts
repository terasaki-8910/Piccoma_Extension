import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const FIXTURES = resolve(HERE, '../fixtures');

export const GENRE_URL = 'https://piccoma.com/web/genre/product/list/2/K';
// テーマ別一覧: ジャンル別と URL形・next_page/list API・商品カード構造が同一と実サイトで実測確認済み
// （result_id の意味空間と list_type=T が違うだけ）。
export const THEME_URL = 'https://piccoma.com/web/theme/product/list/1/K';

/** ビルド済み userscript を読み込む。未ビルドなら明示エラー（= E2E は要ビルド）。 */
export function distUserScript(): string {
  const dist = resolve(ROOT, 'dist');
  const file = existsSync(dist) ? readdirSync(dist).find((f) => f.endsWith('.user.js')) : undefined;
  if (!file) throw new Error('dist/*.user.js が見つからない（先に `pnpm build` が必要）');
  return readFileSync(resolve(dist, file), 'utf8');
}

export interface MockOptions {
  products?: Array<Record<string, unknown>>;
  perPage?: number;
  totalCount?: number;
  /** true の場合、一覧 API を壊れた JSON で返す（E7 用）。 */
  brokenApi?: boolean;
  /** モックするページURL(既定はジャンル別一覧)。テーマ別一覧の検証時は THEME_URL を渡す。 */
  url?: string;
}

/** piccoma のドキュメントと一覧 API を fixtures で差し替える。実サイトへはアクセスしない。 */
export async function mockSite(page: Page, opts: MockOptions = {}): Promise<void> {
  const html = readFileSync(resolve(FIXTURES, 'genre_list.html'), 'utf8');
  const products = opts.products ?? [];
  const perPage = opts.perPage ?? 30;
  const totalCount = opts.totalCount ?? products.length;
  const totalPage = Math.max(1, Math.ceil(totalCount / perPage));
  const url = opts.url ?? GENRE_URL;

  await page.route(url, (route) =>
    route.fulfill({ contentType: 'text/html; charset=utf-8', body: html }),
  );

  await page.route('**/web/next_page/list**', (route) => {
    if (opts.brokenApi) {
      route.fulfill({ contentType: 'application/json', body: '{ this is not valid json' });
      return;
    }
    const u = new URL(route.request().url());
    const pageId = Number(u.searchParams.get('page_id') ?? '1');
    const start = (pageId - 1) * perPage;
    const slice = products.slice(start, start + perPage);
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ status: 0, data: { products: slice, total_page: totalPage, total_count: totalCount } }),
    });
  });
}

/** window.open を記録するスパイを注入（E5）。goto 前に呼ぶこと。 */
export async function spyWindowOpen(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __opened: string[] };
    w.__opened = [];
    window.open = ((url?: string | URL) => {
      w.__opened.push(String(url ?? ''));
      return null;
    }) as typeof window.open;
  });
}

export async function openedUrls(page: Page): Promise<string[]> {
  return page.evaluate(() => (window as unknown as { __opened?: string[] }).__opened ?? []);
}

/** navigator.clipboard.writeText を記録するスパイを注入（コピー機能用）。goto 前に呼ぶこと。 */
export async function spyClipboard(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __copied: string[] };
    w.__copied = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text: string) => {
          w.__copied.push(text);
          return Promise.resolve();
        },
      },
      configurable: true,
    });
  });
}

export async function copiedTexts(page: Page): Promise<string[]> {
  return page.evaluate(() => (window as unknown as { __copied?: string[] }).__copied ?? []);
}

/** 一覧に居る状態を作り、ビルド済み userscript を注入する。 */
export async function bootOnGenrePage(page: Page): Promise<void> {
  await bootOnListPage(page, GENRE_URL);
}

/** ジャンル別/テーマ別など、一覧ページの種類を問わず起動する版(url を明示指定)。 */
export async function bootOnListPage(page: Page, url: string): Promise<void> {
  // Playwright 内蔵の実 Chromium は showSaveFilePicker を持つため、エクスポート操作が実際の
  // ネイティブ保存ダイアログを開こうとしてテストがハングする。未対応環境(Safari/一部の
  // ユーザースクリプトのサンドボックス化されたコンテキスト等)を模して無効化し、
  // Blob+<a download> フォールバック経路を決定的にテストできるようにする。
  await page.addInitScript(() => {
    // showSaveFilePicker は Window.prototype 由来のため delete では消えない。直接上書きする。
    Object.defineProperty(window, 'showSaveFilePicker', { value: undefined, configurable: true });
  });
  await page.goto(url);
  await page.addScriptTag({ content: distUserScript() });
}

/** テスト用の合成 product を量産する。 */
export function makeProducts(
  count: number,
  flags: (i: number) => Partial<Record<string, number | string>> = () => ({}),
): Array<Record<string, unknown>> {
  return Array.from({ length: count }, (_v, i) => ({
    id: 500000 + i,
    title: `作品${i + 1}`,
    img: `//example.invalid/${i}/cover_x1`,
    genre_tag_name: 'ファンタジー',
    icon_type: '',
    web_bm_type: 'M',
    is_novel: 0,
    is_appOnly: 0,
    is_smartoon: 0,
    is_audio: 0,
    is_anime: 0,
    exclusive_type: 'N',
    cpn_text: '',
    ...flags(i),
  }));
}
