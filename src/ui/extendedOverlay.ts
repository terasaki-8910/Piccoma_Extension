// 拡張モード: piccoma 純正の一覧グリッドはそのまま、各カードに星/検索を重畳するだけの非侵襲な機能。
// 実 DOM のセレクタは recon で確認済みの唯一の事実（作品URLは /web/product/{id}）だけを前提にする。
// それ以外は一切前提を置かず、見つからなければ何もしない（R9: graceful degradation）。
import { createStorage } from '../core/storage';
import { emptyState, type AppState } from '../core/sync';
import { toggleSaved, isSaved } from '../core/saved';
import { buildSearchLinks } from '../core/search';
import { productKeyFromUrl } from '../core/product-key';
import { allStyles } from './styles';

const STORAGE_KEY = 'pk_state_v1';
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

async function loadState(): Promise<AppState> {
  const storage = createStorage();
  const saved = (await storage.get(STORAGE_KEY)) as AppState | undefined;
  return saved ?? emptyState();
}

async function saveState(state: AppState): Promise<void> {
  const storage = createStorage();
  await storage.set(STORAGE_KEY, state);
}

function titleFromAnchor(anchor: HTMLAnchorElement): string {
  return anchor.getAttribute('aria-label') ?? anchor.textContent?.trim() ?? anchor.title ?? '';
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

  const syncStarVisual = (savedNow: boolean): void => {
    starBtn.innerHTML = savedNow ? STAR_FILLED : STAR_OUTLINE;
    starBtn.classList.toggle('is-active', savedNow);
    starBtn.setAttribute('aria-pressed', String(savedNow));
    starBtn.setAttribute('aria-label', savedNow ? 'お気に入りから外す' : 'お気に入りに追加');
  };
  syncStarVisual(false);
  void loadState().then((state) => syncStarVisual(isSaved(state.saved_items, productKey, 'favorite')));

  starBtn.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    void loadState().then(async (state) => {
      const next = toggleSaved(
        state.saved_items,
        {
          product_key: productKey,
          list_type: 'favorite',
          title: titleFromAnchor(anchor),
          url: anchor.href,
        },
        new Date().toISOString(),
      );
      await saveState({ ...state, saved_items: next });
      syncStarVisual(isSaved(next, productKey, 'favorite'));
    });
  });

  searchBtn.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    void loadState().then((state) => {
      const links = buildSearchLinks(state.settings.external_search_templates.items, titleFromAnchor(anchor));
      for (const link of links) window.open(link.url, '_blank', 'noopener');
    });
  });

  shadow.append(starBtn, searchBtn);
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

/** piccoma 純正カードへの非侵襲な重畳。前提(セレクタ)が崩れても例外を投げず、無効化するだけ。 */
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
