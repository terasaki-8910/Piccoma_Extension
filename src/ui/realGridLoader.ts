// 「全件ロード」「ページ範囲ロード」「タイトルでジャンプ」— 自前ビューモードは廃止し、ピッコマ本体の実グリッド
// (<ul><li><a href="/web/product/{id}">…</a></li>…</ul>、recon確認済み)へ、一覧APIから取得した商品を
// 本体と同じマークアップの <li><a> として直接追記する。追記後は extendedOverlay.ts の MutationObserver が
// 自動的に星/検索/コピーを重畳する(配線不要)。媒体フィルタも実DOMの表示/非表示に作用する。
//
// ピッコマ自身も純正の無限スクロールを持つ(実測確認済み: 拡張なしでもスクロールのみで一覧が増える)。
// 純正ロード分は当モジュールが関与しないため、以下2点で追従する:
//  - 「最下部へ」は API 取得を伴わない純粋なスクロールにする(スクロール自体が純正ロードの発火条件)。
//  - フィルタは、未分類の実DOM要素(=純正ロード分の可能性)を DOM 順から page_id を逆算して分類する
//    (ensureClassified)。分類できるまでは安全側(非表示)にする。
import { parseListParams, nextPageUrl, type ListParams } from '../core/api';
import { createPageLoader } from '../core/loader';
import { classifyMedium, type Medium } from '../core/media';
import { productKeyFromUrl } from '../core/product-key';
import { PER_PAGE, pageIdForIndex } from '../core/paging';
import { createStorage } from '../core/storage';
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
  loadedCount: number;
  totalCount: number;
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

function genreKeyForCache(): string | null {
  const params = getParams();
  // list_type を含めるのは、ジャンルIDとテーマIDが別の意味空間のため(result_id だけでは衝突し得る)。
  return params ? `${params.list_type}:${params.result_id}:${params.sort_type}` : null;
}

// ---- 永続ページキャッシュ(再訪時に同じページを何度も取得し直さない) ----
const PAGE_CACHE_KEY_PREFIX = 'pk_page_cache_v1:';
const CACHE_BYTE_BUDGET = 2_000_000; // 概算2MB。1ジャンル分。大きいページ番号から破棄して収める。
let persistentCache: Record<number, RealGridPage> = {};
let persistentCacheLoaded = false;
let flushTimer: ReturnType<typeof setTimeout> | null = null;

async function ensurePersistentCacheLoaded(): Promise<void> {
  if (persistentCacheLoaded) return;
  persistentCacheLoaded = true;
  const genreKey = genreKeyForCache();
  if (!genreKey) return;
  try {
    const storage = createStorage();
    const saved = (await storage.get(PAGE_CACHE_KEY_PREFIX + genreKey)) as
      | Record<number, RealGridPage>
      | undefined;
    if (saved) persistentCache = saved;
  } catch {
    // キャッシュが読めなくても機能は続行する(取得し直すだけ)。
  }
}

function enforceCacheBudget(): void {
  if (JSON.stringify(persistentCache).length <= CACHE_BYTE_BUDGET) return;
  const pageIds = Object.keys(persistentCache)
    .map(Number)
    .sort((a, b) => b - a); // 大きいページ番号(=使用頻度が低い想定)から破棄
  for (const pid of pageIds) {
    delete persistentCache[pid];
    if (JSON.stringify(persistentCache).length <= CACHE_BYTE_BUDGET) break;
  }
}

function scheduleFlush(): void {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    const genreKey = genreKeyForCache();
    if (!genreKey) return;
    enforceCacheBudget();
    const storage = createStorage();
    void storage.set(PAGE_CACHE_KEY_PREFIX + genreKey, persistentCache).catch(() => undefined);
  }, 1000);
}

async function fetchPageRaw(pageId: number): Promise<RealGridPage> {
  const params = getParams();
  if (!params) throw new Error('対象ページではありません');
  const res = await fetch(nextPageUrl(params, pageId));
  const json = (await res.json()) as { data: RealGridPage };
  return json.data;
}

async function fetchPageCached(pageId: number): Promise<RealGridPage> {
  await ensurePersistentCacheLoaded();
  const cached = persistentCache[pageId];
  if (cached) return cached;
  const page = await fetchPageRaw(pageId);
  persistentCache[pageId] = page;
  scheduleFlush();
  return page;
}

const sharedLoader = createPageLoader<RealGridPage>({
  fetchPage: fetchPageCached,
  concurrency: 2,
  intervalMs: 150,
});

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
let knownTotalPage: number | null = null;

/** 既に判明している total_page があれば返す(範囲ピッカーが新規取得なしに目盛りを計算できるよう)。
 * まだ何も取得していない間は null(呼び出し側でコントロールを無効化する)。 */
