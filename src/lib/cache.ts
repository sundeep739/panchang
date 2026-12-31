/**
 * Insert into a Map used as a size-capped cache. When full, the oldest
 * quarter of the entries is dropped (Map preserves insertion order).
 */
export function boundedSet<K, V>(cache: Map<K, V>, key: K, value: V, limit: number): void {
  if (cache.size >= limit) {
    const drop = Math.max(1, Math.floor(limit / 4))
    let i = 0
    for (const k of cache.keys()) {
      cache.delete(k)
      if (++i >= drop) break
    }
  }
  cache.set(key, value)
}
