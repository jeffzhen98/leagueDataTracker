// Simple in-memory cache with TTL. This cache stores player puuid
type Entry<T> = { value: T; expiresAt: number };
type Store = Map<string, Entry<any>>;

const g = globalThis as any;
if (!g.__APP_CACHE__) g.__APP_CACHE__ = new Map() as Store;
const store: Store = g.__APP_CACHE__;

export function cacheGet<T>(key: string): T | undefined {
  const e = store.get(key);
  if (!e) return undefined;
  if (Date.now() > e.expiresAt) {
    store.delete(key);
    return undefined;
  }
  return e.value as T;
}

export function cacheSet<T>(key: string, value: T, ttlMs = 5 * 60 * 1000) {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function cacheDel(key: string) {
  store.delete(key);
}
