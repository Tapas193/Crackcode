import NodeCache from 'node-cache';

// Cache with default TTL of 10 minutes (600 seconds)
const cache = new NodeCache({ stdTTL: 600, checkperiod: 120 });

export class CacheService {
  static get<T>(key: string): T | undefined {
    return cache.get<T>(key);
  }

  static set<T>(key: string, value: T, ttlSeconds?: number): boolean {
    if (ttlSeconds) {
      return cache.set(key, value, ttlSeconds);
    }
    return cache.set(key, value);
  }

  static del(key: string): number {
    return cache.del(key);
  }

  static flush(): void {
    cache.flushAll();
  }
}

