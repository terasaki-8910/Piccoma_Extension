// C3: 一覧APIの id と /web/product/{id} URL から、同一作品で常に同一の product_key を得る。

const PRODUCT_URL_PATTERN = /\/web\/product\/(\d+)(?:[/?#]|$)/;

export function productKeyFromItem(item: { id: number | string }): string {
  return String(item.id);
}

export function productKeyFromUrl(url: string): string | null {
  const match = PRODUCT_URL_PATTERN.exec(url);
  return match ? match[1] : null;
}
