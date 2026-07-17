// Shadow DOM に注入する CSS 文字列。?inline は Vite の CSS 自動注入(head 追加)を経由せず、
// 文字列としてだけ受け取れるため、Shadow DOM 内の <style> へ手動で入れるのに使う。
import tokensCss from './tokens.css?inline';
import panelCss from './panel.css?inline';

export const allStyles = `${tokensCss}\n${panelCss}`;
