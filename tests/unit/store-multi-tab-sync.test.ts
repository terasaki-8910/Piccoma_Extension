import { describe, it, expect, beforeEach, vi } from 'vitest';

// 実運用で発覚したバグの回帰テスト: 通常の persist() はディスクの中身を一切読まず state 全体を
// 上書きしていたため、複数タブ(同じ piccoma ジャンル一覧を別タブで開いている等)がそれぞれ保存/
// インポートすると、後から書き込んだ方が前の保存を消していた。同一の fake GM バッキングを共有する
// 2つの独立した store モジュールインスタンス(vi.resetModules() で分離、「別タブ」を模す)で検証する。

function makeSharedGM() {
  const backing = new Map<string, string>();
  return {
    backing,
    getValue: (k: string, def?: unknown) =>
      new Promise((resolve) => setTimeout(() => resolve(backing.has(k) ? backing.get(k) : def), 5)),
    setValue: (k: string, v: unknown) =>
      new Promise<void>((resolve) => setTimeout(() => { backing.set(k, v as string); resolve(); }, 5)),
    deleteValue: (k: string) => new Promise<void>((resolve) => { backing.delete(k); resolve(); }),
  };
}

function starInput(key: string) {
  return {
    product_key: key,
    list_type: 'favorite' as const,
    title: `title-${key}`,
    url: `https://piccoma.com/web/product/${key}`,
    thumbnail_url: '',
  };
}

describe('store: 複数タブ相当の書き込みでもお互いの保存が消えない(回帰)', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('タブAの書き込みが完了した後にタブBが書き込んでも、両方ディスクに残る', async () => {
    const gm = makeSharedGM();
    (globalThis as { GM?: unknown }).GM = gm;

    vi.resetModules();
    const tabA = await import('../../src/ui/store');
    await tabA.whenLoaded();

    vi.resetModules();
    const tabB = await import('../../src/ui/store');
    await tabB.whenLoaded();

    tabA.toggleStar(starInput('a'));
    await tabA.whenSynced();

    tabB.toggleStar(starInput('b'));
    await tabB.whenSynced();

    const onDisk = JSON.parse(gm.backing.get('pk_state_v1') as string);
    const keys = onDisk.saved_items.map((i: { product_key: string }) => i.product_key).sort();
    expect(keys).toEqual(['a', 'b']);

    // タブBの自タブ状態にも、書き込み時点でタブAの保存が取り込まれている。
    const tabBKeys = tabB
      .getState()
      .saved_items.map((i) => i.product_key)
      .sort();
    expect(tabBKeys).toEqual(['a', 'b']);
  });

  it('resyncFromStorage で、自分は何も書いていなくても他タブの変更を取り込める', async () => {
    const gm = makeSharedGM();
    (globalThis as { GM?: unknown }).GM = gm;

    vi.resetModules();
    const tabA = await import('../../src/ui/store');
    await tabA.whenLoaded();

    vi.resetModules();
    const tabB = await import('../../src/ui/store');
    await tabB.whenLoaded();

    tabA.toggleStar(starInput('a'));
    await tabA.whenSynced();

    expect(tabB.getState().saved_items).toHaveLength(0);
    await tabB.resyncFromStorage();
    expect(tabB.getState().saved_items.map((i) => i.product_key)).toEqual(['a']);
  });
});
