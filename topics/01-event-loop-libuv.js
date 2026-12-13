// Run: node topics/01-event-loop-libuv.js
const { readFile } = require("node:fs");

console.log("sync:start");

setTimeout(() => console.log("top:timeout"), 0);
setImmediate(() => console.log("top:immediate"));

// This file is a CommonJS entry point. These are distinct queues, not
// event-loop phases. The top-level ordering can differ in an ES module.
Promise.resolve().then(() => console.log("top:promise"));
process.nextTick(() => console.log("top:next-tick"));

readFile(__filename, error => {
  if (error) {
    console.error("Could not read the lesson:", error.message);
    process.exitCode = 1;
    return;
  }

  console.log("io:read-complete");
  // Scheduled in the same I/O callback: check runs before this timer.
  setTimeout(() => console.log("io:timeout"), 0);
  setImmediate(() => console.log("io:immediate"));
});

console.log("sync:end");
