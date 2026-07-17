import { describe, it, expect } from 'vitest';
import { INJECTION_MATCH, matchesGenreList, parseListParams, nextPageUrl } from '../../src/core/api';

// A3: @match 相当のパターンが genre/product/list/* に限定されること + 一覧API URL 導出。
describe('api: 一覧の対象判定とエンドポイント導出', () => {
  it('INJECTION_MATCH は一覧に限定した固定文字列（ACCEPTANCE A2/A3）', () => {
    expect(INJECTION_MATCH).toBe('https://piccoma.com/web/genre/product/list/*');
  });

  it('matchesGenreList: 一覧ページのみ true', () => {
    expect(matchesGenreList('https://piccoma.com/web/genre/product/list/2/K')).toBe(true);
    expect(matchesGenreList('https://piccoma.com/web/genre/product/list/10/N?foo=1#x')).toBe(true);
  });

  it('matchesGenreList: 作品ビューア/他系/他ホストは false', () => {
    expect(matchesGenreList('https://piccoma.com/web/product/48402')).toBe(false);
    expect(matchesGenreList('https://piccoma.com/web/viewer/48402/1')).toBe(false);
    expect(matchesGenreList('https://piccoma.com/web/')).toBe(false);
    expect(matchesGenreList('https://piccoma.com/web/genre')).toBe(false);
    expect(matchesGenreList('https://example.com/web/genre/product/list/2/K')).toBe(false);
  });

  it('parseListParams: 一覧URLから result_id/sort_type/list_type を機械導出', () => {
    expect(parseListParams('https://piccoma.com/web/genre/product/list/2/K')).toEqual({
      result_id: '2',
      list_type: 'G',
      sort_type: 'K',
    });
    expect(parseListParams('https://piccoma.com/web/genre/product/list/10/N')).toEqual({
      result_id: '10',
      list_type: 'G',
      sort_type: 'N',
    });
  });

  it('parseListParams: 非該当URLは null', () => {
    expect(parseListParams('https://piccoma.com/web/product/48402')).toBeNull();
  });

  it('nextPageUrl: page_id 付き next_page/list URL を組み立てる', () => {
    const params = { result_id: '2', list_type: 'G', sort_type: 'K' };
    const url = new URL(nextPageUrl(params, 1));
    expect(url.origin + url.pathname).toBe('https://piccoma.com/web/next_page/list');
    expect(url.searchParams.get('result_id')).toBe('2');
    expect(url.searchParams.get('list_type')).toBe('G');
    expect(url.searchParams.get('sort_type')).toBe('K');
    expect(url.searchParams.get('page_id')).toBe('1');

    const url648 = new URL(nextPageUrl(params, 648));
    expect(url648.searchParams.get('page_id')).toBe('648');
  });
});
