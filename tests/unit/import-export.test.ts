import { describe, it, expect } from 'vitest';
import {
  SCHEMA_VERSION,
  emptyState,
  exportState,
  parseImport,
  mergeState,
  importInto,
} from '../../src/core/sync';
import type { AppState, LastViewed, Settings } from '../../src/core/sync';
import type { SavedItem } from '../../src/core/saved';

// D: エクスポート/インポート/マージ/不正入力。
const ISO8601 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;

function saved(over: Partial<SavedItem> = {}): SavedItem {
  return {
    product_key: '1',
    list_type: 'favorite',
    title: 't1',
    url: 'https://piccoma.com/web/product/1',
    thumbnail_url: '//x/1',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    deleted_at: null,
    ...over,
  };
}

function settings(
  filtersAt: string,
  tplAt: string,
  uiAt: string,
  over: Partial<Settings['filters']> = {},
): Settings {
  return {
    filters: {
      show: { novel: true, webtoon: true, manga: true },
      excludeAppOnly: false,
      excludeDuplicates: false,
      updated_at: filtersAt,
      ...over,
    },
    external_search_templates: {
      items: [{ id: 'g', name: 'Google', url: 'https://www.google.com/search?q={title}' }],
      updated_at: tplAt,
    },
    ui: { updated_at: uiAt },
  };
}

function state(
  saved_items: SavedItem[] = [],
  last_viewed: Record<string, LastViewed> = {},
  s: Settings = settings('a', 'a', 'a'),
): AppState {
  return { saved_items, last_viewed, settings: s };
}

const sortItems = (arr: Array<{ product_key: string; list_type: string }>) =>
  [...arr].sort((a, b) => (a.product_key + a.list_type).localeCompare(b.product_key + b.list_type));

describe('D1: エクスポートは妥当な JSON', () => {
  it('schema_version と ISO8601 の exported_at を持ち、parse できる', () => {
    const text = exportState(state([saved()]));
    const obj = JSON.parse(text);
    expect(obj.schema_version).toBe(SCHEMA_VERSION);
    expect(typeof obj.exported_at).toBe('string');
    expect(obj.exported_at).toMatch(ISO8601);
    expect(Number.isNaN(Date.parse(obj.exported_at))).toBe(false);
    expect(obj.data).toHaveProperty('saved_items');
    expect(obj.data).toHaveProperty('last_viewed');
    expect(obj.data).toHaveProperty('settings');
    expect(parseImport(text).ok).toBe(true);
  });
});

