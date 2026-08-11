// 12 — Caching: a simple in-memory TTL cache (same API shape as a Redis client).
// Run: node topics/12-caching.js

class TTLCache {
  #store = new Map();
  set(key, value, ttlMs = 5000) {
    const expiresAt = Date.now() + ttlMs;
    this.#store.set(key, { value, expiresAt });
  }
  get(key) {
    const entry = this.#store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) { this.#store.delete(key); return undefined; } // lazy expiry
    return entry.value;
  }
  has(key) { return this.get(key) !== undefined; }
}

const cache = new TTLCache();

// cache-aside pattern: check cache first, fall back to the "database"
async function getUser(id) {
  const cacheKey = `user:${id}`;
  if (cache.has(cacheKey)) {
    console.log("cache HIT for", cacheKey);
    return cache.get(cacheKey);
  }
  console.log("cache MISS for", cacheKey, "- querying 'database'...");
  const user = { id, name: "Aria" }; // pretend DB call
  cache.set(cacheKey, user, 1000);
  return user;
}

(async () => {
  await getUser(1); // MISS, then cached
  await getUser(1); // HIT
  await new Promise(r => setTimeout(r, 1100));
  await getUser(1); // MISS again — TTL expired
})();

console.log("In production, swap this class for a real Redis client (ioredis/node-redis) with the same get/set shape.");
