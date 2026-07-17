// パネル(Preact)用の薄いフック。永続化・保存トグル・検索テンプレ等は store.ts(単体ストア、
// extendedOverlay.ts とも共有)に集約されている。ここでは購読して再描画する責務と、実グリッドへの
// ロード/ジャンプ操作(realGridLoader.ts)の進捗・キャンセルという Panel 固有の UI 状態だけを持つ。
import { useCallback, useEffect, useState } from 'preact/hooks';
import * as store from './store';
import { parseListParams } from '../core/api';
import type { Medium } from '../core/media';
import { loadAll, jumpToBottom, jumpToTitle, type LoadProgress, type RunHandle } from './realGridLoader';

function genreKeyFromUrl(): string | null {
  const params = parseListParams(window.location.href);
  return params ? `${params.result_id}:${params.sort_type}` : null;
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

  useEffect(() => store.subscribe(() => setAppState(store.getState())), []);

  const togglePanel = useCallback(() => setPanelOpen((v) => !v), []);
  const closePanel = useCallback(() => setPanelOpen(false), []);

  const startRun = useCallback((handle: RunHandle) => {
    setActiveRun(handle);
    setRunError(null);
    void handle.done.then((result) => {
      setActiveRun(null);
      setProgress(null);
      if (!result.ok) setRunError(result.error);
    });
  }, []);

  const doLoadAll = useCallback(() => startRun(loadAll((p) => setProgress(p))), [startRun]);
  const doJumpBottom = useCallback(() => startRun(jumpToBottom((p) => setProgress(p))), [startRun]);
  const doJumpTitle = useCallback(() => {
    if (!jumpTitleValue.trim()) return;
    startRun(jumpToTitle(jumpTitleValue, (p) => setProgress(p)));
  }, [jumpTitleValue, startRun]);
  const cancelRun = useCallback(() => activeRun?.cancel(), [activeRun]);

  const toggleFilterMedium = useCallback((medium: Medium) => store.toggleFilterMedium(medium), []);
  const toggleExcludeAppOnly = useCallback(() => store.toggleExcludeAppOnly(), []);

  const [exportOutput, setExportOutput] = useState('');
  const doExport = useCallback(() => {
    setExportOutput(store.doExportText());
    void store.doExportFile();
  }, []);

  const doImportText = useCallback(() => {
    const result = store.doImportText(importText);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    setImportError(null);
    setImportText('');
  }, [importText]);

  const doImportFile = useCallback(async (file: File) => {
    const result = await store.doImportFile(file);
    if (!result.ok) setImportError(result.error);
    else setImportError(null);
  }, []);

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
    jumpTitleValue,
    setJumpTitleValue,
    doJumpTitle,
    toggleFilterMedium,
    toggleExcludeAppOnly,
    savedItems: store.getState().saved_items.filter((i) => i.deleted_at === null),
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
  };
}

export type PikkomaState = ReturnType<typeof usePikkomaState>;