export function getKnownTotalPage(): number | null {
  return knownTotalPage;
}

/** 現在DOMに存在するアンカーの商品キーを knownKeys へ取り込む。実運用で発覚したバグの原因:
 * 以前は injectProducts() の初回呼び出し時に一度だけ実行しており(size===0 ガード)、以後は
 * 一切更新していなかった。ピッコマ自身も純正の無限スクロールでカードを追加するため、その追加分は
 * knownKeys に登録されないまま残り、後で「全件ロード」等が同じ商品を一覧APIから取得すると
 * 「まだ知らない商品」と誤判定して同一商品のカードを二重に注入していた(実サイトのDOM調査で、
 * 出現した作品の92%が「ピッコマ純正カード1枚+当拡張の注入カード1枚」の組合せで重複していたことを
 * 確認済み)。injectProducts() のたびに毎回呼び直し、DOM の現状と同期を取る。 */
function syncKnownKeys(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[href*="/web/product/"]').forEach((a) => {
    const key = productKeyFromUrl(a.href);
    if (key) knownKeys.add(key);
  });
}

function classify(item: RealGridProduct): { medium: Medium; isAppOnly: boolean } {
  return { medium: classifyMedium(item), isAppOnly: item.is_appOnly === 1 };
}

function buildCardLi(item: RealGridProduct, cls: { medium: Medium; isAppOnly: boolean }): HTMLLIElement {
  const li = document.createElement('li');
  li.setAttribute('data-pk-injected', '1');
  li.setAttribute('data-product-key', String(item.id));
  li.setAttribute('data-pk-medium', cls.medium);
  if (cls.isAppOnly) li.setAttribute('data-pk-apponly', '1');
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
  syncKnownKeys();
  const frag = document.createDocumentFragment();
  for (const p of products) {
    const key = String(p.id);
    const info = classify(p);
    classification.set(key, info);
    if (knownKeys.has(key)) continue;
    knownKeys.add(key);
    frag.appendChild(buildCardLi(p, info));
  }
  grid.appendChild(frag);
  applyFilters();
}

