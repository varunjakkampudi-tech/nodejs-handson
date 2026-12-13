const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { resolve } = require("node:path");
const { test } = require("node:test");

test("the CommonJS example demonstrates only the promised ordering", () => {
  const entry = resolve(__dirname, "../topics/01-event-loop-libuv.js");
  const lines = execFileSync(process.execPath, [entry], {
    encoding: "utf8",
    timeout: 5000,
  }).trim().split(/\r?\n/);

  assert.deepEqual(lines.slice(0, 4), [
    "sync:start",
    "sync:end",
    "top:next-tick",
    "top:promise",
  ]);
  assert.deepEqual(lines.filter(line => line.startsWith("io:")), [
    "io:read-complete",
    "io:immediate",
    "io:timeout",
  ]);
  // Both top-level callbacks run; their relative order is not contractual.
  assert.deepEqual(lines.slice(4).filter(line => line.startsWith("top:")).sort(), [
    "top:immediate",
    "top:timeout",
  ]);
});
