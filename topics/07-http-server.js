// 07 — HTTP server: core node:http module and manual routing (no framework).
// Run: node topics/07-http-server.js, then visit http://127.0.0.1:4001/health

const http = require("node:http");

const routes = new Map([
  ["/health", { ok: true }],
  ["/users", [{ id: 1, name: "Aria" }]],
]);

function sendJson(req, res, status, body, headers = {}) {
  const json = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(json),
    ...headers,
  });
  // HEAD sends the metadata for the same representation, without its body.
  res.end(req.method === "HEAD" ? undefined : json);
}

function createExampleServer() {
  return http.createServer((req, res) => {
    let pathname;
    try {
      // The requested path identifies the resource; the Host header is not needed.
      pathname = new URL(req.url, "http://127.0.0.1").pathname;
    } catch {
      return sendJson(req, res, 400, { error: "Invalid request URL" });
    }
    if (!routes.has(pathname)) {
      return sendJson(req, res, 404, { error: "Not found" });
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      return sendJson(req, res, 405, { error: "Method not allowed" }, { Allow: "GET, HEAD" });
    }
    sendJson(req, res, 200, routes.get(pathname));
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
