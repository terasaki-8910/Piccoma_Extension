import { useLayoutEffect, useRef } from 'preact/hooks';
import { usePikkomaState, type PikkomaState } from './state';
import type { Medium } from '../core/media';
import type { SavedItem } from '../core/saved';
import { StarOutlineIcon, CloseIcon } from './icons';

const MEDIUM_LABEL: Record<Medium, string> = { manga: '漫画', novel: 'ノベル', webtoon: 'Webtoon' };
const MEDIA: Medium[] = ['manga', 'novel', 'webtoon'];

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
        <button
          type="button"
          class="pk-btn"
          data-testid="pk-jump-bottom"
          disabled={s.isRunning}
          onClick={s.doJumpBottom}
        >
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
          検索してジャンプ
        </button>
        {s.isRunning ? (
          <span class="pk-count" data-testid="pk-progress">
            {s.progress ? `${s.progress.page} / ${s.progress.totalPage} ページ取得中…` : '取得中…'}
            <button type="button" class="pk-link" data-testid="pk-cancel-run" onClick={s.cancelRun}>
              キャンセル
            </button>
          </span>
        ) : null}
      </div>

      {s.runError ? (
        <div class="pk-panel__section pk-panel__section--error" role="alert" data-testid="pk-run-error">
          <span>{s.runError}</span>
        </div>
      ) : null}

      <SavedList state={s} />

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
  );
}

function SavedList({ state: s }: { state: PikkomaState }) {
  return (
    <section class="pk-panel__section pk-panel__section--saved" data-testid="pk-saved-list" aria-label="保存作品">
      <h3 class="pk-panel__saved-heading">保存一覧（{s.savedItems.length}）</h3>
      {s.savedItems.length === 0 ? (
        <p class="pk-panel__saved-empty">保存した作品はまだありません。</p>
      ) : (
        <div class="pk-saved-grid">
          {s.savedItems.map((item: SavedItem) => (
            <article
              key={`${item.product_key}:${item.list_type}`}
              class="pk-card"
              data-testid="pk-card"
              data-product-key={item.product_key}
            >
              <div class="pk-card__thumb">
                <a href={item.url} target="_blank" rel="noopener">
                  {item.thumbnail_url ? <img src={item.thumbnail_url} alt="" /> : null}
                </a>
              </div>
              <div class="pk-card__body">
                <p class="pk-card__title">
                  <a href={item.url} target="_blank" rel="noopener">
                    {item.title}
                  </a>
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
