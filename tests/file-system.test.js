const assert = require("node:assert/strict");
const { mkdtemp, readdir, readFile, rm, writeFile } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { test } = require("node:test");
const { runFileSystemDemo } = require("../topics/06-file-system");

async function makeTempRoot(t) {
  const root = await mkdtemp(join(tmpdir(), "nodejs-handson-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

test("streams the appended data to a copy and cleans up its sandbox", async (t) => {
  const tempRoot = await makeTempRoot(t);
  const result = await runFileSystemDemo({ tempRoot, log() {} });
  assert.deepEqual(result, {
    original: "line 1\nline 2\nline 3\n",
    copied: "line 1\nline 2\nline 3\nline 4\n",
    size: 28,
  });
  assert.deepEqual(await readdir(tempRoot), []);
});

test("concurrent invocations do not overwrite or remove a nearby file", async (t) => {
  const tempRoot = await makeTempRoot(t);
  const marker = join(tempRoot, "nodejs-handson-demo.txt");
  await writeFile(marker, "preserve");

  const results = await Promise.all(
    Array.from({ length: 6 }, () => runFileSystemDemo({ tempRoot, log() {} })),
  );
  for (const result of results) assert.equal(result.copied.split("\n").at(-2), "line 4");
  assert.deepEqual(await readdir(tempRoot), ["nodejs-handson-demo.txt"]);
  assert.equal(await readFile(marker, "utf8"), "preserve");
});

test("cleans up the workspace when the demo fails before the copy", async (t) => {
  const tempRoot = await makeTempRoot(t);
  const failure = new Error("example logger failure");
  await assert.rejects(
    runFileSystemDemo({ tempRoot, log() { throw failure; } }),
    (error) => error === failure,
  );
  assert.deepEqual(await readdir(tempRoot), []);
});
