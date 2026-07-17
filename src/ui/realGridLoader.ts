// 「全件ロード」「最下部へ」「タイトルでジャンプ」— 自前ビューモードは廃止し、ピッコマ本体の実グリッド
// (<ul><li><a href="/web/product/{id}">…</a></li>…</ul>、recon確認済み)へ、一覧APIから取得した商品を
// 本体と同じマークアップの <li><a> として直接追記する。追記後は extendedOverlay.ts の MutationObserver が
// 自動的に星/検索/コピーを重畳する(配線不要)。媒体フィルタも実DOMの表示/非表示に作用する。
import { parseListParams, nextPageUrl, type ListParams } from '../core/api';
import { createPageLoader } from '../core/loader';
import { classifyMedium, type Medium } from '../core/media';
import { productKeyFromUrl } from '../core/product-key';
import { getState, subscribe } from './store';

export interface RealGridProduct {
  id: number | string;
  title: string;
  img?: string;
  cpn_text?: string;
  is_novel?: number;
  is_smartoon?: number;
  is_appOnly?: number;
}

interface RealGridPage {
  products: RealGridProduct[];
  total_page: number;
  total_count: number;
}

export interface LoadProgress {
  page: number;
  totalPage: number;
}

export interface RunHandle {
  cancel: () => void;
  done: Promise<{ ok: true } | { ok: false; error: string }>;
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

let cachedParams: ListParams | null | undefined;
function getParams(): ListParams | null {
  if (cachedParams === undefined) cachedParams = parseListParams(window.location.href);
  return cachedParams;
}

async function fetchPage(pageId: number): Promise<RealGridPage> {
  const params = getParams();
  if (!params) throw new Error('対象ページではありません');
  const res = await fetch(nextPageUrl(params, pageId));
  const json = (await res.json()) as { data: RealGridPage };
  return json.data;
}

const sharedLoader = createPageLoader<RealGridPage>({ fetchPage, concurrency: 2, intervalMs: 150 });

function findGrid(): HTMLElement | null {
  const anchor = document.querySelector<HTMLAnchorElement>('a[href*="/web/product/"]');
  const li = anchor?.closest('li');
  if (li?.parentElement) return li.parentElement as HTMLElement;
  // 既存カードが1件も無い場合のフォールバック(recon確認済みのコンテナ構造)。実サイトでは常に
  // 30件がサーバレンダ済みのため通常は使われない。
  return document.querySelector<HTMLElement>('.PCOM-prdTile ul');
}

const knownKeys = new Set<string>();
const classification = new Map<string, { medium: Medium; isAppOnly: boolean }>();

function seedKnownKeys(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[href*="/web/product/"]').forEach((a) => {
    const key = productKeyFromUrl(a.href);
    if (key) knownKeys.add(key);
  });
}

function classify(item: RealGridProduct): { medium: Medium; isAppOnly: boolean } {
  return { medium: classifyMedium(item), isAppOnly: item.is_appOnly === 1 };
}

function buildCardLi(item: RealGridProduct): HTMLLIElement {
  const li = document.createElement('li');
  li.setAttribute('data-pk-injected', '1');
  li.setAttribute('data-product-key', String(item.id));
  const a = document.createElement('a');
  a.href = `/web/product/${item.id}`;

  const cover = document.createElement('div');
  cover.className = 'PCOM-productCover';
  const coverInner = document.createElement('div');
  coverInner.className = 'PCOM-l_prdList_cover';
  if (item.img) {
    const img = document.createElement('img');
    img.src = item.img;
    img.alt = item.title;
    coverInner.appendChild(img);
  }
  cover.appendChild(coverInner);

  const info = document.createElement('div');
  info.className = 'PCOM-prdList_info';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'PCOM-prdList_title';
  const span = document.createElement('span');
  span.textContent = item.title;
  titleWrap.appendChild(span);
  info.appendChild(titleWrap);
  if (item.cpn_text) {
    const campaign = document.createElement('p');
    campaign.className = 'PCOM-prdList_campaign';
    campaign.textContent = item.cpn_text;
    info.appendChild(campaign);
  }

  a.append(cover, info);
  li.appendChild(a);
  return li;
}

function injectProducts(products: RealGridProduct[]): void {
  const grid = findGrid();
  if (!grid) return;
  if (knownKeys.size === 0) seedKnownKeys();
  const frag = document.createDocumentFragment();
  for (const p of products) {
    const key = String(p.id);
    classification.set(key, classify(p));
    if (knownKeys.has(key)) continue;
    knownKeys.add(key);
    frag.appendChild(buildCardLi(p));
  }
  grid.appendChild(frag);
  applyFilters();
}