describe('D2: ラウンドトリップ', () => {
  it('export → 空状態へ import で同一の論理状態に復元', () => {
    const original = state(
      [saved(), saved({ product_key: '2', list_type: 'read_later', title: 't2' })],
      { '2/K': { product_key: '1', title: 't1', url: 'https://piccoma.com/web/product/1', viewed_at: '2026-02-01T00:00:00Z' } },
      settings('2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
    );
    const text = exportState(original);
    const res = importInto(emptyState(), text);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(sortItems(res.state.saved_items)).toEqual(sortItems(original.saved_items as never));
    expect(res.state.last_viewed).toEqual(original.last_viewed);
    expect(res.state.settings).toEqual(original.settings);
  });
});

describe('D3: マージ（レコード単位 last-write-wins + tombstone 伝播）', () => {
  it('saved_items: 新しい updated_at が勝つ', () => {
    const current = state([saved({ updated_at: '2026-03-01T00:00:00Z', title: '古い' })]);
    const incoming = state([saved({ updated_at: '2026-03-02T00:00:00Z', title: '新しい' })]);
    const merged = mergeState(current, incoming);
    expect(merged.saved_items).toHaveLength(1);
    expect(merged.saved_items[0].title).toBe('新しい');
  });

  it('新しい削除(tombstone)は古い更新に勝つ', () => {
    const current = state([saved({ updated_at: '2026-03-01T00:00:00Z', deleted_at: null })]);
    const incoming = state([saved({ updated_at: '2026-03-02T00:00:00Z', deleted_at: '2026-03-02T00:00:00Z' })]);
    const merged = mergeState(current, incoming);
    expect(merged.saved_items[0].deleted_at).toBe('2026-03-02T00:00:00Z');
  });

  it('古い削除は新しい更新に負ける', () => {
    const current = state([saved({ updated_at: '2026-03-01T00:00:00Z', deleted_at: '2026-03-01T00:00:00Z' })]);
    const incoming = state([saved({ updated_at: '2026-03-02T00:00:00Z', deleted_at: null })]);
    const merged = mergeState(current, incoming);
    expect(merged.saved_items[0].deleted_at).toBeNull();
    expect(merged.saved_items[0].updated_at).toBe('2026-03-02T00:00:00Z');
  });

  it('全置換ではなく、両側の追加が残る', () => {
    const current = state([saved({ product_key: '1' })]);
    const incoming = state([saved({ product_key: '2' })]);
    const merged = mergeState(current, incoming);
    expect(sortItems(merged.saved_items).map((i) => i.product_key)).toEqual(['1', '2']);
  });

  it('last_viewed は viewed_at で LWW、片側のみのキーは残す', () => {
    const current = state([], {
      '2/K': { product_key: '1', title: 'a', url: 'u', viewed_at: '2026-02-01T00:00:00Z' },
      '3/K': { product_key: '9', title: 'z', url: 'u', viewed_at: '2026-02-01T00:00:00Z' },
    });
    const incoming = state([], {
      '2/K': { product_key: '5', title: 'b', url: 'u', viewed_at: '2026-02-02T00:00:00Z' },
    });
    const merged = mergeState(current, incoming);
    expect(merged.last_viewed['2/K'].product_key).toBe('5'); // 新しい方
    expect(merged.last_viewed['3/K'].product_key).toBe('9'); // 片側のみ保持
  });

  it('settings は各セクションを updated_at で LWW', () => {
    const current = state([], {}, settings('2026-03-02T00:00:00Z', 'a', '2026-03-09T00:00:00Z', { excludeAppOnly: false }));
    const incoming = state([], {}, settings('2026-03-03T00:00:00Z', 'a', '2026-03-01T00:00:00Z', { excludeAppOnly: true }));
    const merged = mergeState(current, incoming);
    expect(merged.settings.filters.excludeAppOnly).toBe(true); // filters は incoming が新しい
    expect(merged.settings.ui.updated_at).toBe('2026-03-09T00:00:00Z'); // ui は current が新しい
  });
});

describe('D4: 不正入力はクラッシュせず既存状態を壊さない', () => {
  it('壊れた JSON は parseImport で ok:false（throw しない）', () => {
    const res = parseImport('{ this is not json ');
    expect(res.ok).toBe(false);
  });

  it('importInto: 非 JSON は ok:false、current を破壊しない', () => {
    const current = state([saved()]);
    const snapshot = JSON.parse(JSON.stringify(current));
    const res = importInto(current, 'not json at all');
    expect(res.ok).toBe(false);
    expect(current).toEqual(snapshot);
  });

  it('未知の schema_version は明示エラー（ok:false）で current を破壊しない', () => {
    const current = state([saved()]);
    const snapshot = JSON.parse(JSON.stringify(current));
    const text = JSON.stringify({ schema_version: 999, exported_at: '2026-07-17T00:00:00Z', data: emptyState() });
    const res = importInto(current, text);
    expect(res.ok).toBe(false);
    expect(current).toEqual(snapshot);
  });

  it('必須フィールド欠損はエラー（ok:false）', () => {
    const text = JSON.stringify({ schema_version: SCHEMA_VERSION, exported_at: '2026-07-17T00:00:00Z', data: { saved_items: [] } });
    const res = importInto(emptyState(), text);
    expect(res.ok).toBe(false);
  });
});
