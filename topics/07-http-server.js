// 07 — HTTP server: core node:http module and manual routing (no framework).
// Run: node topics/07-http-server.js, then visit http://127.0.0.1:4001/health

const http = require("node:http");

const routes = new Map([
  ["GET /health", { ok: true }],
  ["GET /users", [{ id: 1, name: "Aria" }]],
]);

function sendJson(res, status, body) {
  const json = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(json),
  });
  res.end(json);
}

function createExampleServer() {
  return http.createServer((req, res) => {
    let pathname;
    try {
      // Only the path and method drive routing; the Host header isn't needed.
      pathname = new URL(req.url, "http://127.0.0.1").pathname;
    } catch {
      return sendJson(res, 400, { error: "Invalid request URL" });
    }
    const key = `${req.method} ${pathname}`;
    if (routes.has(key)) {
      return sendJson(res, 200, routes.get(key));
    }
    sendJson(res, 404, { error: "Not found" });
  });
}

if (require.main === module) {
  const host = "127.0.0.1";
  const port = 4001;
  createExampleServer().listen(port, host, () => {
    console.log(`Core HTTP server listening on http://${host}:${port}`);
    console.log(`Try: curl http://${host}:${port}/health`);
    console.log("(Ctrl+C to stop. See the expressjs-handson repo for a framework-based version.)");
  });
}

module.exports = { createExampleServer };