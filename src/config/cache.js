/**
 * Redis-shaped in-memory cache.
 * Swap the implementation later without touching callers.
 */
const store = new Map();

function now() {
  return Date.now();
}

export const cache = {
  async get(key) {
    const entry = store.get(key);
    if (!entry) return null;
    if (entry.expiresAt && now() > entry.expiresAt) {
      store.delete(key);
      return null;
    }
    return entry.value;
  },

  async set(key, value, ttlMs = 0) {
    store.set(key, {
      value,
      expiresAt: ttlMs ? now() + ttlMs : 0,
    });
    return true;
  },

  async del(key) {
    store.delete(key);
    return true;
  },

  async wrap(key, ttlMs, producer) {
    const hit = await cache.get(key);
    if (hit !== null && hit !== undefined) return hit;
    const value = await producer();
    await cache.set(key, value, ttlMs);
    return value;
  },
};

export const TTL = {
  minute: 60 * 1000,
  fiveMinutes: 5 * 60 * 1000,
  hour: 60 * 60 * 1000,
  sixHours: 6 * 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
};
