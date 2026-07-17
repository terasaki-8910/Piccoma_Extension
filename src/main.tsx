// userscript のエントリ。ジャンル一覧ページに #pk-ext-root (open Shadow DOM) を1つマウントし、
// 注入UI(Preact)を描画する。加えて、piccoma 純正カードへの非侵襲な重畳(拡張モード)を試みる。
import { render } from 'preact';
import { App } from './ui/App';
import { allStyles } from './ui/styles';
import { mountExtendedOverlay } from './ui/extendedOverlay';
import { mountRealGridFiltering } from './ui/realGridLoader';

function mountPanel(): void {
  if (document.getElementById('pk-ext-root')) return;

  const host = document.createElement('div');
  host.id = 'pk-ext-root';
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = allStyles;
  shadow.appendChild(style);

  const container = document.createElement('div');
  shadow.appendChild(container);

  render(<App />, container);
}

mountPanel();

try {
  mountExtendedOverlay();
} catch {
  // 拡張モードの重畳に失敗しても、注入パネル自体は動作を継続する。
}

try {
  mountRealGridFiltering();
} catch {
  // フィルタの初期分類に失敗しても、一覧はそのまま表示され続ける(機能を無効化するだけ)。
}
