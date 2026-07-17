// Panel(Preact) と extendedOverlay(素のDOM、ピッコマ本体カード用)の両方から同じ状態を読み書きする
// 単一の購読可能ストア。以前は両者が個別に createStorage() を呼んでおり、本体ページでの星ボタン操作が
// パネルの保存一覧に反映されないバグの原因だった。1本の dist/*.user.js にバンドルされ同一JS実行
// コンテキストで動くため、購読(subscribe)だけで確実に同期できる(イベントバス等は不要)。
import { createStorage } from '../core/storage';
import { emptyState, exportState, importInto, mergeState, type AppState } from '../core/sync';
import { toggleSaved, type ToggleSavedInput } from '../core/saved';
import { buildSearchLinks } from '../core/search';
import type { Medium } from '../core/media';

const STORAGE_KEY = 'pk_state_v1';
const now = (): string => new Date().toISOString();

type Listener = () => void;

let state: AppState = emptyState();
let loaded = false;
// 初回の storage.get() が終わる前に persist() が呼ばれたか(星トグル・インポート等)。
let hadWriteBeforeLoad = false;
const listeners = new Set<Listener>();
const storage = createStorage();

function notify(): void {
  for (const l of listeners) l();
}

// storage.get() は GM.getValue 経由だと本物の非同期(メッセージパッシング)になりうり、解決までの間に
// パネルからの操作(星トグル・インポート等)が先に state を更新することがある。実運用で発覚したバグ
// (インポートしても保存一覧に反映されない/星を押しても保存されない)の原因は二重にあった:
// (1) 単純に state = saved と上書きしていたため、読み込み完了時に読み込み前の操作がメモリ上で
//     消えていた。(2) それとは別に、読み込み前の persist() が storage.set() で即書き込んでいたため、
//     まだ読み終えていない過去のストレージ内容(前回セッションの保存済みデータ等)をディスク上で
//     上書きして消してしまっていた -- 読み込み(get)の結果が返ってくる前に書き込み(set)が先に
//     ディスクへ届くと、後から get が返す値そのものが既に欠落した状態になり、あとでいくら
//     マージしても失われたデータは戻らない。
// 対策: 読み込み前は persist() が state とリスナー通知はその場で即座に行いつつ(UIの体感は変えない)、
// 実ディスクへの書き込みだけを読み込み完了まで遅らせる(下記 persist())。読み込み完了時は、読み込み前に
// 書き込みが1回でもあった場合に限り、mergeState で解決した最終形を1回だけ書き戻す。
const loadPromise: Promise<void> = (async () => {
  const saved = (await storage.get(STORAGE_KEY)) as AppState | undefined;
  if (saved) state = mergeState(state, saved);
  loaded = true;
  if (hadWriteBeforeLoad) void storage.set(STORAGE_KEY, state);
  notify();
})();

function persist(next: AppState): void {
  state = next;
  if (loaded) {
    void storage.set(STORAGE_KEY, next);
  } else {
    hadWriteBeforeLoad = true;
  }
  notify();
}

export function getState(): AppState {
  return state;
}

export function isLoaded(): boolean {
  return loaded;
}

