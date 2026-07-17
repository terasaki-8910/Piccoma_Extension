import { describe, it, expect } from 'vitest';
import { PER_PAGE, totalPages, pageIdForIndex } from '../../src/core/paging';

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
});