function scrollToProduct(productKey: string): void {
  const anchor = document.querySelector<HTMLAnchorElement>(`a[href*="/web/product/${productKey}"]`);
  const li = anchor?.closest('li');
  (li ?? anchor)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

let lightDomFilterStylesInjected = false;

/**
 * フィルタ用の CSS を実ページ(ライトDOM、Shadow DOM の外)へ一度だけ注入する。panel.css/tokens.css は
 * Shadow DOM 内にしか効かずピッコマ本体カードへ届かないため、意図的に別の <style> を document.head へ
 * 追加する。属性セレクタでの一括表示/非表示により、フィルタ切替のたびに大量の <li> を1件ずつ JS で
 * 走査・書き換える必要がなくなる(全件ロードで数千〜1万9千件になっても切替が重くならない)。
 */
function ensureLightDomFilterStyles(): void {
  if (lightDomFilterStylesInjected) return;
  lightDomFilterStylesInjected = true;
  const style = document.createElement('style');
  style.setAttribute('data-pk-filter-styles', '1');
  style.textContent = [
    'li[data-pk-pending="1"] { display: none !important; }',
    'body[data-pk-hide-manga] li[data-pk-medium="manga"] { display: none !important; }',
    'body[data-pk-hide-novel] li[data-pk-medium="novel"] { display: none !important; }',
    'body[data-pk-hide-webtoon] li[data-pk-medium="webtoon"] { display: none !important; }',
    'body[data-pk-hide-apponly] li[data-pk-apponly="1"] { display: none !important; }',
    'body[data-pk-hide-duplicates] li[data-pk-duplicate="1"] { display: none !important; }',
  ].join('\n');
  document.head.appendChild(style);
}

/** 媒体フィルタを実DOM(元からの30件+注入分+ピッコマ純正ロード分)の表示/非表示へ適用する。
 * body の真偽属性を4つ切り替えるだけ(O(1))。実際の表示/非表示は CSS 属性セレクタ
 * (ensureLightDomFilterStyles)がブラウザ側で処理するため、要素数が多くても切替は軽い。 */
export function applyFilters(): void {
  const { show, excludeAppOnly, excludeDuplicates } = getState().settings.filters;
  const root = document.body;
  root.toggleAttribute('data-pk-hide-manga', !show.manga);
  root.toggleAttribute('data-pk-hide-novel', !show.novel);
  root.toggleAttribute('data-pk-hide-webtoon', !show.webtoon);
  root.toggleAttribute('data-pk-hide-apponly', !!excludeAppOnly);
  // excludeDuplicates は新設フィールドのため、この項目を持たない旧エクスポートを import した直後は
  // undefined になり得る(toggleAttribute に undefined を渡すと force 未指定扱いになり意図せずトグル
  // してしまう) -- !! で必ず真偽値に正規化する。
  root.toggleAttribute('data-pk-hide-duplicates', !!excludeDuplicates);
}

/** 同一商品を指す2つ目以降の <li> に data-pk-duplicate を付与する(DOM順で最初に現れた1枚だけ残す)。
 * 由来(ピッコマ純正/当拡張の注入)を問わず、見えている全カードを対象にする。 */
function markDuplicateProducts(): void {
  const seen = new Set<string>();
  document.querySelectorAll<HTMLAnchorElement>('a[href*="/web/product/"]').forEach((a) => {
    const key = productKeyFromUrl(a.href);
    if (!key) return;
    const li = a.closest('li');
    if (!li) return;
    if (seen.has(key)) {
      li.setAttribute('data-pk-duplicate', '1');
    } else {
      seen.add(key);
      li.removeAttribute('data-pk-duplicate');
    }
  });
}

/**
 * 分類結果を classification マップへ記録し、対応する実DOMの <li> へ data-pk-medium/data-pk-apponly を
 * 付与する。マップ更新だけでは CSS 属性方式のフィルタは効かない(DOM側のタグ付けが無いと
 * body[data-pk-hide-*] のセレクタが対象を拾えない) -- 初期表示30件がフィルタを無視していたバグの原因は
 * まさにこれで、mount 時の初回取得がマップだけ更新して DOM 側を更新していなかった。分類・タグ付けの
 * 経路をここへ一本化する(以前は ensureClassified の解決ハンドラにだけこのロジックがあり、mount 時の
 * 初回取得は独自の簡略版でマップ更新のみだった)。
 * a[href*="..."] の部分一致は ID の桁が異なる別商品に誤爆し得るため、productKeyFromUrl による厳密な
 * 境界一致で照合する。
 */
function tagClassifiedProducts(products: RealGridProduct[]): void {
  const byKey = new Map<string, RealGridProduct>();
  for (const p of products) byKey.set(String(p.id), p);
  document.querySelectorAll<HTMLAnchorElement>('a[href*="/web/product/"]').forEach((a) => {
    const key = productKeyFromUrl(a.href);
    if (!key) return;
    const p = byKey.get(key);
    if (!p) return;
    const li = a.closest('li');
    if (!li) return;
    const info = classify(p);
    classification.set(key, info);
    li.removeAttribute('data-pk-pending');
    li.setAttribute('data-pk-medium', info.medium);
    if (info.isAppOnly) li.setAttribute('data-pk-apponly', '1');
    else li.removeAttribute('data-pk-apponly');
  });
}

/** 未分類の実DOM要素(ピッコマ純正ロード分など、当モジュールが取得していない商品)を、DOM順の位置から
 * page_id を逆算して分類する。ピッコマの並び順は一覧APIと同一のため、N番目の要素は必ず ceil(N/30)
 * ページ目に含まれる。取得できるまでは data-pk-pending を付けて一旦隠す(フィルタの約束を破らない)。
 *
 * 実運用で発覚したバグ(Webtoon 等が完全には除外されない)の原因: 未分類判定を「商品キー単位の
 * classification マップ」だけで行っており、同じ商品を指す2つ目の DOM 要素(ピッコマ純正の無限
 * スクロールが、当モジュールが自前注入/分類済みの商品を独自の内部カーソルで再度差し込んだ場合に
 * 起こり得る)は、キーが既に classification に載っているという理由だけで早期returnし、その
 * 「2つ目の要素自身」には data-pk-medium が一切付与されないまま残っていた。CSS属性方式のフィルタは
 * 属性が無い要素には効かないため、その重複要素だけがフィルタを無視して表示され続けていた。
 * 対策: 要素自身の data-pk-medium 属性の有無で判定し、キーは既知だが要素が未タグの場合はキャッシュ
 * 済みの分類結果を新規フェッチ無しでその場に適用する。 */
function ensureClassified(): void {
  const anchors = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href*="/web/product/"]'));
  anchors.forEach((a, idx) => {
    const key = productKeyFromUrl(a.href);
    if (!key) return;
    const li = a.closest('li');
    if (!li || li.hasAttribute('data-pk-medium')) return;

    const cached = classification.get(key);
    if (cached) {
      li.removeAttribute('data-pk-pending');
      li.setAttribute('data-pk-medium', cached.medium);
      if (cached.isAppOnly) li.setAttribute('data-pk-apponly', '1');
      else li.removeAttribute('data-pk-apponly');
      return;
    }

    li.setAttribute('data-pk-pending', '1');
    const pageId = pageIdForIndex(idx + 1, PER_PAGE);
    void sharedLoader
      .load(pageId)
      .then((page) => tagClassifiedProducts(page.products))
      .catch(() => {
        // 分類できなくても機能を止めない。取得失敗時は表示のまま維持する(過剰に隠さない)。
        li.removeAttribute('data-pk-pending');
      });
  });
}

