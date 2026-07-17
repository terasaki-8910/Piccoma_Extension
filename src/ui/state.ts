// 注入UIの状態管理フック。core/* の純関数/ファクトリを束ね、ストレージ永続化・自前ビューモードの
// 段階ロード・媒体フィルタ・保存トグル・外部検索・インポート/エクスポートを1箇所にまとめる。
import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { createStorage } from '../core/storage';
import { emptyState, exportState, importInto, type AppState } from '../core/sync';
import { parseListParams, nextPageUrl, type ListParams } from '../core/api';
import { classifyMedium, filterProducts, type Medium } from '../core/media';
import { productKeyFromItem } from '../core/product-key';
import { toggleSaved, activeSaved, isSaved, type ListType } from '../core/saved';
import { pageIdForIndex } from '../core/paging';
import { createPageLoader, type PageLoader } from '../core/loader';
import { buildSearchLinks } from '../core/search';

const STORAGE_KEY = 'pk_state_v1';

export interface ProductItem {
  id: number | string;
  title: string;
  img?: string;
  is_novel?: number;
  is_smartoon?: number;
  is_appOnly?: number;
  [key: string]: unknown;
}

interface ListPage {
  products: ProductItem[];
  total_page: number;
  total_count: number;
}

const now = (): string => new Date().toISOString();

function genreKeyFrom(params: ListParams): string {
  return `${params.result_id}:${params.sort_type}`;
}

