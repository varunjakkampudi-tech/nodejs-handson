const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { join } = require("node:path");
const { test } = require("node:test");

const lesson = join(__dirname, "..", "topics", "13-logging.js");
const options = { encoding: "utf8", timeout: 5000 };

test("the logging CLI emits only schema-shaped JSON lines above its level threshold", () => {
  const result = spawnSync(process.execPath, [lesson], options);
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  assert.match(result.stdout, /\r?\n$/);
  const rows = result.stdout.trimEnd().split(/\r?\n/).map(JSON.parse);
  assert.deepEqual(rows.map(({ level, msg, context }) => ({ level, msg, context })), [
    { level: "info", msg: "server started", context: { port: 3000 } },
    { level: "warn", msg: "high memory usage", context: { rssMB: 512 } },
    { level: "error", msg: "db connection failed", context: {} },
  ]);
  for (const row of rows) {
    assert.deepEqual(Object.keys(row), ["level", "msg", "time", "context"]);
    assert.equal(new Date(row.time).toISOString(), row.time);
  }
});

test("importing the logger alone writes nothing", () => {
  const result = spawnSync(process.execPath, ["-e", `require(${JSON.stringify(lesson)})`], options);
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "");
  assert.equal(result.stderr, "");
});

test("logger keeps envelope fields authoritative and drops unapproved context fields", () => {
  const { createLogger } = require(lesson);
  const lines = [];
  const logger = createLogger("warn", (line) => lines.push(line));
  logger.info("not printed", { port: 3000 });
  logger.warn("memory check", { rssMB: 42, port: "wrong type", msg: "ignored", time: "ignored" });
  assert.equal(lines.length, 1);
  const row = JSON.parse(lines[0]);
  assert.equal(row.level, "warn");
  assert.equal(row.msg, "memory check");
  assert.notEqual(row.time, "ignored");
  assert.deepEqual(row.context, { rssMB: 42 });
  for (const context of [null, 10, "not an object"]) {
    logger.warn("context omitted", context);
    assert.deepEqual(JSON.parse(lines.at(-1)).context, {});
  }
  assert.throws(() => createLogger("unknown"), RangeError);
});

test("logger rejects non-string messages without writing data or serializing objects", () => {
  const { createLogger } = require(lesson);
  const lines = [];
  const log = createLogger("warn", (line) => lines.push(line));
  let serialized = false;
  const request = {
    toJSON() {
      serialized = true;
      return { body: "example-only" };
    },
  };
  for (const input of [request, undefined, null, 10n]) {
    assert.throws(() => log.warn(input), { name: "TypeError", message: "Log message must be a string" });
  }
  assert.equal(serialized, false);
  assert.deepEqual(lines, []);
  log.info(request);
  assert.equal(serialized, false);
  log.warn("first\nsecond");
  assert.equal(lines.length, 1);
  assert.equal(lines[0].includes("\n"), false);
  assert.equal(JSON.parse(lines[0]).msg, "first\nsecond");
});
