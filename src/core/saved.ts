export type ListType = 'favorite' | 'read_later';

export interface SavedItem {
  product_key: string;
  title: string;
  url: string;
  thumbnail_url: string;
  list_type: ListType;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ToggleSavedInput {
  product_key: string;
  list_type: ListType;
  title?: string;
  url?: string;
  thumbnail_url?: string;
}

export function toggleSaved(items: SavedItem[], input: ToggleSavedInput, now: string): SavedItem[] {
  const idx = items.findIndex(
    (item) => item.product_key === input.product_key && item.list_type === input.list_type,
  );

  if (idx === -1) {
    const created: SavedItem = {
      product_key: input.product_key,
      list_type: input.list_type,
      title: input.title ?? '',
      url: input.url ?? '',
      thumbnail_url: input.thumbnail_url ?? '',
      created_at: now,
      updated_at: now,
      deleted_at: null,
    };
    return [...items, created];
  }

  const existing = items[idx];
  const wasActive = existing.deleted_at === null;
  const toggled: SavedItem = {
    ...existing,
    title: input.title ?? existing.title,
    url: input.url ?? existing.url,
    thumbnail_url: input.thumbnail_url ?? existing.thumbnail_url,
    updated_at: now,
    deleted_at: wasActive ? now : null,
  };

  const next = items.slice();
  next[idx] = toggled;
  return next;
}

export function activeSaved(items: SavedItem[], list_type?: ListType): SavedItem[] {
  return items.filter(
    (item) => item.deleted_at === null && (list_type === undefined || item.list_type === list_type),
  );
}

export function isSaved(items: SavedItem[], product_key: string, list_type: ListType): boolean {
  return items.some(
    (item) =>
      item.product_key === product_key && item.list_type === list_type && item.deleted_at === null,
  );
}
