import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { classifyMedium, filterProducts } from '../../src/core/media';

// C1: 媒体フィルタ純関数。ノベル/Webtoon/漫画 の全 on/off 組合せ + is_appOnly 除外を網羅。
const mixed = JSON.parse(
  readFileSync(new URL('../fixtures/products_mixed_media.json', import.meta.url), 'utf8'),
) as { products: Array<Record<string, number>> };

const byId = (n: number) => mixed.products.find((p) => p.id === n)!;
const MANGA = byId(900001); // 漫画
const WEBTOON = byId(900002); // Webtoon
const NOVEL = byId(900003); // ノベル
const APPONLY_MANGA = byId(900004); // 漫画 + appOnly
const BOTH = byId(900005); // is_novel:1 かつ is_smartoon:1 → novel 優先
const APPONLY_NOVEL = byId(900006); // ノベル + appOnly

const ALL_ON = { novel: true, webtoon: true, manga: true };

describe('classifyMedium', () => {
  it('is_novel:1 → novel', () => expect(classifyMedium(NOVEL)).toBe('novel'));
  it('is_smartoon:1 → webtoon', () => expect(classifyMedium(WEBTOON)).toBe('webtoon'));
  it('両0 → manga', () => expect(classifyMedium(MANGA)).toBe('manga'));
  it('両1 は novel を優先', () => expect(classifyMedium(BOTH)).toBe('novel'));
});

describe('filterProducts: 媒体トグルの全組合せ', () => {
  const catalog = [MANGA, WEBTOON, NOVEL];

  // 3媒体 on/off の 8 組合せを total 網羅。
  for (const novel of [false, true]) {
    for (const webtoon of [false, true]) {
      for (const manga of [false, true]) {
        const show = { novel, webtoon, manga };
        it(`show=${JSON.stringify(show)} は選択媒体のみ残す`, () => {
          const out = filterProducts(catalog, { show });
          const ids = out.map((p) => p.id).sort();
          const expected = [
            manga ? MANGA.id : null,
            webtoon ? WEBTOON.id : null,
            novel ? NOVEL.id : null,
          ].filter((x): x is number => x !== null).sort();
          expect(ids).toEqual(expected);
        });
      }
    }
  }
});

describe('filterProducts: excludeAppOnly', () => {
  it('excludeAppOnly=true は is_appOnly:1 を媒体に関わらず除外', () => {
    const catalog = [MANGA, APPONLY_MANGA, NOVEL, APPONLY_NOVEL];
    const out = filterProducts(catalog, { show: ALL_ON, excludeAppOnly: true });
    expect(out.map((p) => p.id).sort()).toEqual([MANGA.id, NOVEL.id].sort());
  });

  it('excludeAppOnly=false(既定) は is_appOnly:1 を残す', () => {
    const catalog = [MANGA, APPONLY_MANGA];
    const out = filterProducts(catalog, { show: ALL_ON });
    expect(out.map((p) => p.id).sort()).toEqual([MANGA.id, APPONLY_MANGA.id].sort());
  });
});
