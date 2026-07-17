import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { usePikkomaState, type PikkomaState } from './state';
import type { Medium } from '../core/media';
import type { SavedItem } from '../core/saved';
import {
  StarOutlineIcon,
  StarFilledIcon,
  CloseIcon,
  CopyIcon,
  CheckIcon,
  GridIcon,
  ListIcon,
} from './icons';

const MEDIUM_LABEL: Record<Medium, string> = { manga: '漫画', novel: 'ノベル', webtoon: 'Webtoon' };
const MEDIA: Medium[] = ['manga', 'novel', 'webtoon'];
const SAVED_GRID_COLUMNS = [2, 3, 4] as const;

export function App() {
  const s = usePikkomaState();

  return (
    <>
      <button
        type="button"
        class="pk-launch"
        data-testid="pk-launch"
        aria-haspopup="dialog"
        aria-expanded={s.panelOpen}
        aria-label={s.panelOpen ? 'ピッコマ拡張パネルを閉じる' : 'ピッコマ拡張パネルを開く'}
        onClick={s.togglePanel}
      >
        <StarOutlineIcon />
      </button>
      {s.panelOpen ? <Panel state={s} /> : null}
    </>
  );
}

function Panel({ state: s }: { state: PikkomaState }) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') s.closePanel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [s.closePanel]);

  return (
    <div class="pk-panel" data-testid="pk-panel" role="dialog" aria-label="ピッコマ拡張パネル">
      <header class="pk-panel__header">
        <h2 class="pk-panel__title">ピッコマ拡張</h2>
        <div class="pk-status">
          <span class="pk-status__dot pk-status__dot--done" aria-hidden="true" />
          <span>ローカル保存</span>
        </div>
        <button type="button" class="pk-panel__close" aria-label="パネルを閉じる" onClick={s.closePanel}>
          <CloseIcon />
        </button>
      </header>

      {/* header/footer は常に見える固定要素、この中身だけがスクロールする（パネル下部が見切れる問題の修正）。 */}
      <div class="pk-panel__body">
        <div class="pk-panel__section pk-panel__section--filters">
          <div class="pk-chips" role="group" aria-label="表示する媒体">
            {MEDIA.map((medium) => (
              <button
                key={medium}
                type="button"
                class={`pk-chip${s.appState.settings.filters.show[medium] ? ' is-active' : ''}`}
                data-testid={`pk-filter-${medium}`}
                aria-pressed={s.appState.settings.filters.show[medium]}
                onClick={() => s.toggleFilterMedium(medium)}
              >
                {MEDIUM_LABEL[medium]}
              </button>
            ))}
            <button
              type="button"
              class={`pk-chip pk-chip--ghost${s.appState.settings.filters.excludeAppOnly ? ' is-active' : ''}`}
              data-testid="pk-filter-apponly"
              aria-pressed={s.appState.settings.filters.excludeAppOnly}
              onClick={s.toggleExcludeAppOnly}
            >
              アプリ限定を除外
            </button>
          </div>
        </div>

        <div class="pk-panel__section pk-panel__section--actions">
          <button
            type="button"
            class="pk-btn"
            data-testid="pk-load-all"
            disabled={s.isRunning}
            onClick={s.doLoadAll}
          >
            全件ロード
          </button>
          <button type="button" class="pk-btn" data-testid="pk-jump-bottom" onClick={s.doJumpBottom}>
            最下部へ
          </button>
          <label class="pk-jumpto">
            <span>作品名でジャンプ</span>
            <input
              class="pk-jumpto__input pk-jumpto__input--title"
              type="text"
              inputMode="search"
              aria-label="ジャンプ先の作品タイトル"
              data-testid="pk-jump-title-input"
              placeholder="作品タイトル"
              value={s.jumpTitleValue}
              disabled={s.isRunning}
              onInput={(e) => s.setJumpTitleValue((e.target as HTMLInputElement).value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') s.doJumpTitle();
              }}
            />
          </label>
          <button
            type="button"
            class="pk-btn"
            data-testid="pk-jump-title"
            disabled={s.isRunning || !s.jumpTitleValue.trim()}
            onClick={s.doJumpTitle}
          >
            ジャンプ
          </button>
          {s.isRunning ? (
            <span class="pk-count" data-testid="pk-progress">
              {s.progress
                ? `${s.progress.page} / ${s.progress.totalPage} ページ取得中（${s.progress.loadedCount} / ${s.progress.totalCount} 作品）`
                : '取得中…'}
              <button type="button" class="pk-link" data-testid="pk-cancel-run" onClick={s.cancelRun}>
                キャンセル
              </button>
            </span>
          ) : null}
        </div>

        {s.knownTotalPage !== null && s.knownTotalPage > 1 ? (
          <div class="pk-panel__section pk-panel__section--range">
            <span class="pk-range__label">指定ページまでロード（全 {s.knownTotalPage} ページ）</span>
            <div class="pk-range__ticks" role="group" aria-label="ロードするページを選択">
              {s.tickPages.map((page) => (
                <button
                  key={page}
                  type="button"
                  class="pk-range__tick"
                  data-testid="pk-range-tick"
                  disabled={s.isRunning}
                  onClick={() => s.doLoadUpTo(page)}
                >
                  {page}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {s.runError ? (
          <div class="pk-panel__section pk-panel__section--error" role="alert" data-testid="pk-run-error">
            <span>{s.runError}</span>
          </div>
        ) : null}

        <SavedList state={s} />

        <div class="pk-panel__io">
          <label class="pk-io__field">
            <span>エクスポート出力</span>
            <textarea class="pk-io__textarea" data-testid="pk-export-output" readOnly value={s.exportOutput} />
          </label>
          <label class="pk-io__field">
            <span>インポート貼り付け</span>
            <textarea
              class="pk-io__textarea"
              data-testid="pk-import-input"
              placeholder="JSON を貼り付け"
              value={s.importText}
              onInput={(e) => s.setImportText((e.target as HTMLTextAreaElement).value)}
            />
          </label>
          {s.importError ? <p class="pk-io__error">{s.importError}</p> : null}
          <button type="button" class="pk-btn pk-btn--primary" data-testid="pk-import-apply" onClick={s.doImportText}>
            取り込み
          </button>
        </div>
      </div>

      <footer class="pk-panel__footer">
        <button type="button" class="pk-btn pk-btn--ghost" data-testid="pk-export" onClick={s.doExport}>
          エクスポート
        </button>
        <button
          type="button"
          class="pk-btn pk-btn--ghost"
          data-testid="pk-import-file-trigger"
          onClick={() => fileInputRef.current?.click()}
        >
          インポート
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          data-testid="pk-import-file-input"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) void s.doImportFile(file);
            (e.target as HTMLInputElement).value = '';
          }}
        />
      </footer>
    </div>
  );
}

function SavedList({ state: s }: { state: PikkomaState }) {
  return (
    <section class="pk-panel__section pk-panel__section--saved" data-testid="pk-saved-list" aria-label="保存作品">
      <div class="pk-panel__saved-header">
        <h3 class="pk-panel__saved-heading">保存一覧（{s.savedItems.length}）</h3>
        <div class="pk-saved-view-controls" role="group" aria-label="保存一覧の表示形式">
          <button
            type="button"
            class={`pk-icon-btn${s.savedViewMode === 'grid' ? ' is-active' : ''}`}
            data-testid="pk-saved-view-grid"
            aria-label="グリッド表示"
            aria-pressed={s.savedViewMode === 'grid'}
            onClick={() => s.setSavedViewMode('grid')}
          >
            <GridIcon />
          </button>
          <button
            type="button"
            class={`pk-icon-btn${s.savedViewMode === 'list' ? ' is-active' : ''}`}
            data-testid="pk-saved-view-list"
            aria-label="リスト表示"
            aria-pressed={s.savedViewMode === 'list'}
            onClick={() => s.setSavedViewMode('list')}
          >
            <ListIcon />
          </button>
          {s.savedViewMode === 'grid'
            ? SAVED_GRID_COLUMNS.map((n) => (
                <button
                  key={n}
                  type="button"
                  class={`pk-size-btn${s.savedGridColumns === n ? ' is-active' : ''}`}
                  data-testid={`pk-saved-columns-${n}`}
                  aria-label={`${n}列表示`}
                  aria-pressed={s.savedGridColumns === n}
                  onClick={() => s.setSavedGridColumns(n)}
                >
                  {n}
                </button>
              ))
            : null}
        </div>
      </div>
      {s.savedItems.length === 0 ? (
        <p class="pk-panel__saved-empty">保存した作品はまだありません。</p>
      ) : (
        <div
          class={`pk-saved-grid${s.savedViewMode === 'list' ? ' pk-saved-grid--list' : ''}`}
          data-columns={s.savedViewMode === 'grid' ? s.savedGridColumns : undefined}
        >
          {s.savedItems.map((item: SavedItem) => (
            <SavedCard key={`${item.product_key}:${item.list_type}`} item={item} state={s} />
          ))}
        </div>
      )}
    </section>
  );
}

function SavedCard({ item, state: s }: { item: SavedItem; state: PikkomaState }) {
  const [copied, setCopied] = useState(false);

  return (
    <article class="pk-card" data-testid="pk-card" data-product-key={item.product_key}>
      <div class="pk-card__thumb">
        <a href={item.url} target="_blank" rel="noopener">
          {item.thumbnail_url ? <img src={item.thumbnail_url} alt="" /> : null}
        </a>
        <button
          type="button"
          class="pk-overlay__badge pk-overlay__badge--star is-active"
          data-testid="pk-saved-unstar"
          aria-pressed="true"
          aria-label="お気に入りから外す"
          onClick={() =>
            s.toggleSavedStar({
              product_key: item.product_key,
              list_type: item.list_type,
              title: item.title,
              url: item.url,
              thumbnail_url: item.thumbnail_url,
            })
          }
        >
          <StarFilledIcon />
        </button>
        <button
          type="button"
          class="pk-overlay__badge pk-overlay__badge--copy"
          data-testid="pk-saved-copy"
          aria-label="タイトルをコピー"
          onClick={() => {
            void s.copyTitle(item.title);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </button>
      </div>
      <div class="pk-card__body">
        <p class="pk-card__title">
          <a href={item.url} target="_blank" rel="noopener">
            {item.title}
          </a>
        </p>
      </div>
    </article>
  );
}
