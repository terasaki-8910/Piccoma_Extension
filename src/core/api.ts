// piccoma ジャンル別/テーマ別一覧の対象判定 + 一覧 API のパラメータ導出/URL組み立て。
// userscript の `@match` とここでの判定ロジックは INJECTION_MATCH を単一ソースとして一致させる。
//
// ジャンル別(/web/genre/product/list/{id}/{sort})とテーマ別(/web/theme/product/list/{id}/{sort})は
// 実サイトで実測確認済み: URL形・next_page/list API・商品カード構造が完全に同一で、違いは
// result_id の意味空間(ジャンルIDとテーマIDは別物)と、API に渡す list_type コードだけ(ジャンル=G、
// テーマ=T)。新しい一覧種別が今後見つかった場合もこのテーブルに1行足すだけで対応できる。
const LIST_KINDS = [
  { pathPrefix: '/web/genre/product/list/', listType: 'G' },
  { pathPrefix: '/web/theme/product/list/', listType: 'T' },
] as const;

export const INJECTION_MATCH: string[] = LIST_KINDS.map((k) => `https://piccoma.com${k.pathPrefix}*`);

export interface ListParams {
  result_id: string;
  list_type: string;
  sort_type: string;
}

const LIST_HOST = 'piccoma.com';
const NEXT_PAGE_LIST_URL = 'https://piccoma.com/web/next_page/list';

function parseUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

function matchingListKind(pathname: string): (typeof LIST_KINDS)[number] | null {
  return LIST_KINDS.find((k) => pathname.startsWith(k.pathPrefix) && pathname.length > k.pathPrefix.length) ?? null;
}

export function matchesSupportedList(url: string): boolean {
  const parsed = parseUrl(url);
  if (!parsed) return false;
  return parsed.hostname === LIST_HOST && matchingListKind(parsed.pathname) !== null;
}

export function parseListParams(url: string): ListParams | null {
  const parsed = parseUrl(url);
  if (!parsed || parsed.hostname !== LIST_HOST) return null;
  const kind = matchingListKind(parsed.pathname);
  if (!kind) return null;

  const rest = parsed.pathname.slice(kind.pathPrefix.length);
  const [result_id, sort_type] = rest.split('/').filter(Boolean);
  if (!result_id || !sort_type) return null;

  return { result_id, list_type: kind.listType, sort_type };
}

export function nextPageUrl(params: ListParams, pageId: number): string {
  const url = new URL(NEXT_PAGE_LIST_URL);
  url.searchParams.set('result_id', params.result_id);
  url.searchParams.set('list_type', params.list_type);
  url.searchParams.set('sort_type', params.sort_type);
  url.searchParams.set('page_id', String(pageId));
  return url.toString();
}
