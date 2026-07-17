import { describe, it, expect } from 'vitest';
import { createPageLoader } from '../../src/core/loader';

// C6: 低並列 + 間隔でページ取得し、取得済みページはキャッシュして重複 fetch しない。
// フェイク fetch で呼び出し回数・並列数・順序を検証する。
// マクロタスクを1つ挟むことで、実装が setTimeout で間隔を空けても drain が進む。
const flush = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
};

describe('createPageLoader: キャッシュ/重複排除', () => {
  it('取得済みページを再 fetch しない（loadRange/load をまたいで各ページ1回）', async () => {
    const calls = new Map<number, number>();
    const fetchPage = async (id: number) => {
      calls.set(id, (calls.get(id) ?? 0) + 1);
      return { pageId: id };
    };
    const loader = createPageLoader({ fetchPage, concurrency: 3, intervalMs: 0 });

    await loader.loadRange(1, 3);
    await loader.load(2);
    await loader.loadRange(2, 4);

    for (let i = 1; i <= 4; i++) expect(calls.get(i)).toBe(1);
    expect(loader.has(2)).toBe(true);
    expect(loader.has(5)).toBe(false);
  });

  it('同一ページの同時 load は 1 回の fetch にまとめる', async () => {
    let calls = 0;
    let resolveGate: ((v: unknown) => void) | undefined;
    const fetchPage = (_id: number) =>
      new Promise((resolve) => {
        calls++;
        resolveGate = resolve;
      });
    const loader = createPageLoader({ fetchPage, concurrency: 2, intervalMs: 0 });

    const p1 = loader.load(7);
    const p2 = loader.load(7);
    await flush();
    expect(calls).toBe(1);

    resolveGate?.({ pageId: 7 });
    expect(await p1).toEqual(await p2);
  });
});

describe('createPageLoader: 低並列（concurrency）', () => {
  it('同時 in-flight 数が concurrency を超えない', async () => {
    const gates: Array<() => void> = [];
    let inFlight = 0;
    let maxInFlight = 0;
    const calls = new Map<number, number>();
    const fetchPage = (id: number) =>
      new Promise<{ pageId: number }>((resolve) => {
        calls.set(id, (calls.get(id) ?? 0) + 1);
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        gates.push(() => {
          inFlight--;
          resolve({ pageId: id });
        });
      });
    const loader = createPageLoader({ fetchPage, concurrency: 2, intervalMs: 0 });

    const done = loader.loadRange(1, 6);
    await flush();
    expect(inFlight).toBeLessThanOrEqual(2); // 初回に concurrency を超えて起動しない

    let guard = 0;
    while (gates.length > 0 && guard++ < 200) {
      gates.shift()!();
      await flush();
    }
    const result = await done;

    expect(maxInFlight).toBeLessThanOrEqual(2);
    expect(result).toHaveLength(6);
    for (let i = 1; i <= 6; i++) expect(calls.get(i)).toBe(1);
  });

  it('concurrency=1 では昇順に逐次取得する', async () => {
    const order: number[] = [];
    const fetchPage = async (id: number) => {
      order.push(id);
      return { pageId: id };
    };
    const loader = createPageLoader({ fetchPage, concurrency: 1, intervalMs: 0 });
    await loader.loadRange(1, 4);
    expect(order).toEqual([1, 2, 3, 4]);
  });
});
