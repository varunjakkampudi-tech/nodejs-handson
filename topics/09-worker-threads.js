// 09 — Worker Threads: offload CPU-bound work off the main event loop.
// Run: node topics/09-worker-threads.js

const { Worker, isMainThread, parentPort, workerData } = require("node:worker_threads");

function fib(n) {
  return n < 2 ? n : fib(n - 1) + fib(n - 2);
}

function runFibonacci(n, onHeartbeat) {
  let heartbeat;

  return new Promise((resolve, reject) => {
    if (onHeartbeat) heartbeat = setInterval(onHeartbeat, 100);
    const worker = new Worker(__filename, { workerData: { n } });
    let result;

    worker.once("message", (value) => { result = value; });
    worker.once("error", reject);
    worker.once("exit", (code) => {
      if (code !== 0) {
        reject(new Error("Worker exited with code " + code));
      } else if (!Number.isInteger(result)) {
        reject(new Error("Worker exited without a Fibonacci result"));
      } else {
        resolve(result);
      }
    });
  }).finally(() => clearInterval(heartbeat));
}

if (!isMainThread) {
  const { n } = workerData;
  if (!Number.isInteger(n) || n < 0 || n > 38) {
    throw new RangeError("The demo accepts an integer from 0 to 38");
  }
  parentPort.postMessage(fib(n));
} else if (require.main === module) {
  console.log("Main thread: staying responsive while a worker computes fib(38)...");
  let ticks = 0;
  runFibonacci(38, () => console.log(`  main thread heartbeat #${++ticks}`)).then((result) => {
    console.log("Worker finished. fib(38) =", result);
  }).catch((error) => {
    console.error("Worker demo failed:", error.message);
    process.exitCode = 1;
  });
}

module.exports = { runFibonacci };