export function whenLoaded(): Promise<void> {
  return loadPromise;
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function toggleStar(input: ToggleSavedInput): void {
  const next = toggleSaved(state.saved_items, input, now());
  persist({ ...state, saved_items: next });
}

/** 保存済み(未削除)を全件 tombstone(deleted_at) にする。物理削除しないのは D3 のマージ/エクスポート
 * ラウンドトリップで削除が tombstone として正しく伝播する既存の仕組みに乗せるため。 */
export function deleteAllSaved(): void {
  const nowTs = now();
  const next = state.saved_items.map((item) =>
    item.deleted_at === null ? { ...item, deleted_at: nowTs, updated_at: nowTs } : item,
  );
  persist({ ...state, saved_items: next });
}

export function toggleFilterMedium(medium: Medium): void {
  const show = { ...state.settings.filters.show, [medium]: !state.settings.filters.show[medium] };
  persist({
    ...state,
    settings: { ...state.settings, filters: { ...state.settings.filters, show, updated_at: now() } },
  });
}

export function toggleExcludeAppOnly(): void {
  persist({
    ...state,
    settings: {
      ...state.settings,
      filters: {
        ...state.settings.filters,
        excludeAppOnly: !state.settings.filters.excludeAppOnly,
        updated_at: now(),
      },
    },
  });
}

export type SavedViewMode = 'grid' | 'list';

/** 保存一覧の表示設定(グリッド/リスト・列数)。settings.ui は既存の拡張可能フィールドを流用する。 */
export function getSavedViewMode(): SavedViewMode {
  return state.settings.ui.savedViewMode === 'list' ? 'list' : 'grid';
}

export function getSavedGridColumns(): number {
  const v = state.settings.ui.savedGridColumns;
  return typeof v === 'number' && v >= 2 && v <= 4 ? v : 2;
}

export function setSavedViewMode(mode: SavedViewMode): void {
  persist({
    ...state,
    settings: { ...state.settings, ui: { ...state.settings.ui, savedViewMode: mode, updated_at: now() } },
  });
}

export function setSavedGridColumns(columns: number): void {
  persist({
    ...state,
    settings: { ...state.settings, ui: { ...state.settings.ui, savedGridColumns: columns, updated_at: now() } },
  });
}

export function recordLastViewed(
  genreKey: string,
  item: { product_key: string; title: string; url: string },
): void {
  persist({
    ...state,
    last_viewed: {
      ...state.last_viewed,
      [genreKey]: { ...item, viewed_at: now() },
    },
  });
}

export function openSearch(title: string): void {
  const links = buildSearchLinks(state.settings.external_search_templates.items, title);
  for (const link of links) window.open(link.url, '_blank', 'noopener');
}

export function doExportText(): string {
  return exportState(state);
}

export function doImportText(text: string): { ok: true } | { ok: false; error: string } {
  const result = importInto(state, text);
  if (!result.ok) return { ok: false, error: result.error };
  persist(result.state);
  return { ok: true };
}

export async function doImportFile(file: File): Promise<{ ok: true } | { ok: false; error: string }> {
  const text = await file.text();
  return doImportText(text);
}

type SaveFilePicker = (options: {
  suggestedName?: string;
  types?: { description: string; accept: Record<string, string[]> }[];
}) => Promise<{ createWritable: () => Promise<{ write: (data: string) => Promise<void>; close: () => Promise<void> }> }>;

/**
 * 指定した保存先へダウンロード。File System Access API (showSaveFilePicker) が使えれば保存先を
 * 選ばせる。Safari(mac/iOS とも) は未対応の既知の制約 -- そこでは Blob+<a download> にフォールバック
 * し、ダウンロードフォルダへの自動保存になる(生成されるファイル自体は同一)。
 */
export async function doExportFile(): Promise<void> {
  const json = doExportText();
  const suggestedName = `pikkoma-export-${Date.now()}.json`;
  const picker = (window as unknown as { showSaveFilePicker?: SaveFilePicker }).showSaveFilePicker;
  if (picker) {
    try {
      const handle = await picker({
        suggestedName,
        types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }],
      });
      const writable = await handle.createWritable();
      await writable.write(json);
      await writable.close();
      return;
    } catch (e) {
      // ユーザーが保存先ダイアログをキャンセルした場合(AbortError)だけは明示的な取消として何もしない。
      // それ以外のエラー(例: ユーザースクリプトのサンドボックス化された実行コンテキストで
      // showSaveFilePicker 自体が使えない等)は、以前は誤って握りつぶしていた -- 下のフォールバックへ進む。
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
  }
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = suggestedName;
  a.click();
  URL.revokeObjectURL(url);
}
