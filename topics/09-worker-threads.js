// 09 — Worker Threads: offload CPU-bound work off the main event loop.
// Run: node topics/09-worker-threads.js

const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");

function fib(n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }

if (isMainThread) {
  console.log("Main thread: staying responsive while a worker computes fib(38)...");
  let ticks = 0;
  const heartbeat = setInterval(() => console.log(`  main thread heartbeat #${++ticks} (never blocked)`), 100);

  const worker = new Worker(__filename, { workerData: { n: 38 } });
  worker.on("message", (result) => {
    console.log("Worker finished. fib(38) =", result);
    clearInterval(heartbeat);
  });
  worker.on("error", (err) => console.error("Worker error:", err));
} else {
  // This branch runs INSIDE the worker thread
  const result = fib(workerData.n); // blocking work, but NOT on the main thread
  parentPort.postMessage(result);
}
