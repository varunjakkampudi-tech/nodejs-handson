// 08 — Cluster: share one loopback HTTP listener across worker processes.
// Run: node topics/08-cluster.js, then curl http://127.0.0.1:4002.
// The response names the worker that handled the request.

const cluster = require("node:cluster");
const { availableParallelism } = require("node:os");
const http = require("node:http");

const host = "127.0.0.1";
const port = Number(process.env.NODE_HANDSON_CLUSTER_PORT ?? "4002");

if (cluster.isPrimary) {
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error("Cluster port must be an integer from 0 to 65535.");
    process.exitCode = 1;
  } else {
    const workerCount = Math.min(availableParallelism(), 4);
    let stopping = false;
    const readyWorkers = new Set();

    function shutdown() {
      if (stopping) return;
      stopping = true;
      const deadline = setTimeout(() => {
        for (const worker of Object.values(cluster.workers)) worker.kill();
      }, 2000);
      cluster.disconnect(() => {
        clearTimeout(deadline);
        if (process.connected) process.disconnect();
      });
    }

    cluster.on("listening", (worker) => readyWorkers.add(worker.id));
    cluster.on("exit", (worker, code) => {
      const wasReady = readyWorkers.delete(worker.id);
      if (stopping) return;
      if (!wasReady) {
        // A bad bind (including EADDRINUSE) must not cause an endless fork loop.
        process.exitCode = 1;
        shutdown();
        return;
      }
      console.log(`Worker ${worker.process.pid} exited (code ${code}); restarting.`);
      cluster.fork();
    });
    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
    process.once("disconnect", shutdown); // Parented harnesses can stop through IPC on any OS.

    console.log(`Primary ${process.pid} forking ${workerCount} workers...`);
    for (let i = 0; i < workerCount; i++) cluster.fork();
  }
} else {
  const server = http.createServer((_req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ handledBy: process.pid }));
  });
  server.once("error", (error) => {
    console.error(`Cluster worker could not listen: ${error.code ?? error.message}`);
    process.exitCode = 1;
    process.disconnect();
  });
  server.listen(port, host, () => {
    const address = server.address();
    console.log(`Worker ${process.pid} listening on http://${address.address}:${address.port}`);
  });
}