export function usePikkomaState() {
  const storage = useMemo(() => createStorage(), []);
  const [appState, setAppState] = useState<AppState>(() => emptyState());
  const [panelOpen, setPanelOpen] = useState(false);
  const [selfViewActive, setSelfViewActive] = useState(false);
  const [loadedPages, setLoadedPages] = useState<Record<number, ProductItem[]>>({});
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [totalPage, setTotalPage] = useState<number | null>(null);
  const [degraded, setDegraded] = useState(false);
  const [exportOutput, setExportOutput] = useState('');
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const listParams = useMemo<ListParams | null>(() => parseListParams(window.location.href), []);
  const genreKey = listParams ? genreKeyFrom(listParams) : null;

  const loaderRef = useRef<PageLoader<ListPage> | null>(null);
  if (!loaderRef.current && listParams) {
    const params = listParams;
    loaderRef.current = createPageLoader<ListPage>({
      concurrency: 2,
      intervalMs: 150,
      fetchPage: async (pageId) => {
        const res = await fetch(nextPageUrl(params, pageId));
        const json = (await res.json()) as { data: ListPage };
        return json.data;
      },
    });
  }

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const saved = (await storage.get(STORAGE_KEY)) as AppState | undefined;
      if (!cancelled && saved) setAppState(saved);
    })();
    return () => {
      cancelled = true;
    };
  }, [storage]);

  const persist = useCallback(
    (next: AppState) => {
      setAppState(next);
      void storage.set(STORAGE_KEY, next);
    },
    [storage],
  );

  const togglePanel = useCallback(() => setPanelOpen((v) => !v), []);
  const closePanel = useCallback(() => setPanelOpen(false), []);

  const toggleFilterMedium = useCallback(
    (medium: Medium) => {
      const show = { ...appState.settings.filters.show, [medium]: !appState.settings.filters.show[medium] };
      persist({
        ...appState,
        settings: {
          ...appState.settings,
          filters: { ...appState.settings.filters, show, updated_at: now() },
        },
      });
    },
    [appState, persist],
  );

  const toggleExcludeAppOnly = useCallback(() => {
    persist({
      ...appState,
      settings: {
        ...appState.settings,
        filters: {
          ...appState.settings.filters,
          excludeAppOnly: !appState.settings.filters.excludeAppOnly,
          updated_at: now(),
        },
      },
    });
  }, [appState, persist]);

  const loadAll = useCallback(async () => {
    setSelfViewActive(true);
    const loader = loaderRef.current;
    if (!loader) {
      setDegraded(true);
      return;
    }
    try {
      const page1 = await loader.load(1);
      setTotalCount(page1.total_count);
      setTotalPage(page1.total_page);
      setLoadedPages((prev) => ({ ...prev, 1: page1.products }));
      setDegraded(false);
    } catch {
      setDegraded(true);
    }
  }, []);

  const jumpBottom = useCallback(async () => {
    const loader = loaderRef.current;
    if (!loader) {
      setDegraded(true);
      return;
    }
    try {
      let tp = totalPage;
      if (!tp) {
        const page1 = await loader.load(1);
        tp = page1.total_page;
        setTotalCount(page1.total_count);
        setTotalPage(tp);
        setLoadedPages((prev) => ({ ...prev, 1: page1.products }));
      }
      const pages = await loader.loadRange(1, tp);
      const merged: Record<number, ProductItem[]> = {};
      pages.forEach((p, i) => {
        merged[i + 1] = p.products;
      });
      setLoadedPages(merged);
      setTotalCount(pages[pages.length - 1]?.total_count ?? totalCount);
      setDegraded(false);
    } catch {
      setDegraded(true);
    }
  }, [totalPage, totalCount]);

  const jumpToIndex = useCallback(async (n: number) => {
    const loader = loaderRef.current;
    if (!loader || !Number.isFinite(n) || n < 1) return;
    const pageId = pageIdForIndex(Math.floor(n));
    try {
      const page = await loader.load(pageId);
      setTotalCount(page.total_count);
      setTotalPage(page.total_page);
      setLoadedPages((prev) => ({ ...prev, [pageId]: page.products }));
      setSelfViewActive(true);
      setDegraded(false);
    } catch {
      setDegraded(true);
    }
  }, []);

  const allItems = useMemo<ProductItem[]>(() => {
    const pageIds = Object.keys(loadedPages)
      .map(Number)
      .sort((a, b) => a - b);
    return pageIds.flatMap((id) => loadedPages[id]);
  }, [loadedPages]);

  const visibleItems = useMemo(
    () =>
      filterProducts(allItems, {
        show: appState.settings.filters.show,
        excludeAppOnly: appState.settings.filters.excludeAppOnly,
      }),
    [allItems, appState.settings.filters],
  );

  const productUrl = (product_key: string): string => `https://piccoma.com/web/product/${product_key}`;

  const toggleStar = useCallback(
    (item: ProductItem, listType: ListType = 'favorite') => {
      const product_key = productKeyFromItem(item);
      const next = toggleSaved(
        appState.saved_items,
        {
          product_key,
          list_type: listType,
          title: item.title,
          url: productUrl(product_key),
          thumbnail_url: typeof item.img === 'string' ? item.img : '',
        },
        now(),
      );
      persist({ ...appState, saved_items: next });
    },
    [appState, persist],
  );

  const recordLastViewed = useCallback(
    (item: ProductItem) => {
      if (!genreKey) return;
      const product_key = productKeyFromItem(item);
      persist({
        ...appState,
        last_viewed: {
          ...appState.last_viewed,
          [genreKey]: { product_key, title: item.title, url: productUrl(product_key), viewed_at: now() },
        },
      });
    },
    [appState, genreKey, persist],
  );

  const openSearch = useCallback(
    (item: ProductItem) => {
      const links = buildSearchLinks(appState.settings.external_search_templates.items, item.title);
      for (const link of links) window.open(link.url, '_blank', 'noopener');
    },
    [appState.settings.external_search_templates.items],
  );

  const doExport = useCallback(() => {
    const json = exportState(appState);
    setExportOutput(json);
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pikkoma-export-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // ダウンロードに失敗しても pk-export-output への出力は成立させる。
    }
    void navigator.clipboard?.writeText(json).catch(() => undefined);
  }, [appState]);

  const doImport = useCallback(() => {
    const result = importInto(appState, importText);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    setImportError(null);
    persist(result.state);
  }, [appState, importText, persist]);

  return {
    appState,
    panelOpen,
    togglePanel,
    closePanel,
    selfViewActive,
    loadAll,
    jumpBottom,
    jumpToIndex,
    degraded,
    totalCount,
    totalPage,
    visibleItems,
    toggleFilterMedium,
    toggleExcludeAppOnly,
    toggleStar,
    isItemSaved: (product_key: string, listType: ListType = 'favorite') =>
      isSaved(appState.saved_items, product_key, listType),
    recordLastViewed,
    lastViewedKey: genreKey ? (appState.last_viewed[genreKey]?.product_key ?? null) : null,
    openSearch,
    savedItems: activeSaved(appState.saved_items),
    exportOutput,
    doExport,
    importText,
    setImportText,
    doImport,
    importError,
    classifyMedium,
  };
}

export type PikkomaState = ReturnType<typeof usePikkomaState>;
