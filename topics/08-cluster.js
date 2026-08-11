// 08 — Cluster: fork one worker per CPU core, all sharing the same port.
// Run: node topics/08-cluster.js, then curl http://localhost:4002 a few times
// and notice the `pid` field changes as the OS load-balances across workers.

const cluster = require("cluster");
const os = require("os");
const http = require("http");

if (cluster.isPrimary) {
  const cpuCount = Math.min(os.cpus().length, 4); // cap for the demo
  console.log(`Primary ${process.pid} forking ${cpuCount} workers...`);
  for (let i = 0; i < cpuCount; i++) cluster.fork();

  cluster.on("exit", (worker, code) => {
    console.log(`Worker ${worker.process.pid} died (code ${code}) — restarting...`);
    cluster.fork(); // resilience: always replace a dead worker
  });
} else {
  http.createServer((req, res) => {
    res.end(JSON.stringify({ handledBy: process.pid }));
  }).listen(4002, () => console.log(`Worker ${process.pid} listening on 4002`));
}
