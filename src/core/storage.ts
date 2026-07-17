// C7: ストレージ抽象。GM.*(userscript マネージャ提供)を優先し、無ければ localStorage にフォールバックする。
// 値は常に JSON 直列化して保存する（GM/localStorage いずれのバックエンドでも同一表現）。

export interface GMLike {
  getValue: (key: string, defaultValue?: unknown) => Promise<unknown> | unknown;
  setValue: (key: string, value: unknown) => Promise<void> | void;
  deleteValue: (key: string) => Promise<void> | void;
}

export interface LocalStorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export interface StorageEnv {
  GM?: GMLike;
  localStorage?: LocalStorageLike;
}

export interface StorageBackend {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
  remove(key: string): Promise<void>;
}

function defaultEnv(): StorageEnv {
  const g = globalThis as unknown as { GM?: GMLike; localStorage?: LocalStorageLike };
  return { GM: g.GM, localStorage: g.localStorage };
}

function createGMStorage(gm: GMLike): StorageBackend {
  return {
    async get(key) {
      const raw = await gm.getValue(key, undefined);
      return raw === undefined ? undefined : JSON.parse(raw as string);
    },
    async set(key, value) {
      await gm.setValue(key, JSON.stringify(value));
    },
    async remove(key) {
      await gm.deleteValue(key);
    },
  };
}

function createLocalStorageStorage(ls: LocalStorageLike): StorageBackend {
  return {
    async get(key) {
      const raw = ls.getItem(key);
      return raw === null ? undefined : JSON.parse(raw);
    },
    async set(key, value) {
      ls.setItem(key, JSON.stringify(value));
    },
    async remove(key) {
      ls.removeItem(key);
    },
  };
}

export function resolveBackend(env: StorageEnv = defaultEnv()): StorageBackend {
  if (env.GM) return createGMStorage(env.GM);
  if (env.localStorage) return createLocalStorageStorage(env.localStorage);
  throw new Error('storage: GM も localStorage も利用できません');
}

export function createStorage(env: StorageEnv = defaultEnv()): StorageBackend {
  return resolveBackend(env);
}