function scrollToProduct(productKey: string): void {
  const anchor = document.querySelector<HTMLAnchorElement>(`a[href*="/web/product/${productKey}"]`);
  const li = anchor?.closest('li');
  (li ?? anchor)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/** 媒体フィルタを実DOM(元からの30件+注入分)の表示/非表示へ適用する。分類不能なら隠さない(R9)。 */
export function applyFilters(): void {
  const { show, excludeAppOnly } = getState().settings.filters;
  document.querySelectorAll<HTMLAnchorElement>('a[href*="/web/product/"]').forEach((a) => {
    const li = a.closest('li');
    if (!li) return;
    const key = productKeyFromUrl(a.href);
    const info = key ? classification.get(key) : undefined;
    if (!info) {
      li.style.display = '';
      return;
    }
    const hidden = !show[info.medium] || (excludeAppOnly && info.isAppOnly);
    li.style.display = hidden ? 'none' : '';
  });
}

/** 初期表示30件を分類できるよう1ページ目を取得し、以後フィルタ変更に追従する。main.tsx から一度だけ呼ぶ。 */
export function mountRealGridFiltering(): void {
  if (!getParams()) return;
  subscribe(applyFilters);
  void sharedLoader.load(1).then((page) => {
    if (knownKeys.size === 0) seedKnownKeys();
    for (const p of page.products) classification.set(String(p.id), classify(p));
    applyFilters();
  }).catch(() => {
    // 取得に失敗しても、素の一覧はそのまま表示され続ける(機能を無効化するだけ)。
  });
}

async function runLoadAll(
  fromPage: number,
  onProgress?: (p: LoadProgress) => void,
  isCancelled: () => boolean = () => false,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const first = await sharedLoader.load(1);
    injectProducts(first.products);
    onProgress?.({ page: 1, totalPage: first.total_page });
    const pageIds: number[] = [];
    for (let p = Math.max(2, fromPage); p <= first.total_page; p++) pageIds.push(p);
    let cursor = 0;
    const worker = async (): Promise<void> => {
      while (cursor < pageIds.length) {
        if (isCancelled()) return;
        const pageId = pageIds[cursor++];
        const page = await sharedLoader.load(pageId);
        injectProducts(page.products);
        onProgress?.({ page: pageId, totalPage: first.total_page });
        if (cursor < pageIds.length) await sleep(150);
      }
    };
    await Promise.all(Array.from({ length: Math.min(2, Math.max(pageIds.length, 1)) }, () => worker()));
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** 全ページを本体グリッドへ注入する(スクロールは動かさない)。 */
export function loadAll(onProgress?: (p: LoadProgress) => void): RunHandle {
  let cancelled = false;
  const done = runLoadAll(1, onProgress, () => cancelled);
  return { cancel: () => (cancelled = true), done };
}

/** 全ページを注入したうえで、本体グリッドの最下部までスクロールする。 */
export function jumpToBottom(onProgress?: (p: LoadProgress) => void): RunHandle {
  let cancelled = false;
  const done = runLoadAll(1, onProgress, () => cancelled).then((result) => {
    if (result.ok) {
      const grid = findGrid();
      grid?.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
    return result;
  });
  return { cancel: () => (cancelled = true), done };
}

/**
 * タイトル部分一致(大文字小文字を問わない)で最初に見つかった作品へジャンプする。1ページ目から
 * 順に取得しながら探し、見つかった時点でそこまでの全ページを注入してスクロール(決定: 最初の一致で自動
 * ジャンプ)。見つからなければ末尾まで探索し、その旨を明示する(黙って諦めない)。
 */
export function jumpToTitle(query: string, onProgress?: (p: LoadProgress) => void): RunHandle {
  let cancelled = false;
  const q = query.trim().toLowerCase();
  const done = (async (): Promise<{ ok: true } | { ok: false; error: string }> => {
    if (!q) return { ok: false, error: 'タイトルを入力してください' };
    try {
      let totalPage = 1;
      for (let p = 1; p <= totalPage; p++) {
        if (cancelled) return { ok: false, error: 'キャンセルされました' };
        const page = await sharedLoader.load(p);
        totalPage = page.total_page;
        injectProducts(page.products);
        onProgress?.({ page: p, totalPage });
        const match = page.products.find((item) => item.title.toLowerCase().includes(q));
        if (match) {
          scrollToProduct(String(match.id));
          return { ok: true };
        }
        if (p < totalPage) await sleep(150);
      }
      return { ok: false, error: '見つかりませんでした' };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : String(e) };
    }
  })();
  return { cancel: () => (cancelled = true), done };
}