/** 初期表示30件を分類し、以後フィルタ変更・ピッコマ純正ロードの両方に追従する。main.tsx から一度だけ呼ぶ。 */
export function mountRealGridFiltering(): void {
  if (!getParams()) return;
  ensureLightDomFilterStyles();
  subscribe(applyFilters);
  void sharedLoader
    .load(1)
    .then((page) => {
      knownTotalPage = page.total_page;
      tagClassifiedProducts(page.products);
      applyFilters();
      markDuplicateProducts();
    })
    .catch(() => undefined);
  ensureClassified();
  markDuplicateProducts();
  const observer = new MutationObserver(() => {
    try {
      ensureClassified();
      markDuplicateProducts();
    } catch {
      observer.disconnect();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

async function runLoad(
  toPage: number | null, // null = 真の末尾(total_page)まで
  onProgress?: (p: LoadProgress) => void,
  isCancelled: () => boolean = () => false,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const first = await sharedLoader.load(1);
    injectProducts(first.products);
    const totalPage = first.total_page;
    const totalCount = first.total_count;
    knownTotalPage = totalPage;
    let loadedCount = first.products.length;
    onProgress?.({ page: 1, totalPage, loadedCount, totalCount });

    const upper = toPage === null ? totalPage : Math.min(toPage, totalPage);
    const pageIds: number[] = [];
    for (let p = 2; p <= upper; p++) pageIds.push(p);
    let cursor = 0;
    const worker = async (): Promise<void> => {
      while (cursor < pageIds.length) {
        if (isCancelled()) return;
        const pageId = pageIds[cursor++];
        const page = await sharedLoader.load(pageId);
        injectProducts(page.products);
        loadedCount += page.products.length;
        onProgress?.({ page: pageId, totalPage, loadedCount, totalCount });
        if (cursor < pageIds.length) await sleep(150);
      }
    };
    await Promise.all(Array.from({ length: Math.min(2, Math.max(pageIds.length, 1)) }, () => worker()));
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** 真の末尾(total_page)まで全ページを本体グリッドへ注入する(重い。スクロールは動かさない)。 */
export function loadAll(onProgress?: (p: LoadProgress) => void): RunHandle {
  let cancelled = false;
  const done = runLoad(null, onProgress, () => cancelled);
  return { cancel: () => (cancelled = true), done };
}

/** 指定ページまで本体グリッドへ注入し、そのページの最後の作品へスクロールする(範囲ピッカー用。
 * 「そこまでロードして連れて行ってほしい」という意図に合わせ、注入だけで終わらせない)。 */
export function loadUpTo(targetPage: number, onProgress?: (p: LoadProgress) => void): RunHandle {
  let cancelled = false;
  const target = Math.max(1, Math.floor(targetPage));
  const done = runLoad(target, onProgress, () => cancelled).then(async (result) => {
    if (result.ok) {
      try {
        const upper = Math.min(target, knownTotalPage ?? target);
        const page = await sharedLoader.load(upper);
        const last = page.products[page.products.length - 1];
        if (last) scrollToProduct(String(last.id));
      } catch {
        // スクロールできなくても注入自体は完了しているため致命的ではない。
      }
    }
    return result;
  });
  return { cancel: () => (cancelled = true), done };
}

/**
 * 「最下部へ」— 今読み込まれている範囲の末尾へスクロールするだけ(API取得は一切しない、軽量・同期)。
 * このスクロール自体がピッコマ純正の無限スクロールの発火条件に触れるため、ピッコマ自身がさらに
 * ロードすることがある(想定どおり)。その分は ensureClassified が追って分類・フィルタする。
 */
export function jumpToBottom(): void {
  const grid = findGrid();
  grid?.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'end' });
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
      let totalCount = 0;
      let loadedCount = 0;
      for (let p = 1; p <= totalPage; p++) {
        if (cancelled) return { ok: false, error: 'キャンセルされました' };
        const page = await sharedLoader.load(p);
        totalPage = page.total_page;
        totalCount = page.total_count;
        knownTotalPage = totalPage;
        loadedCount += page.products.length;
        injectProducts(page.products);
        onProgress?.({ page: p, totalPage, loadedCount, totalCount });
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

