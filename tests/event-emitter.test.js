const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { join } = require("node:path");

test("EventEmitter starts listeners in order but emit does not wait for async completion", () => {
  const example = join(__dirname, "..", "topics", "04-event-emitter.js");
  const lines = execFileSync(process.execPath, [example], {
    encoding: "utf8",
    timeout: 5000,
  }).trim().split(/\r?\n/);

  assert.deepEqual(lines.slice(-5), [
    "observer: started",
    "second listener: called",
    "emit: returned true",
    "observer: finished",
    "caller: completion observed",
  ]);
});
