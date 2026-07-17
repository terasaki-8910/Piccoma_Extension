import { useLayoutEffect, useState } from 'preact/hooks';
import { usePikkomaState, type ProductItem, type PikkomaState } from './state';
import { productKeyFromItem } from '../core/product-key';
import type { Medium } from '../core/media';
import { StarOutlineIcon, StarFilledIcon, SearchIcon, CloseIcon } from './icons';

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
  const [jumpValue, setJumpValue] = useState('');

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
          <span
            class={`pk-status__dot ${s.degraded ? 'pk-status__dot--error' : 'pk-status__dot--done'}`}
            aria-hidden="true"
          />
          <span>{s.degraded ? '取得失敗' : 'ローカル保存'}</span>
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
          class="pk-btn pk-btn--primary"
          data-testid="pk-load-all"
          onClick={() => void s.loadAll()}
        >
          全件ロード
        </button>
        <button type="button" class="pk-btn" data-testid="pk-jump-bottom" onClick={() => void s.jumpBottom()}>
          最下部へ
        </button>
        <label class="pk-jumpto">
          <span>N番目へ</span>
          <input
            class="pk-jumpto__input"
            type="number"
            min="1"
            inputMode="numeric"
            aria-label="ジャンプ先の番号"
            value={jumpValue}
            onInput={(e) => setJumpValue((e.target as HTMLInputElement).value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void s.jumpToIndex(Number(jumpValue));
            }}
          />
        </label>
        <span class="pk-count" data-testid="pk-count">
          {s.selfViewActive ? `${s.visibleItems.length} / ${s.totalCount ?? '?'}` : ''}
        </span>
      </div>

      {s.degraded ? (
        <div class="pk-panel__section pk-panel__section--error" role="alert">
          <span>一覧の取得に失敗しました。</span>
          <button type="button" class="pk-link" onClick={() => void s.loadAll()}>
            再試行
          </button>
        </div>
      ) : null}

      {s.selfViewActive ? (
        <div class="pk-panel__grid-wrap">
          <div class="pk-grid" data-testid="pk-grid">
            {s.visibleItems.map((item) => (
              <Card key={productKeyFromItem(item)} item={item} state={s} />
            ))}
          </div>
        </div>
      ) : null}

      <SavedList state={s} />

      <footer class="pk-panel__footer">
        <button type="button" class="pk-btn pk-btn--ghost" data-testid="pk-export" onClick={s.doExport}>
          エクスポート
        </button>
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
        <button type="button" class="pk-btn pk-btn--primary" data-testid="pk-import-apply" onClick={s.doImport}>
          取り込み
        </button>
      </div>
    </div>
  );
}

function Card({ item, state: s }: { item: ProductItem; state: PikkomaState }) {
  const key = productKeyFromItem(item);
  const saved = s.isItemSaved(key);
  const medium = s.classifyMedium(item);
  const isLastViewed = s.lastViewedKey === key;
  const url = `https://piccoma.com/web/product/${key}`;
  const onOpen = () => s.recordLastViewed(item);

  return (
    <article class="pk-card" data-testid="pk-card" data-product-key={key}>
      <div class="pk-card__thumb">
        <a href={url} aria-label={item.title} onClick={onOpen}>
          {typeof item.img === 'string' && item.img ? <img src={item.img} alt="" /> : null}
        </a>
        <button
          type="button"
          class={`pk-overlay__badge pk-overlay__badge--star${saved ? ' is-active' : ''}`}
          data-testid="pk-card-star"
          aria-pressed={saved}
          aria-label={saved ? 'お気に入りから外す' : 'お気に入りに追加'}
          onClick={() => s.toggleStar(item)}
        >
          {saved ? <StarFilledIcon /> : <StarOutlineIcon />}
        </button>
        <button
          type="button"
          class="pk-overlay__badge pk-overlay__badge--search"
          data-testid="pk-card-search"
          aria-label="外部検索で開く"
          onClick={() => s.openSearch(item)}
        >
          <SearchIcon />
        </button>
        {isLastViewed ? <span class="pk-overlay__last-viewed">最後に見た</span> : null}
      </div>
      <div class="pk-card__body">
        <span class="pk-badge">{MEDIUM_LABEL[medium]}</span>
        <p class="pk-card__title">
          <a href={url} onClick={onOpen}>
            {item.title}
          </a>
        </p>
      </div>
    </article>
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
          {s.savedItems.map((item) => (
            <article
              key={`${item.product_key}:${item.list_type}`}
              class="pk-card"
              data-testid="pk-card"
              data-product-key={item.product_key}
            >
              <div class="pk-card__thumb">
                {item.thumbnail_url ? <img src={item.thumbnail_url} alt="" /> : null}
              </div>
              <div class="pk-card__body">
                <p class="pk-card__title">{item.title}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
