// 外部検索テンプレート: {title} を encodeURIComponent で全置換して検索URLを生成する。

export interface SearchTemplate {
  id: string;
  name: string;
  url: string;
}

const PLACEHOLDER = '{title}';

export function buildSearchUrl(template: string, title: string): string {
  return template.split(PLACEHOLDER).join(encodeURIComponent(title));
}

export function buildSearchLinks(
  templates: SearchTemplate[],
  title: string,
): { id: string; name: string; url: string }[] {
  return templates.map((template) => ({
    id: template.id,
    name: template.name,
    url: buildSearchUrl(template.url, title),
  }));
}
