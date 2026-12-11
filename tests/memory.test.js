const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

const entry = path.join(__dirname, "../topics/15-node-internals-memory.js");
const MiB = 1024 ** 2;

function run(...flags) {
  const output = execFileSync(process.execPath, [...flags, entry], {
    encoding: "utf8",
    timeout: 10_000,
  });
  const samples = Object.fromEntries(output.split(/\r?\n/)
    .filter(line => line.startsWith("{"))
    .map(line => JSON.parse(line))
    .map(({ phase, ...metrics }) => [phase, metrics]));
  return { output, samples };
}

test("the memory lesson contrasts JS records with live Buffer backing storage", () => {
  const { output, samples } = run();
  assert.deepEqual(Object.keys(samples), ["baseline", "js-records", "buffer", "released"]);
  for (const metrics of Object.values(samples)) {
    assert.deepEqual(Object.keys(metrics).sort(),
      ["arrayBuffers", "external", "heapTotal", "heapUsed", "rss"]);
    assert.ok(Object.values(metrics).every(value => Number.isSafeInteger(value) && value >= 0));
  }
  // The 8 MiB buffer is kept live through sampling. Allow unrelated runtime accounting noise.
  assert.ok(samples.buffer.arrayBuffers - samples["js-records"].arrayBuffers >= 4 * MiB);
  assert.match(output, /arrayBuffers is included in external/);
  assert.match(output, /RSS may not fall/);
  assert.match(output, /Optional: rerun with node --expose-gc/);
});

test("the real --expose-gc invocation adds a collection sample", () => {
  const { samples } = run("--expose-gc");
  assert.deepEqual(Object.keys(samples),
    ["baseline", "js-records", "buffer", "released", "after-requested-gc"]);
});
