const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { join } = require("node:path");

test("the stream lesson waits for drain without retrying the accepted chunk", () => {
  const entry = join(__dirname, "..", "topics", "05-streams-buffers.js");
  const lines = execFileSync(process.execPath, [entry], {
    encoding: "utf8",
    timeout: 5000,
  }).trim().split(/\r?\n/);

  assert.deepEqual(lines.slice(0, 11), [
    "received: 2",
    "received: 4",
    "received: 6",
    "received: 8",
    "received: 10",
    "pipeline finished successfully",
    "sink received: first",
    "first write can continue: false",
    "sink drained",
    "producer resuming",
    "sink received: second",
  ]);
  assert.equal(lines.filter(line => line === "sink received: first").length, 1);
  assert.equal(lines.filter(line => line === "sink received: second").length, 1);
  assert.equal(lines.at(-1), "Buffer as hex: 68656c6c6f");
});
