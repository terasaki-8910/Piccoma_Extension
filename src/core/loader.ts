export interface PageLoaderOptions<T> {
  fetchPage: (pageId: number) => Promise<T>;
  concurrency?: number;
  intervalMs?: number;
}

export interface PageLoader<T> {
  load(pageId: number): Promise<T>;
  loadRange(from: number, to: number): Promise<T[]>;
  has(pageId: number): boolean;
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export function createPageLoader<T>({
  fetchPage,
  concurrency = 1,
  intervalMs = 0,
}: PageLoaderOptions<T>): PageLoader<T> {
  const cache = new Map<number, T>();
  const inFlight = new Map<number, Promise<T>>();

  const fetchOne = (pageId: number): Promise<T> => {
    const cached = cache.get(pageId);
    if (cached !== undefined) return Promise.resolve(cached);

    const pending = inFlight.get(pageId);
    if (pending) return pending;

    const promise = (async () => {
      try {
        const result = await fetchPage(pageId);
        cache.set(pageId, result);
        return result;
      } finally {
        inFlight.delete(pageId);
      }
    })();
    inFlight.set(pageId, promise);
    return promise;
  };

  const load = (pageId: number): Promise<T> => fetchOne(pageId);

  const loadRange = async (from: number, to: number): Promise<T[]> => {
    const pageIds: number[] = [];
    for (let i = from; i <= to; i++) pageIds.push(i);

    let cursor = 0;
    const worker = async () => {
      while (cursor < pageIds.length) {
        const pageId = pageIds[cursor++];
        await fetchOne(pageId);
        if (intervalMs > 0 && cursor < pageIds.length) await sleep(intervalMs);
      }
    };

    const workerCount = Math.min(concurrency, pageIds.length);
    await Promise.all(Array.from({ length: workerCount }, () => worker()));

    return pageIds.map((pageId) => cache.get(pageId) as T);
  };

  const has = (pageId: number): boolean => cache.has(pageId);

  return { load, loadRange, has };
}
