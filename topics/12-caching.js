// 12 — Caching: a bounded in-memory TTL cache.
// Run: node topics/12-caching.js

class TTLCache {
  #store = new Map();
  #now;
  #maxEntries;

  constructor(now = Date.now, { maxEntries = 256 } = {}) {
    if (!Number.isSafeInteger(maxEntries) || maxEntries < 1) {
      throw new RangeError("Cache capacity must be a positive safe integer");
    }
    this.#now = now;
    this.#maxEntries = maxEntries;
  }

  set(key, value, ttlMs = 5000) {
    if (!Number.isFinite(ttlMs) || ttlMs < 0) {
      throw new RangeError("TTL must be a finite, non-negative number of milliseconds");
    }
    if (ttlMs === 0) {
      this.#store.delete(key);
      return;
    }
    const now = this.#now();
    const expiresAt = now + ttlMs;
    // Map insertion order represents write order. Rewriting moves the key to the end.
    this.#store.delete(key);
    this.#store.set(key, { value, expiresAt });
    if (this.#store.size > this.#maxEntries) {
      // Expiry order can differ from write order. Reclaim expired slots first.
      for (const [storedKey, entry] of this.#store) {
        if (entry.expiresAt <= now) this.#store.delete(storedKey);
      }
      if (this.#store.size > this.#maxEntries) {
        this.#store.delete(this.#store.keys().next().value);
      }
    }
  }

  #getLiveEntry(key) {
    const entry = this.#store.get(key);
    if (entry && this.#now() >= entry.expiresAt) {
      this.#store.delete(key);
      return undefined;
    }
    return entry;
  }

  get(key) {
    return this.#getLiveEntry(key)?.value;
  }

  has(key) {
    return this.#getLiveEntry(key) !== undefined;
  }
}

async function runDemo() {
  const cache = new TTLCache();

  // Cache-aside: look up a value before doing the slower work.
  function getUser(id) {
    const key = `user:${id}`;
    const cached = cache.get(key);
    if (cached !== undefined) {
      console.log("cache HIT for", key);
      return cached;
    }
    console.log("cache MISS for", key, "- querying 'database'...");
    const user = { id, name: "Aria" }; // pretend DB call
    cache.set(key, user, 1000);
    return user;
  }

  getUser(1);
  getUser(1);
  await new Promise(resolve => setTimeout(resolve, 1100));
  getUser(1);
  console.log("This process-local cache lazily expires keys and evicts the oldest live write if expired entries cannot free space above 256 entries. This is an entry limit, not a byte limit. A Redis client has different expiration options and requires serialization.");
}

if (require.main === module) {
  runDemo().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { TTLCache };
