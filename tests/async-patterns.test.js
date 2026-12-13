const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");
const { test } = require("node:test");

const entry = resolve(__dirname, "../topics/03-async-patterns.js");

function run(...args) {
  return spawnSync(process.execPath, ["--unhandled-rejections=strict", ...args], {
    encoding: "utf8",
    timeout: 5000,
  });
}

test("the CLI compares three I/O forms and demonstrates that rejection does not cancel a sibling", () => {
  const dir = mkdtempSync(join(tmpdir(), "node-async-lesson-"));
  try {
    const input = join(dir, "example.txt");
    writeFileSync(input, "sample");
    const result = run(entry, input);
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, "");
    assert.deepEqual(result.stdout.trim().split(/\r?\n/), [
      "callback style: read 6 chars",
      "promisified + await: read 6 chars",
      "fs/promises native: read 6 chars",
      "Promise.all rejected; sibling still pending",
      "sibling completed after the aggregate rejection",
    ]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a missing fixture fails cleanly with one handled error", () => {
  const dir = mkdtempSync(join(tmpdir(), "node-async-lesson-"));
  try {
    const result = run(entry, join(dir, "missing.txt"));
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.equal(result.stderr.trim(), "Async lesson failed: ENOENT");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("requiring the module does not start the demonstration", () => {
  const result = run("-e", `require(${JSON.stringify(entry)})`);
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "");
  assert.equal(result.stderr, "");
});
