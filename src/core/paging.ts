// C5: 一覧APIのページング計算。totalCount/PER_PAGE から総ページ数、N番目のインデックスから該当 page_id を算出する。

export const PER_PAGE = 30;

export function totalPages(totalCount: number, perPage: number = PER_PAGE): number {
  if (totalCount <= 0) return 0;
  return Math.ceil(totalCount / perPage);
}

export function pageIdForIndex(n: number, perPage: number = PER_PAGE): number {
  return Math.ceil(n / perPage);
}

/**
 * ページ範囲ピッカー用の目盛りページ番号を算出する。前方(小さいページ番号)を密に、後方を疎にする
 * 幾何(対数)スケール: tick(i) = round(totalPage ** (i/(count-1)))。648ページなら概ね
 * 1,3,9,28,87,266,648 のように増える。重複は除去し、1 と totalPage は必ず含める。
 */
export function computeTickPages(totalPage: number, count = 30): number[] {
  if (totalPage <= 1) return [1];
  const n = Math.min(count, totalPage);
  const ticks = new Set<number>([1, totalPage]);
  for (let i = 0; i < n; i++) {
    const p = Math.round(totalPage ** (i / (n - 1)));
    ticks.add(Math.max(1, Math.min(totalPage, p)));
  }
  return Array.from(ticks).sort((a, b) => a - b);
}
