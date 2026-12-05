// 12 — Caching: a simple in-memory TTL cache.
// Run: node topics/12-caching.js

class TTLCache {
  #store = new Map();
  #now;

  constructor(now = Date.now) {
    this.#now = now;
  }

  set(key, value, ttlMs = 5000) {
    if (!Number.isFinite(ttlMs) || ttlMs < 0) {
      throw new RangeError("TTL must be a finite, non-negative number of milliseconds");
    }
    const expiresAt = this.#now() + ttlMs;
    this.#store.set(key, { value, expiresAt });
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
  console.log("This cache is local to one process and removes expired keys on access. A Redis client has different expiration options and requires serialization.");
}

if (require.main === module) {
  runDemo().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { TTLCache };
