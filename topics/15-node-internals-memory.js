// 15 — Node.js Internals: JS heap, Buffer backing storage and resident memory.
// Run: node topics/15-node-internals-memory.js
// Optional demonstration: node --expose-gc topics/15-node-internals-memory.js

const { memoryUsage } = require("node:process");
const { Buffer } = require("node:buffer");

const MiB = 1024 ** 2;

function printMemory(phase) {
  console.log(JSON.stringify({ phase, ...memoryUsage() }));
}

printMemory("baseline");

// Allocate separate JS records, not an array filled with one shared string.
let records = Array.from({ length: 100_000 }, (_, index) => ({ index }));
printMemory("js-records");

// Keep the buffer and records live until after this sample. The fill writes
// throughout the backing storage rather than merely reserving an address range.
let bytes = Buffer.alloc(8 * MiB, 0x61);
printMemory("buffer");
console.log(`Held ${records.length} records and an ${bytes.length / MiB} MiB Buffer.`);

records = null;
bytes = null;
printMemory("released");

if (typeof global.gc === "function") {
  global.gc();
  printMemory("after-requested-gc");
} else {
  console.log("Optional: rerun with node --expose-gc topics/15-node-internals-memory.js");
}

console.log(`
All metrics are bytes:
  heapUsed / heapTotal: V8 heap used / allocated for JavaScript.
  external: native memory attached to objects managed by V8.
  arrayBuffers: backing storage for ArrayBuffer, SharedArrayBuffer and Buffer.
  rss: resident memory across the process, not a sum of the other metrics.

arrayBuffers is included in external. Compare phases, not absolute thresholds:
dropping references makes objects eligible for collection, and RSS may not fall
immediately even after a collection request.

Node.js process.memoryUsage(): https://nodejs.org/docs/latest-v22.x/api/process.html#processmemoryusage
`);
