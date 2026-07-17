// 媒体フィルタ（C1 / E2）。一覧 API の作品オブジェクトが持つフラグから媒体を判定し、選択媒体のみ残す。
// 判定はここに集約する（SPEC 制約: DOM/API 変更に強くするためセレクタ・フラグ参照は1箇所に集約）。

export type Medium = 'novel' | 'webtoon' | 'manga';

interface MediumFlags {
  is_novel?: number;
  is_smartoon?: number;
}

interface AppOnlyFlag {
  is_appOnly?: number;
}

export function classifyMedium(item: MediumFlags): Medium {
  if (item.is_novel === 1) return 'novel';
  if (item.is_smartoon === 1) return 'webtoon';
  return 'manga';
}

export interface FilterOptions {
  show: { novel: boolean; webtoon: boolean; manga: boolean };
  excludeAppOnly?: boolean;
}

export function filterProducts<T extends MediumFlags & AppOnlyFlag>(
  items: T[],
  { show, excludeAppOnly }: FilterOptions,
): T[] {
  return items.filter((item) => {
    if (excludeAppOnly && item.is_appOnly === 1) return false;
    return show[classifyMedium(item)];
  });
}
