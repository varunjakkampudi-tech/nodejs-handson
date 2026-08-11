// 03 — Async Patterns in Node: callbacks, util.promisify, async/await.
// Run: node topics/03-async-patterns.js

const fs = require("fs");
const util = require("util");

// Classic Node callback style: (err, result) => {}
fs.readFile(__filename, "utf8", (err, data) => {
  if (err) return console.error(err);
  console.log("callback style: read", data.length, "chars");
});

// promisify turns a callback-style function into a Promise-returning one
const readFileAsync = util.promisify(fs.readFile);
(async () => {
  const data = await readFileAsync(__filename, "utf8");
  console.log("promisified + await: read", data.length, "chars");
})();

// fs/promises already ships promise-based versions — prefer this in new code
const fsp = require("fs/promises");
(async () => {
  const data = await fsp.readFile(__filename, "utf8");
  console.log("fs/promises native: read", data.length, "chars");
})();

// Running several async file reads in PARALLEL instead of sequentially
(async () => {
  const t0 = Date.now();
  const [a, b] = await Promise.all([
    fsp.readFile(__filename, "utf8"),
    fsp.readFile(__filename, "utf8"),
  ]);
  console.log(`parallel reads done in ~${Date.now() - t0}ms, both ${a.length === b.length ? "equal length" : "differ"}`);
})();
