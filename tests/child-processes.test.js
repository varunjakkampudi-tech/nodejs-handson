const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { test } = require("node:test");

test("the child-process lesson counts complete output lines without a phantom last line", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "nodejs-handson-child-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const file of ["one.txt", "two.txt", "three.txt"]) {
    writeFileSync(join(cwd, file), "");
  }

  const options = { cwd, encoding: "utf8", timeout: 5000 };
  const listing = process.platform === "win32"
    ? spawnSync("cmd", ["/c", "dir"], options)
    : spawnSync("ls", ["-la"], options);
  assert.ifError(listing.error);
  assert.equal(listing.status, 0, listing.stderr);
  assert.match(listing.stdout, /(?:\r?\n)$/);
  const expected = listing.stdout.replace(/\r?\n$/, "").split(/\r?\n/).length;

  const lesson = join(__dirname, "..", "topics", "11-child-processes.js");
  const result = spawnSync(process.execPath, [lesson], options);
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  const count = result.stdout.match(/spawn finished with code 0, ~?(\d+) lines of output/);
  assert.ok(count, result.stdout);
  assert.equal(Number(count[1]), expected);
  assert.match(result.stdout, /exec output: Hello from exec/);
});
