const assert = require("node:assert/strict");
const { test } = require("node:test");
const { TTLCache } = require("../topics/12-caching");

test("an entry expires at its deadline, not after it", () => {
  let now = 10;
  const cache = new TTLCache(() => now);
  cache.set("key", "value", 5);
  now = 14;
  assert.equal(cache.get("key"), "value");
  now = 15;
  assert.equal(cache.get("key"), undefined);
  assert.equal(cache.has("key"), false);
});

test("stored undefined differs from an absent key", () => {
  const cache = new TTLCache(() => 10);
  cache.set("present", undefined);
  assert.equal(cache.get("present"), undefined);
  assert.equal(cache.has("present"), true);
  assert.equal(cache.has("missing"), false);
});

test("zero expires immediately and invalid TTLs are rejected", () => {
  const cache = new TTLCache(() => 10);
  cache.set("key", "value", 0);
  assert.equal(cache.has("key"), false);
  for (const ttl of [-1, NaN, Infinity, "5"]) {
    assert.throws(() => cache.set("key", "value", ttl), RangeError);
  }
});

test("a new write replaces both the value and the original deadline", () => {
  let now = 10;
  const cache = new TTLCache(() => now);
  cache.set("key", "old", 5);
  now = 14;
  cache.set("key", "new", 5);
  now = 15;
  assert.equal(cache.get("key"), "new");
  now = 19;
  assert.equal(cache.has("key"), false);
});

test("bounded cache evicts the oldest write, even for keys that are never read", () => {
  const cache = new TTLCache(() => 10, { maxEntries: 2 });
  cache.set("oldest", 1);
  cache.set("next", 2);
  assert.equal(cache.get("oldest"), 1); // Reads do not change write order.
  cache.set("newest", 3);
  assert.equal(cache.has("oldest"), false);
  assert.equal(cache.get("next"), 2);
  assert.equal(cache.get("newest"), 3);
});

test("rewrites become newest and an immediately expired write consumes no slot", () => {
  const cache = new TTLCache(() => 10, { maxEntries: 2 });
  cache.set("rewritten", "original");
  cache.set("evict-me", true);
  cache.set("rewritten", "new");
  cache.set("zero", true, 0);
  assert.equal(cache.has("evict-me"), true);
  cache.set("third", true);
  assert.equal(cache.has("evict-me"), false);
  assert.equal(cache.get("rewritten"), "new");
  cache.set("rewritten", "expired", 0);
  assert.equal(cache.has("rewritten"), false);
  assert.equal(cache.has("third"), true);
});

test("cache capacity must be a positive safe integer", () => {
  for (const maxEntries of [0, -1, 1.5, Infinity, "2"]) {
    assert.throws(() => new TTLCache(() => 0, { maxEntries }), RangeError);
  }
});

test("a full cache reclaims a newer expired entry before evicting an older live write", () => {
  let now = 10;
  const cache = new TTLCache(() => now, { maxEntries: 2 });
  cache.set("long-lived", "keep", 100);
  cache.set("short-lived", "expires", 5);
  now = 15;
  cache.set("fresh", "new", 50);
  assert.equal(cache.get("long-lived"), "keep");
  assert.equal(cache.has("short-lived"), false);
  assert.equal(cache.get("fresh"), "new");
});
