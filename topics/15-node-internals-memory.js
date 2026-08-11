// 15 — Node.js Internals: process.memoryUsage(), heap vs RSS, forcing GC pressure.
// Run: node topics/15-node-internals-memory.js

function printMemory(label) {
  const mem = process.memoryUsage();
  console.log(`${label}: rss=${(mem.rss / 1024 / 1024).toFixed(1)}MB heapUsed=${(mem.heapUsed / 1024 / 1024).toFixed(1)}MB heapTotal=${(mem.heapTotal / 1024 / 1024).toFixed(1)}MB`);
}

printMemory("Before allocating");

// Allocate a large array to visibly grow heapUsed
let bigArray = new Array(1_000_000).fill("x".repeat(50));
printMemory("After allocating ~50MB of strings");

// Release the reference — eligible for garbage collection (not necessarily immediate)
bigArray = null;
printMemory("After releasing the reference (GC may not have run yet)");

console.log(`
Field meanings:
  rss        -> total memory the process occupies in RAM (code + stack + heap)
  heapTotal  -> memory V8 has allocated for the JS heap
  heapUsed   -> memory actually in use for JS objects right now
  external   -> memory used by C++ objects bound to JS (e.g. Buffers)

Run with --expose-gc and call global.gc() to force a collection and watch heapUsed drop.
`);
