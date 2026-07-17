// design_gate 代表画面: 本番と同じ仕組み（document.body 直下の #pk-ext-root に
// open Shadow DOM を張り、その中でトークン+コンポーネントCSSを読み込む）を
// ビルド無しで再現する。テスト対象コードではないため src/ の契約には含めない。

const ICON_STAR_OUTLINE =
  '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
  '<path d="M12 3.5l2.47 5.01 5.53.8-4 3.9.94 5.5L12 16.9l-4.94 2.6.94-5.5-4-3.9 5.53-.8L12 3.5z" ' +
  'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';

const ICON_STAR_FILLED =
  '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
  '<path d="M12 3.5l2.47 5.01 5.53.8-4 3.9.94 5.5L12 16.9l-4.94 2.6.94-5.5-4-3.9 5.53-.8L12 3.5z" ' +
  'fill="currentColor" stroke="none"/></svg>';

const ICON_SEARCH =
  '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
  '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
  '<line x1="15.2" y1="15.2" x2="20" y2="20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

const ICON_CLOSE =
  '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">' +
  '<line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
  '<line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

function overlayBadges({ saved, lastViewed }) {
  return `
    <button type="button" class="pk-overlay__badge pk-overlay__badge--star${saved ? ' is-active' : ''}"
      data-testid="pk-card-star" aria-pressed="${saved}"
      aria-label="${saved ? 'お気に入りから外す' : 'お気に入りに追加'}">
      ${saved ? ICON_STAR_FILLED : ICON_STAR_OUTLINE}
    </button>
    <button type="button" class="pk-overlay__badge pk-overlay__badge--search"
      data-testid="pk-card-search" aria-label="外部検索で開く">
      ${ICON_SEARCH}
    </button>
    ${lastViewed ? '<span class="pk-overlay__last-viewed">最後に見た</span>' : ''}
  `;
}

function card({ key, title, medium, saved, lastViewed }) {
  return `
    <article class="pk-card" data-testid="pk-card" data-product-key="${key}">
      <div class="pk-card__thumb">${overlayBadges({ saved, lastViewed })}</div>
      <div class="pk-card__body">
        <span class="pk-badge">${medium}</span>
        <p class="pk-card__title">${title}</p>
      </div>
    </article>
  `;
}

function loadingCard() {
  return `
    <article class="pk-card pk-card--loading" data-testid="pk-card" aria-hidden="true">
      <div class="pk-card__thumb"></div>
      <div class="pk-card__body">
        <p class="pk-card__title">読み込み中</p>
      </div>
    </article>
  `;
}

const PANEL_HTML = `
  <div class="pk-panel" data-testid="pk-panel" role="dialog" aria-label="ピッコマ拡張パネル">
    <header class="pk-panel__header">
      <h2 class="pk-panel__title">ピッコマ拡張</h2>
      <div class="pk-status">
        <span class="pk-status__dot pk-status__dot--done" aria-hidden="true"></span>
        <span class="pk-status__label">同期済み</span>
      </div>
      <button type="button" class="pk-panel__close" aria-label="パネルを閉じる">${ICON_CLOSE}</button>
    </header>

    <div class="pk-panel__section pk-panel__section--filters">
      <div class="pk-chips" role="group" aria-label="表示する媒体">
        <button type="button" class="pk-chip is-active" data-testid="pk-filter-manga" aria-pressed="true">漫画</button>
        <button type="button" class="pk-chip is-active" data-testid="pk-filter-novel" aria-pressed="true">ノベル</button>
        <button type="button" class="pk-chip" data-testid="pk-filter-webtoon" aria-pressed="false">Webtoon</button>
        <button type="button" class="pk-chip pk-chip--ghost" data-testid="pk-filter-apponly" aria-pressed="false">アプリ限定を除外</button>
      </div>
    </div>

    <div class="pk-panel__section pk-panel__section--actions">
      <button type="button" class="pk-btn pk-btn--primary" data-testid="pk-load-all">全件ロード</button>
      <button type="button" class="pk-btn" data-testid="pk-jump-bottom">最下部へ</button>
      <label class="pk-jumpto">
        <span>N番目へ</span>
        <input class="pk-jumpto__input" type="number" min="1" inputmode="numeric" placeholder="300" aria-label="ジャンプ先の番号" />
      </label>
      <span class="pk-count" data-testid="pk-count">1–90 / 19,438</span>
    </div>

    <div class="pk-panel__section pk-panel__section--error" role="alert">
      <span>一覧の取得に失敗しました。</span>
      <button type="button" class="pk-link">再試行</button>
    </div>

    <div class="pk-panel__grid-wrap">
      <div class="pk-grid" data-testid="pk-grid">
        ${card({ key: '1001', title: '龍と勇者の帰還記', medium: '漫画', saved: false, lastViewed: false })}
        ${card({
          key: '1002',
          title: '辺境伯令嬢は今日もダンジョンで魔物と戦いながら静かな第二の人生を模索している（第一部・完）',
          medium: 'ノベル',
          saved: true,
          lastViewed: true,
        })}
        ${card({ key: '1003', title: '星屑の錬金術師', medium: '漫画', saved: false, lastViewed: false })}
        ${card({ key: '1004', title: '深海のリヴィエラ', medium: 'Webtoon', saved: true, lastViewed: false })}
        ${card({ key: '1005', title: '灰の魔王と最後の勇者', medium: '漫画', saved: false, lastViewed: false })}
        ${loadingCard()}
      </div>
    </div>

    <footer class="pk-panel__footer">
      <button type="button" class="pk-btn pk-btn--ghost" data-testid="pk-saved-list">保存一覧</button>
      <button type="button" class="pk-btn pk-btn--ghost" data-testid="pk-export">エクスポート</button>
      <button type="button" class="pk-btn pk-btn--ghost" disabled>インポート</button>
    </footer>
    <div class="pk-panel__io">
      <label class="pk-io__field">
        <span>エクスポート出力</span>
        <textarea class="pk-io__textarea" data-testid="pk-export-output" readonly>{"schema_version":1,"exported_at":"2026-07-17T00:00:00.000Z","data":{"saved_items":[{"product_key":"1002","list_type":"read_later"}],"last_viewed":{"2:K":{"product_key":"1002"}},"settings":{}}}</textarea>
      </label>
      <label class="pk-io__field">
        <span>インポート貼り付け</span>
        <textarea class="pk-io__textarea" data-testid="pk-import-input" placeholder="JSON を貼り付け"></textarea>
      </label>
      <button type="button" class="pk-btn pk-btn--primary" data-testid="pk-import-apply">取り込み</button>
    </div>
  </div>
`;

const host = document.getElementById('pk-ext-root');
const shadow = host.attachShadow({ mode: 'open' });

const tokensLink = document.createElement('link');
tokensLink.rel = 'stylesheet';
tokensLink.href = new URL('../src/ui/tokens.css', import.meta.url).href;

const panelLink = document.createElement('link');
panelLink.rel = 'stylesheet';
panelLink.href = new URL('./reference-screen.css', import.meta.url).href;

const wrapper = document.createElement('div');
wrapper.innerHTML = PANEL_HTML;

shadow.append(tokensLink, panelLink, wrapper);
