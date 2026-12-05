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
