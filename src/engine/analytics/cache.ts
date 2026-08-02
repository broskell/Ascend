type CacheEntry = {
  value: unknown;
  computedAt: Date;
};

class AnalyticsCache {
  private store = new Map<string, CacheEntry>();

  get<T>(key: string, maxAgeMs = 3600000): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() - entry.computedAt.getTime() > maxAgeMs) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  set(key: string, value: unknown): void {
    this.store.set(key, { value, computedAt: new Date() });
  }

  invalidate(prefix?: string): void {
    if (!prefix) {
      this.store.clear();
      return;
    }
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) this.store.delete(key);
    }
  }

  getAll(): Map<string, unknown> {
    const result = new Map<string, unknown>();
    for (const [key, entry] of this.store) {
      result.set(key, entry.value);
    }
    return result;
  }
}

export const analyticsCache = new AnalyticsCache();
