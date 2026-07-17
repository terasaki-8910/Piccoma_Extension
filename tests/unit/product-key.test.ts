import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { productKeyFromItem, productKeyFromUrl } from '../../src/core/product-key';

// C3: 一覧 API の id と /web/product/{id} URL から、同一作品で常に同一の product_key を得る。
const sample = JSON.parse(
  readFileSync(new URL('../fixtures/next_page_list_sample.json', import.meta.url), 'utf8'),
) as { data: { products: Array<{ id: number }> } };

describe('product-key（実フィクスチャ next_page_list_sample.json）', () => {
  it('id と product URL から同一 key を決定論的に得る', () => {
    for (const p of sample.data.products) {
      const fromItem = productKeyFromItem(p);
      const fromUrl = productKeyFromUrl(`https://piccoma.com/web/product/${p.id}`);
      expect(fromItem).toBe(String(p.id));
      expect(fromUrl).toBe(fromItem);
      // 決定論: 2回呼んでも同じ。
      expect(productKeyFromItem(p)).toBe(fromItem);
    }
  });

  it('数値 id と文字列 id を同じ key に正規化する', () => {
    expect(productKeyFromItem({ id: 48402 })).toBe('48402');
    expect(productKeyFromItem({ id: '48402' })).toBe('48402');
  });

  it('作品URL以外は null', () => {
    expect(productKeyFromUrl('https://piccoma.com/web/genre/product/list/2/K')).toBeNull();
    expect(productKeyFromUrl('https://example.com/x')).toBeNull();
  });
});
