// 拡張モード: piccoma 純正の一覧グリッドはそのまま、各カードに星/検索/コピーを重畳するだけの非侵襲な機能。
// 実 DOM のセレクタは recon で確認済みの事実だけを前提にする: 作品URLは /web/product/{id}、タイトルは
// .PCOM-prdList_title span（隣接する .PCOM-prdList_campaign の販促文言と混同しない）。
// それ以外は一切前提を置かず、見つからなければ何もしない（R9: graceful degradation）。
import { isSaved } from '../core/saved';
import { buildSearchLinks } from '../core/search';
import { productKeyFromUrl } from '../core/product-key';
import { parseListParams } from '../core/api';
import { getState, subscribe, toggleStar, recordLastViewed, isLoaded, whenLoaded } from './store';
import { allStyles } from './styles';

function currentGenreKey(): string | null {
  const params = parseListParams(window.location.href);
  // list_type を含めるのは、ジャンルIDとテーマIDが別の意味空間のため(例: ジャンル1とテーマ1が
  // result_id だけ見ると衝突し、最後に見た/ページキャッシュが混同されてしまう)。
  return params ? `${params.list_type}:${params.result_id}:${params.sort_type}` : null;
}

const PROCESSED_ATTR = 'data-pk-overlay';

const STAR_OUTLINE =
  '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
  '<path d="M12 3.5l2.47 5.01 5.53.8-4 3.9.94 5.5L12 16.9l-4.94 2.6.94-5.5-4-3.9 5.53-.8L12 3.5z" ' +
  'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const STAR_FILLED =
  '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
  '<path d="M12 3.5l2.47 5.01 5.53.8-4 3.9.94 5.5L12 16.9l-4.94 2.6.94-5.5-4-3.9 5.53-.8L12 3.5z" ' +
  'fill="currentColor" stroke="none"/></svg>';
const SEARCH_ICON =
  '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
  '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
  '<line x1="15.2" y1="15.2" x2="20" y2="20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const COPY_ICON =
  '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
  '<rect x="8" y="8" width="12" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
  '<path d="M5.5 15.5h-1a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1" ' +
  'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const CHECK_ICON =
  '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
  '<path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="1.8" ' +
  'stroke-linecap="round" stroke-linejoin="round"/></svg>';

/**
 * タイトルは必ず .PCOM-prdList_title span（recon確認済み）から取る。anchor.textContent への広い
 * フォールバックは、隣接する .PCOM-prdList_campaign の販促文言（例:「3巻分無料」）まで拾ってしまうため
 * 使わない（実運用で発覚した混入バグの直接原因）。
 */
function titleFromAnchor(anchor: HTMLAnchorElement): string {
  const structured = anchor.querySelector('.PCOM-prdList_title span')?.textContent?.trim();
  if (structured) return structured;
  return anchor.getAttribute('aria-label') ?? anchor.title ?? '';
}

/**
 * サムネイルURL。lazysizes 由来のカード(recon確認済み)は遅延ロード前だと src がプレースホルダの
 * ことがあるため data-original を優先し、無ければ src にフォールバックする。
 */
function thumbnailFromAnchor(anchor: HTMLAnchorElement): string {
  const img = anchor.querySelector('img');
  return img?.getAttribute('data-original') || img?.getAttribute('src') || '';
}

