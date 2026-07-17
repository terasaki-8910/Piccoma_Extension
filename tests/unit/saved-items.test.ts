import { describe, it, expect } from 'vitest';
import { toggleSaved, activeSaved, isSaved } from '../../src/core/saved';

// C4: お気に入り/後で読む の add→remove→re-add が冪等で、状態と updated_at が整合。
const fav = (product_key: string) => ({
  product_key,
  list_type: 'favorite' as const,
  title: '作品' + product_key,
  url: `https://piccoma.com/web/product/${product_key}`,
  thumbnail_url: `//example.invalid/${product_key}`,
});

describe('toggleSaved: add → remove → re-add', () => {
  it('トグルで active 状態と updated_at が整合し、重複を作らない', () => {
    let items = toggleSaved([], fav('100'), '2026-07-17T00:00:01Z');
    expect(items).toHaveLength(1);
    expect(isSaved(items, '100', 'favorite')).toBe(true);
    expect(activeSaved(items, 'favorite')).toHaveLength(1);
    expect(items[0].deleted_at).toBeNull();
    expect(items[0].updated_at).toBe('2026-07-17T00:00:01Z');

    // remove（墓石化）
    items = toggleSaved(items, fav('100'), '2026-07-17T00:00:02Z');
    expect(items).toHaveLength(1); // 物理削除ではなく tombstone、重複も作らない
    expect(isSaved(items, '100', 'favorite')).toBe(false);
    expect(activeSaved(items, 'favorite')).toHaveLength(0);
    expect(items[0].deleted_at).toBe('2026-07-17T00:00:02Z');
    expect(items[0].updated_at).toBe('2026-07-17T00:00:02Z');

    // re-add（復活）
    items = toggleSaved(items, fav('100'), '2026-07-17T00:00:03Z');
    expect(items).toHaveLength(1);
    expect(isSaved(items, '100', 'favorite')).toBe(true);
    expect(items[0].deleted_at).toBeNull();
    expect(items[0].updated_at).toBe('2026-07-17T00:00:03Z');
  });

  it('(product_key, list_type) 単位で一意。同一 product_key でもリスト種別が違えば別レコード', () => {
    let items = toggleSaved([], fav('200'), '2026-07-17T00:00:01Z');
    items = toggleSaved(items, {
      product_key: '200',
      list_type: 'read_later',
      title: '作品200',
      url: 'https://piccoma.com/web/product/200',
      thumbnail_url: '//example.invalid/200',
    }, '2026-07-17T00:00:02Z');
    expect(items).toHaveLength(2);
    expect(isSaved(items, '200', 'favorite')).toBe(true);
    expect(isSaved(items, '200', 'read_later')).toBe(true);
    expect(activeSaved(items).map((i) => i.list_type).sort()).toEqual(['favorite', 'read_later']);
  });

  it('入力配列を破壊的に変更しない（純関数）', () => {
    const before = toggleSaved([], fav('300'), '2026-07-17T00:00:01Z');
    const snapshot = JSON.parse(JSON.stringify(before));
    toggleSaved(before, fav('300'), '2026-07-17T00:00:02Z');
    expect(before).toEqual(snapshot);
  });
});
