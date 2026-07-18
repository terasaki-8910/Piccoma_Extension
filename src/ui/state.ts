// パネル(Preact)用の薄いフック。永続化・保存トグル等は store.ts(単体ストア)に集約されている。
// ここでは購読して再描画する責務と、実グリッドへのロード/ジャンプ操作(realGridLoader.ts)の
// 進捗・キャンセルという Panel 固有の UI 状態だけを持つ。
import { useCallback, useEffect, useState } from 'preact/hooks';
import * as store from './store';
import { parseListParams } from '../core/api';
import type { Medium } from '../core/media';
import { computeTickPages } from '../core/paging';
import {
  loadAll,
  loadUpTo,
  jumpToBottom,
  jumpToTitle,
  getKnownTotalPage,
  type LoadProgress,
  type RunHandle,
} from './realGridLoader';

function genreKeyFromUrl(): string | null {
  const params = parseListParams(window.location.href);
  // list_type を含めるのは、ジャンルIDとテーマIDが別の意味空間のため(result_id だけでは衝突し得る)。
  return params ? `${params.list_type}:${params.result_id}:${params.sort_type}` : null;
}

export function usePikkomaState() {
  const [appState, setAppState] = useState(store.getState());
  const [panelOpen, setPanelOpen] = useState(false);
  const [progress, setProgress] = useState<LoadProgress | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [activeRun, setActiveRun] = useState<RunHandle | null>(null);
  const [jumpTitleValue, setJumpTitleValue] = useState('');
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [knownTotalPage, setKnownTotalPage] = useState<number | null>(() => getKnownTotalPage());

  useEffect(() => store.subscribe(() => setAppState(store.getState())), []);
  // total_page が判明するのは非同期(初回 fetch 後)なため、パネルを開いた時点で取り直す。
  useEffect(() => {
    setKnownTotalPage(getKnownTotalPage());
  }, [panelOpen]);
  // 他タブでの保存/インポートを、パネルを開くたびに取り込む(書き込みが無いタブは自分からは
  // 気づけないため)。
  useEffect(() => {
    if (panelOpen) void store.resyncFromStorage();
  }, [panelOpen]);

  const togglePanel = useCallback(() => setPanelOpen((v) => !v), []);
  const closePanel = useCallback(() => setPanelOpen(false), []);

  const startRun = useCallback((handle: RunHandle) => {
    setActiveRun(handle);
    setRunError(null);
    void handle.done.then((result) => {
      setActiveRun(null);
      setProgress(null);
      setKnownTotalPage(getKnownTotalPage());
      if (!result.ok) setRunError(result.error);
    });
  }, []);

  const doLoadAll = useCallback(() => startRun(loadAll((p) => setProgress(p))), [startRun]);
  const doJumpBottom = useCallback(() => jumpToBottom(), []);
  const doLoadUpTo = useCallback(
    (targetPage: number) => startRun(loadUpTo(targetPage, (p) => setProgress(p))),
    [startRun],
  );
  const doJumpTitle = useCallback(() => {
    if (!jumpTitleValue.trim()) return;
    startRun(jumpToTitle(jumpTitleValue, (p) => setProgress(p)));
  }, [jumpTitleValue, startRun]);
  const cancelRun = useCallback(() => activeRun?.cancel(), [activeRun]);

  const tickPages = knownTotalPage ? computeTickPages(knownTotalPage) : [];

  const toggleFilterMedium = useCallback((medium: Medium) => store.toggleFilterMedium(medium), []);
  const toggleExcludeAppOnly = useCallback(() => store.toggleExcludeAppOnly(), []);
  const toggleExcludeDuplicates = useCallback(() => store.toggleExcludeDuplicates(), []);

  const [exportOutput, setExportOutput] = useState('');
  const doExport = useCallback(() => {
    setExportOutput(store.doExportText());
    void store.doExportFile();
  }, []);

  const [importSuccess, setImportSuccess] = useState(false);
  const flashImportSuccess = useCallback(() => {
    setImportSuccess(true);
    setTimeout(() => setImportSuccess(false), 1500);
  }, []);

  const doImportText = useCallback(() => {
    const result = store.doImportText(importText);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    setImportError(null);
    setImportText('');
    flashImportSuccess();
  }, [importText, flashImportSuccess]);

  const doImportFile = useCallback(
    async (file: File) => {
      const result = await store.doImportFile(file);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      setImportError(null);
      flashImportSuccess();
    },
    [flashImportSuccess],
  );

  const toggleSavedStar = useCallback(
    (item: { product_key: string; list_type: 'favorite' | 'read_later'; title: string; url: string; thumbnail_url: string }) =>
      store.toggleStar(item),
    [],
  );
  const deleteAllSaved = useCallback(() => store.deleteAllSaved(), []);
  const copyTitle = useCallback((title: string) => navigator.clipboard?.writeText(title).catch(() => undefined), []);
  const setSavedViewMode = useCallback((mode: store.SavedViewMode) => store.setSavedViewMode(mode), []);
  const setSavedGridColumns = useCallback((columns: number) => store.setSavedGridColumns(columns), []);

  return {
    appState,
    panelOpen,
    togglePanel,
    closePanel,
    progress,
    runError,
    isRunning: activeRun !== null,
    cancelRun,
    doLoadAll,
    doJumpBottom,
    knownTotalPage,
    tickPages,
    doLoadUpTo,
    jumpTitleValue,
    setJumpTitleValue,
    doJumpTitle,
    toggleFilterMedium,
    toggleExcludeAppOnly,
    toggleExcludeDuplicates,
    savedItems: store.getState().saved_items.filter((i) => i.deleted_at === null),
    toggleSavedStar,
    deleteAllSaved,
    copyTitle,
    savedViewMode: store.getSavedViewMode(),
    savedGridColumns: store.getSavedGridColumns(),
    setSavedViewMode,
    setSavedGridColumns,
    lastViewedKey: (() => {
      const key = genreKeyFromUrl();
      return key ? (appState.last_viewed[key]?.product_key ?? null) : null;
    })(),
    exportOutput,
    doExport,
    importText,
    setImportText,
    doImportText,
    doImportFile,
    importError,
    importSuccess,
  };
}

export type PikkomaState = ReturnType<typeof usePikkomaState>;