function decorateAnchor(anchor: HTMLAnchorElement, productKey: string): void {
  anchor.setAttribute(PROCESSED_ATTR, '1');
  const container = anchor.parentElement ?? anchor;
  if (getComputedStyle(container).position === 'static') {
    container.style.position = 'relative';
  }

  const host = document.createElement('span');
  host.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = allStyles;
  shadow.appendChild(style);

  const starBtn = document.createElement('button');
  starBtn.type = 'button';
  starBtn.setAttribute('data-testid', 'pk-card-star');
  starBtn.className = 'pk-overlay__badge pk-overlay__badge--star';
  starBtn.style.pointerEvents = 'auto';

  const searchBtn = document.createElement('button');
  searchBtn.type = 'button';
  searchBtn.setAttribute('data-testid', 'pk-card-search');
  searchBtn.setAttribute('aria-label', '外部検索で開く');
  searchBtn.className = 'pk-overlay__badge pk-overlay__badge--search';
  searchBtn.style.pointerEvents = 'auto';
  searchBtn.innerHTML = SEARCH_ICON;

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.setAttribute('data-testid', 'pk-card-copy');
  copyBtn.setAttribute('aria-label', 'タイトルをコピー');
  copyBtn.className = 'pk-overlay__badge pk-overlay__badge--copy';
  copyBtn.style.pointerEvents = 'auto';
  copyBtn.innerHTML = COPY_ICON;

  const lastViewedPill = document.createElement('span');
  lastViewedPill.className = 'pk-overlay__last-viewed';
  lastViewedPill.textContent = '最後に見た';
  lastViewedPill.style.display = 'none';

  const syncStarVisual = (savedNow: boolean): void => {
    starBtn.innerHTML = savedNow ? STAR_FILLED : STAR_OUTLINE;
    starBtn.classList.toggle('is-active', savedNow);
    starBtn.setAttribute('aria-pressed', String(savedNow));
    starBtn.setAttribute('aria-label', savedNow ? 'お気に入りから外す' : 'お気に入りに追加');
  };
  const refresh = (): void => {
    syncStarVisual(isSaved(getState().saved_items, productKey, 'favorite'));
    const genreKey = currentGenreKey();
    const isLastViewed = !!genreKey && getState().last_viewed[genreKey]?.product_key === productKey;
    lastViewedPill.style.display = isLastViewed ? '' : 'none';
  };
  refresh();
  if (!isLoaded()) void whenLoaded().then(refresh);
  const unsubscribe = subscribe(refresh);
  new MutationObserver((_muts, obs) => {
    if (!document.contains(host)) {
      unsubscribe();
      obs.disconnect();
    }
  }).observe(document.body, { childList: true, subtree: true });

  starBtn.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleStar({
      product_key: productKey,
      list_type: 'favorite',
      title: titleFromAnchor(anchor),
      url: anchor.href,
      thumbnail_url: thumbnailFromAnchor(anchor),
    });
  });

  searchBtn.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    const links = buildSearchLinks(getState().settings.external_search_templates.items, titleFromAnchor(anchor));
    for (const link of links) window.open(link.url, '_blank', 'noopener');
  });

  copyBtn.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    void navigator.clipboard?.writeText(titleFromAnchor(anchor)).then(() => {
      copyBtn.innerHTML = CHECK_ICON;
      setTimeout(() => {
        copyBtn.innerHTML = COPY_ICON;
      }, 1200);
    }).catch(() => undefined);
  });

  // 実際に読みに行った(=カード本体をクリックした)時だけ「最後に見た」を記録する。遷移は妨げない。
  anchor.addEventListener('click', () => {
    const genreKey = currentGenreKey();
    if (!genreKey) return;
    recordLastViewed(genreKey, { product_key: productKey, title: titleFromAnchor(anchor), url: anchor.href });
  });

  shadow.append(starBtn, searchBtn, copyBtn, lastViewedPill);
  container.appendChild(host);
}

function scan(): void {
  const anchors = document.querySelectorAll<HTMLAnchorElement>(
    `a[href*="/web/product/"]:not([${PROCESSED_ATTR}])`,
  );
  for (const anchor of anchors) {
    const key = productKeyFromUrl(anchor.href);
    if (key) decorateAnchor(anchor, key);
  }
}

/** piccoma 純正カード(+ realGridLoader が注入したカード)への非侵襲な重畳。
 * 前提(セレクタ)が崩れても例外を投げず、無効化するだけ。 */
export function mountExtendedOverlay(): void {
  try {
    scan();
    const observer = new MutationObserver(() => {
      try {
        scan();
      } catch {
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  } catch {
    // セレクタ前提が崩れていても、ページ本来の動作を邪魔しない。
  }
}
