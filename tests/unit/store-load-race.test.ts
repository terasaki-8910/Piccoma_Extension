import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// 実運用で発覚したバグの回帰テスト: GM.getValue は本物の非同期(メッセージパッシング)になりうり、
// 解決までの間にパネル操作(インポート/星トグル)が先に state を更新することがある。以前は
// 読み込み完了時に「state = saved」と無条件上書きしており、その間の操作が消えていた
// (「インポートしても取り込みが起きない」「星を押しても保存一覧に追加されない」の原因)。

function makeDelayedGM(initial: unknown, delayMs: number) {
  const backing = new Map<string, unknown>();
  // createGMStorage は get() 内で常に JSON.parse する前提(set() が常に JSON.stringify して渡すため)。
  // 初期値を事前投入する場合もこの前提に合わせ、生オブジェクトではなく JSON 文字列で入れる。
  if (initial !== undefined) backing.set('pk_state_v1', JSON.stringify(initial));
  return {
    getValue: (k: string, def?: unknown) =>
      new Promise((resolve) => {
        setTimeout(() => resolve(backing.has(k) ? backing.get(k) : def), delayMs);
      }),
    setValue: (k: string, v: unknown) =>
      new Promise<void>((resolve) => {
        backing.set(k, v);
        resolve();
      }),
    deleteValue: (k: string) =>
      new Promise<void>((resolve) => {
        backing.delete(k);
        resolve();
      }),
  };
}

describe('store: 初回ストレージ読み込みのレース(回帰)', () => {
  beforeEach(() => {
    vi.resetModules();
  });
  afterEach(() => {
    delete (globalThis as { GM?: unknown }).GM;
  });

  it('読み込み完了前のインポートが、読み込み完了後も残る', async () => {
    (globalThis as { GM?: unknown }).GM = makeDelayedGM(undefined, 30);
    const store = await import('../../src/ui/store');
    const { emptyState } = await import('../../src/core/sync');

    const envelope = {
      schema_version: 1,
      exported_at: '2026-07-17T00:00:00.000Z',
      data: {
        ...emptyState(),
        saved_items: [
          {
            product_key: '1',
            list_type: 'favorite',
            title: 'インポートされた作品',
            url: 'https://piccoma.com/web/product/1',
            thumbnail_url: '',
            created_at: '2026-07-17T00:00:00.000Z',
            updated_at: '2026-07-17T00:00:00.000Z',
            deleted_at: null,
          },
        ],
      },
    };

    // ストレージの初回読み込みが終わる前にインポートを実行する。
    const res = store.doImportText(JSON.stringify(envelope));
    expect(res.ok).toBe(true);
    expect(store.getState().saved_items).toHaveLength(1);

    await store.whenLoaded();

    expect(store.getState().saved_items).toHaveLength(1);
    expect(store.getState().saved_items[0].product_key).toBe('1');
  });

  it('読み込み完了前の星トグルが、読み込み完了後も残る', async () => {
    (globalThis as { GM?: unknown }).GM = makeDelayedGM(undefined, 30);
    const store = await import('../../src/ui/store');

    store.toggleStar({
      product_key: '9',
      list_type: 'favorite',
      title: 't9',
      url: 'https://piccoma.com/web/product/9',
      thumbnail_url: '//x/9',
    });
    expect(store.getState().saved_items).toHaveLength(1);

    await store.whenLoaded();

    expect(store.getState().saved_items).toHaveLength(1);
    expect(store.getState().saved_items[0].product_key).toBe('9');
  });

  it('ストレージに既存データがある場合でも、読み込み完了前の新規操作は両方残る(マージ)', async () => {
    const prior = {
      saved_items: [
        {
          product_key: 'old',
          list_type: 'favorite',
          title: '既存の保存',
          url: 'https://piccoma.com/web/product/old',
          thumbnail_url: '',
          created_at: '2026-01-01T00:00:00.000Z',
          updated_at: '2026-01-01T00:00:00.000Z',
          deleted_at: null,
        },
      ],
      last_viewed: {},
      settings: {
        filters: { show: { novel: true, webtoon: true, manga: true }, excludeAppOnly: false, updated_at: '2026-01-01T00:00:00.000Z' },
        external_search_templates: { items: [], updated_at: '2026-01-01T00:00:00.000Z' },
        ui: { updated_at: '2026-01-01T00:00:00.000Z' },
      },
    };
    (globalThis as { GM?: unknown }).GM = makeDelayedGM(prior, 30);
    const store = await import('../../src/ui/store');

    store.toggleStar({
      product_key: 'new',
      list_type: 'favorite',
      title: '新規の星',
      url: 'https://piccoma.com/web/product/new',
      thumbnail_url: '',
    });

    await store.whenLoaded();

    const keys = store
      .getState()
      .saved_items.map((i) => i.product_key)
      .sort();
    expect(keys).toEqual(['new', 'old']);
  });
});
