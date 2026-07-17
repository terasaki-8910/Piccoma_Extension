// C5: 一覧APIのページング計算。totalCount/PER_PAGE から総ページ数、N番目のインデックスから該当 page_id を算出する。

export const PER_PAGE = 30;

export function totalPages(totalCount: number, perPage: number = PER_PAGE): number {
  if (totalCount <= 0) return 0;
  return Math.ceil(totalCount / perPage);
}

export function pageIdForIndex(n: number, perPage: number = PER_PAGE): number {
  return Math.ceil(n / perPage);
}
