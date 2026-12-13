// 03 — Async Patterns in Node: callbacks, util.promisify, async/await.
// Run: node topics/03-async-patterns.js [path-to-text-file]

const { readFile } = require("node:fs");
const { readFile: readFileNative } = require("node:fs/promises");
const { promisify } = require("node:util");

const readFileAsync = promisify(readFile);

function readFileFromCallback(file) {
  return new Promise((resolve, reject) => {
    readFile(file, "utf8", (error, data) => {
      if (error) reject(error);
      else resolve(data);
    });
  });
}

async function demonstrateAggregateRejection() {
  // Hold a sibling operation until the rejection is observed, without a timer.
  let releaseSibling;
  const siblingGate = new Promise(resolve => { releaseSibling = resolve; });
  const sibling = siblingGate.then(() => {
    console.log("sibling completed after the aggregate rejection");
  });
  const plannedFailure = new Error("simulated task failure");

  try {
    await Promise.all([Promise.reject(plannedFailure), sibling]);
  } catch (error) {
    if (error !== plannedFailure) throw error;
    console.log("Promise.all rejected; sibling still pending");
  } finally {
    releaseSibling();
  }
  await sibling;
}

async function runDemo(file = __filename) {
  // Starting the reads here allows them to overlap; Promise.all joins their results.
  // The destructuring order reflects input order, not completion order.
  const [callback, promisified, native] = await Promise.all([
    readFileFromCallback(file),
    readFileAsync(file, "utf8"),
    readFileNative(file, "utf8"),
  ]);
  console.log("callback style: read", callback.length, "chars");
  console.log("promisified + await: read", promisified.length, "chars");
  console.log("fs/promises native: read", native.length, "chars");

  await demonstrateAggregateRejection();
}

if (require.main === module) {
  runDemo(process.argv[2]).catch(error => {
    console.error("Async lesson failed:", error.code ?? error.message);
    process.exitCode = 1;
  });
}
