const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { test } = require("node:test");

const lesson = path.join(__dirname, "..", "topics", "10-error-handling.js");

function run(...args) {
  const env = { ...process.env };
  delete env.NODE_OPTIONS;
  const result = spawnSync(process.execPath, args, { encoding: "utf8", env, timeout: 5000 });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return result;
}

test("expected errors are handled before the next operation", () => {
  const result = run(lesson);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Handled operational error \(400\)/);
  assert.match(result.stdout, /Next operation: success/);
  assert.equal(result.stderr, "");
});

for (const [mode, origin, message] of [
  ["--fatal-throw", "uncaughtException", "Simulated programmer error"],
  ["--fatal-rejection", "unhandledRejection", "Simulated unhandled rejection"],
]) {
  test(`${mode} exits with a diagnostic and no recovery output`, () => {
    const result = run("--unhandled-rejections=strict", lesson, mode);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(`Observed fatal error (${origin})`));
    assert.ok(result.stderr.includes(`Error: ${message}`));
    assert.equal(result.stdout, "");
  });
}

test("importing the lesson leaves global fatal-event listeners unchanged", () => {
  const result = run("-e", `
    const assert = require("node:assert/strict");
    const events = ["uncaughtException", "uncaughtExceptionMonitor", "unhandledRejection"];
    const listenerCounts = () => events.map(name => process.listenerCount(name));
    const before = listenerCounts();
    require(process.argv[1]);
    assert.deepEqual(listenerCounts(), before);
  `, lesson);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "");
  assert.equal(result.stderr, "");
});

test("unknown mode reports usage as a command error", () => {
  const result = run(lesson, "--unknown");
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Usage:/);
  assert.equal(result.stdout, "");
});
