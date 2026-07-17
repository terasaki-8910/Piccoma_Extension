import { describe, it, expect } from 'vitest';
import { PER_PAGE, totalPages, pageIdForIndex, computeTickPages } from '../../src/core/paging';

// C5: total_count/30 から total_page、N番目から page_id(ceil(N/30)) を境界含めて算出。
describe('paging', () => {
  it('PER_PAGE は 30', () => expect(PER_PAGE).toBe(30));

  it('totalPages: ceil(totalCount/30)、実測値 19438 → 648', () => {
    expect(totalPages(19438)).toBe(648);
    expect(totalPages(0)).toBe(0);
    expect(totalPages(1)).toBe(1);
    expect(totalPages(30)).toBe(1);
    expect(totalPages(31)).toBe(2);
  });

  it('pageIdForIndex: 1始まり N から ceil(N/30)。境界 N=1,30,31,total', () => {
    expect(pageIdForIndex(1)).toBe(1);
    expect(pageIdForIndex(30)).toBe(1);
    expect(pageIdForIndex(31)).toBe(2);
    expect(pageIdForIndex(60)).toBe(2);
    expect(pageIdForIndex(61)).toBe(3);
    expect(pageIdForIndex(19438)).toBe(648);
  });

  describe('computeTickPages', () => {
    it('totalPage=1 は [1] のみ', () => {
      expect(computeTickPages(1)).toEqual([1]);
    });

    it('先頭(1)と末尾(totalPage)を必ず含む', () => {
      const ticks = computeTickPages(648);
      expect(ticks[0]).toBe(1);
      expect(ticks[ticks.length - 1]).toBe(648);
    });

    it('前方(小さいページ番号)ほど間隔が密、後方ほど疎になる(幾何スケール)', () => {
      const ticks = computeTickPages(648);
      const gaps = ticks.slice(1).map((p, i) => p - ticks[i]);
      // 前半の平均間隔 < 後半の平均間隔
      const mid = Math.floor(gaps.length / 2);
      const frontAvg = gaps.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
      const backAvg = gaps.slice(mid).reduce((a, b) => a + b, 0) / (gaps.length - mid);
      expect(frontAvg).toBeLessThan(backAvg);
    });

    it('重複を除去し昇順に並ぶ', () => {
      const ticks = computeTickPages(648);
      expect(new Set(ticks).size).toBe(ticks.length);
      expect([...ticks]).toEqual([...ticks].sort((a, b) => a - b));
    });

    it('totalPage が count より小さければ、目盛りは totalPage を超えない範囲に収まる', () => {
      const ticks = computeTickPages(10, 30);
      expect(Math.max(...ticks)).toBeLessThanOrEqual(10);
      expect(Math.min(...ticks)).toBeGreaterThanOrEqual(1);
    });

    it('既定は概ね30件前後(重複除去で多少前後する)', () => {
      const ticks = computeTickPages(648);
      expect(ticks.length).toBeGreaterThan(15);
      expect(ticks.length).toBeLessThanOrEqual(30);
    });
  });
});
