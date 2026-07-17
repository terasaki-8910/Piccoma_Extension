import { describe, it, expect } from 'vitest';
import { buildSearchUrl, buildSearchLinks } from '../../src/core/search';

// C2: {title} を含むテンプレートを、記号・日本語・空白・& # / を含むタイトルで正しく URL エンコードする。
const NASTY = 'A & B / C #1 日本語　スペース+記号?=';

describe('buildSearchUrl', () => {
  it('{title} を encodeURIComponent で置換し、デコードすると元のタイトルに戻る', () => {
    const tpl = 'https://www.google.com/search?q={title}';
    const url = buildSearchUrl(tpl, NASTY);
    const parsed = new URL(url);
    // & や # で壊れていない = クエリ q が丸ごと1パラメータとして復元できる。
    expect(parsed.origin + parsed.pathname).toBe('https://www.google.com/search');
    expect(parsed.searchParams.get('q')).toBe(NASTY);
    // 生の危険文字が URL に素通りしていないこと。
    expect(url).not.toContain(' ');
    expect(url.split('?q=')[1]).not.toContain('#');
    expect(url.split('?q=')[1]).not.toContain('&');
  });

  it('{title} が複数あっても全て置換する', () => {
    const url = buildSearchUrl('https://s.example/{title}/x/{title}', 'あ い');
    expect(url).toBe('https://s.example/' + encodeURIComponent('あ い') + '/x/' + encodeURIComponent('あ い'));
  });
});

describe('buildSearchLinks', () => {
  it('ユーザ追加の複数テンプレートを保持して一括適用する', () => {
    const templates = [
      { id: 'g', name: 'Google', url: 'https://www.google.com/search?q={title}' },
      { id: 'b', name: 'BookWalker', url: 'https://bookwalker.jp/search/?word={title}' },
    ];
    const links = buildSearchLinks(templates, NASTY);
    expect(links.map((l) => l.id)).toEqual(['g', 'b']);
    expect(links.map((l) => l.name)).toEqual(['Google', 'BookWalker']);
    for (const link of links) {
      const parsed = new URL(link.url);
      const value = parsed.searchParams.get('q') ?? parsed.searchParams.get('word');
      expect(value).toBe(NASTY);
    }
  });
});
