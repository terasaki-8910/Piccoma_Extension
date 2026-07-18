import { describe, it, expect } from 'vitest';
import { INJECTION_MATCH, matchesSupportedList, parseListParams, nextPageUrl } from '../../src/core/api';

// A3: @match 相当のパターンが一覧種別(ジャンル別/テーマ別)に限定されること + 一覧API URL 導出。
describe('api: 一覧の対象判定とエンドポイント導出', () => {
  it('INJECTION_MATCH はジャンル別/テーマ別一覧に限定した固定文字列の配列（ACCEPTANCE A2/A3）', () => {
    expect(INJECTION_MATCH).toEqual([
      'https://piccoma.com/web/genre/product/list/*',
      'https://piccoma.com/web/theme/product/list/*',
    ]);
  });

  it('matchesSupportedList: ジャンル別一覧ページのみ true', () => {
    expect(matchesSupportedList('https://piccoma.com/web/genre/product/list/2/K')).toBe(true);
    expect(matchesSupportedList('https://piccoma.com/web/genre/product/list/10/N?foo=1#x')).toBe(true);
  });

  it('matchesSupportedList: テーマ別一覧ページも true（実サイトで next_page/list API・商品カード構造が同一と実測確認済み）', () => {
    expect(matchesSupportedList('https://piccoma.com/web/theme/product/list/1/K')).toBe(true);
    expect(matchesSupportedList('https://piccoma.com/web/theme/product/list/424656/K?foo=1#x')).toBe(true);
  });

  it('matchesSupportedList: 作品ビューア/他系/他ホストは false', () => {
    expect(matchesSupportedList('https://piccoma.com/web/product/48402')).toBe(false);
    expect(matchesSupportedList('https://piccoma.com/web/viewer/48402/1')).toBe(false);
    expect(matchesSupportedList('https://piccoma.com/web/')).toBe(false);
    expect(matchesSupportedList('https://piccoma.com/web/genre')).toBe(false);
    expect(matchesSupportedList('https://piccoma.com/web/theme')).toBe(false);
    expect(matchesSupportedList('https://piccoma.com/web/ranking/K/P/1')).toBe(false);
    expect(matchesSupportedList('https://example.com/web/genre/product/list/2/K')).toBe(false);
  });

  it('parseListParams: ジャンル別一覧URLから result_id/sort_type/list_type(G) を機械導出', () => {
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

  it('parseListParams: テーマ別一覧URLから result_id/sort_type/list_type(T) を機械導出', () => {
    expect(parseListParams('https://piccoma.com/web/theme/product/list/1/K')).toEqual({
      result_id: '1',
      list_type: 'T',
      sort_type: 'K',
    });
    expect(parseListParams('https://piccoma.com/web/theme/product/list/424656/K')).toEqual({
      result_id: '424656',
      list_type: 'T',
      sort_type: 'K',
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

  it('nextPageUrl: テーマ別(list_type=T)でも同じ形で組み立てる', () => {
    const params = { result_id: '1', list_type: 'T', sort_type: 'K' };
    const url = new URL(nextPageUrl(params, 1));
    expect(url.searchParams.get('result_id')).toBe('1');
    expect(url.searchParams.get('list_type')).toBe('T');
  });
});
