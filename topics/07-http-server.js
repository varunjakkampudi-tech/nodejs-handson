// 07 — HTTP Server: core `http` module, manual routing (no framework).
// Run: node topics/07-http-server.js, then visit http://localhost:4001/health

const http = require("http");
const { URL } = require("url");

const routes = {
  "GET /health": (req, res) => sendJson(res, 200, { ok: true }),
  "GET /users": (req, res) => sendJson(res, 200, [{ id: 1, name: "Aria" }]),
};

function sendJson(res, status, body) {
  const json = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(json) });
  res.end(json);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const key = `${req.method} ${url.pathname}`;
  const handler = routes[key];
  if (handler) return handler(req, res);
  sendJson(res, 404, { error: "Not found" });
});

const PORT = 4001;
server.listen(PORT, () => {
  console.log(`Core http server listening on http://localhost:${PORT}`);
  console.log("Try: curl http://localhost:4001/health");
  console.log("(Ctrl+C to stop. See the expressjs-handson repo for a framework-based version.)");
});
