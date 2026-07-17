// piccoma ジャンル一覧の対象判定 + 一覧 API のパラメータ導出/URL組み立て。
// userscript の `@match` とここでの判定ロジックは INJECTION_MATCH を単一ソースとして一致させる。

export const INJECTION_MATCH = 'https://piccoma.com/web/genre/product/list/*';

export interface ListParams {
  result_id: string;
  list_type: string;
  sort_type: string;
}

const GENRE_LIST_HOST = 'piccoma.com';
const GENRE_LIST_PATH_PREFIX = '/web/genre/product/list/';
const NEXT_PAGE_LIST_URL = 'https://piccoma.com/web/next_page/list';

function parseUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

export function matchesGenreList(url: string): boolean {
  const parsed = parseUrl(url);
  if (!parsed) return false;
  return (
    parsed.hostname === GENRE_LIST_HOST &&
    parsed.pathname.startsWith(GENRE_LIST_PATH_PREFIX) &&
    parsed.pathname.length > GENRE_LIST_PATH_PREFIX.length
  );
}

export function parseListParams(url: string): ListParams | null {
  if (!matchesGenreList(url)) return null;
  const parsed = parseUrl(url);
  if (!parsed) return null;

  const rest = parsed.pathname.slice(GENRE_LIST_PATH_PREFIX.length);
  const [result_id, sort_type] = rest.split('/').filter(Boolean);
  if (!result_id || !sort_type) return null;

  return { result_id, list_type: 'G', sort_type };
}

export function nextPageUrl(params: ListParams, pageId: number): string {
  const url = new URL(NEXT_PAGE_LIST_URL);
  url.searchParams.set('result_id', params.result_id);
  url.searchParams.set('list_type', params.list_type);
  url.searchParams.set('sort_type', params.sort_type);
  url.searchParams.set('page_id', String(pageId));
  return url.toString();
}
