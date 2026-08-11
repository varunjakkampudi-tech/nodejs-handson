// 01 — Event Loop & libuv Phases: ordering of nextTick, microtasks, timers, immediates.
// Run: node topics/01-event-loop-libuv.js

console.log("1: sync code runs first");

setTimeout(() => console.log("5: setTimeout (timers phase)"), 0);
setImmediate(() => console.log("6: setImmediate (check phase, after poll)"));

Promise.resolve().then(() => console.log("3: Promise.then (microtask)"));
process.nextTick(() => console.log("2: process.nextTick (highest priority microtask)"));

console.log("1b: more sync code");

// Order will be: sync code -> nextTick -> promises -> timers/immediates
// (setTimeout vs setImmediate order is non-deterministic at the top level,
//  but INSIDE an I/O callback, setImmediate always wins — see below.)

const fs = require("fs");
fs.readFile(__filename, () => {
  // Inside an I/O callback, we're in the "poll" phase — setImmediate (check
  // phase, next) reliably runs before setTimeout(0) here.
  setTimeout(() => console.log("  inside I/O: setTimeout"), 0);
  setImmediate(() => console.log("  inside I/O: setImmediate (always first here)"));
});
