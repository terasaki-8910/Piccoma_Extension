import { describe, it, expect } from 'vitest';
import { createStorage, resolveBackend } from '../../src/core/storage';

// C7: GM.* 利用可否のスタブ両方で保存/取得/削除が動く（localStorage フォールバック含む）。
function makeFakeGM() {
  const store = new Map<string, unknown>();
  return {
    store,
    GM: {
      getValue: async (k: string, def?: unknown) => (store.has(k) ? store.get(k) : def),
      setValue: async (k: string, v: unknown) => {
        store.set(k, v);
      },
      deleteValue: async (k: string) => {
        store.delete(k);
      },
    },
  };
}

function makeFakeLocalStorage() {
  const store = new Map<string, string>();
  return {
    store,
    localStorage: {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };
}

const OBJ = { saved: [{ product_key: '1', updated_at: '2026-07-17T00:00:00Z' }], n: 3 };

describe('createStorage: GM バックエンド', () => {
  it('set/get/remove が往復する', async () => {
    const { GM } = makeFakeGM();
    const storage = createStorage({ GM });
    expect(await storage.get('k')).toBeUndefined();
    await storage.set('k', OBJ);
    expect(await storage.get('k')).toEqual(OBJ);
    await storage.remove('k');
    expect(await storage.get('k')).toBeUndefined();
  });
});

describe('createStorage: localStorage フォールバック（GM 不在）', () => {
  it('set/get/remove が往復し、値は JSON 直列化される', async () => {
    const { localStorage, store } = makeFakeLocalStorage();
    const storage = createStorage({ GM: undefined, localStorage });
    expect(await storage.get('k')).toBeUndefined();
    await storage.set('k', OBJ);
    expect(await storage.get('k')).toEqual(OBJ);
    // localStorage には JSON 文字列として入っている（構造化ではなく文字列）。
    const raw = [...store.values()][0];
    expect(typeof raw).toBe('string');
    expect(JSON.parse(raw)).toEqual(OBJ);
    await storage.remove('k');
    expect(await storage.get('k')).toBeUndefined();
  });
});

describe('resolveBackend: 優先順位', () => {
  it('GM が使える時は GM を選ぶ（localStorage には書かない）', async () => {
    const gm = makeFakeGM();
    const ls = makeFakeLocalStorage();
    const backend = resolveBackend({ GM: gm.GM, localStorage: ls.localStorage });
    await backend.set('x', { a: 1 });
    expect(gm.store.size).toBe(1);
    expect(ls.store.size).toBe(0);
  });

  it('GM 不在なら localStorage を選ぶ', async () => {
    const { localStorage, store } = makeFakeLocalStorage();
    const backend = resolveBackend({ GM: undefined, localStorage });
    await backend.set('x', { a: 1 });
    expect(store.size).toBe(1);
  });
});
