const assert = require("node:assert/strict");
const { once } = require("node:events");
const { test } = require("node:test");
const { createExampleServer } = require("../topics/07-http-server.js");

test("core HTTP demo routes requests over a real loopback socket", { timeout: 10000 }, async (t) => {
  const server = createExampleServer();
  assert.equal(server.listening, false);
  t.after(() => new Promise((resolve, reject) => {
    if (!server.listening) return resolve();
    server.close((error) => error ? reject(error) : resolve());
  }));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;

  for (const [name, path, method, status, body, allow = null] of [
    ["health ignores the query string", "/health?probe=1", "GET", 200, { ok: true }],
    ["users returns a JSON list", "/users", "GET", 200, [{ id: 1, name: "Aria" }]],
    ["unknown path returns 404", "/missing", "GET", 404, { error: "Not found" }, null],
    ["unknown path with an unsupported method stays 404", "/missing", "POST", 404, { error: "Not found" }, null],
    ["known resource with an unsupported method returns 405", "/users", "POST", 405, { error: "Method not allowed" }, "GET, HEAD"],
  ]) {
    await t.test(name, async () => {
      const response = await fetch(base + path, { method });
      const content = await response.text();
      assert.equal(response.status, status);
      assert.equal(response.headers.get("content-type"), "application/json");
      assert.equal(response.headers.get("content-length"), String(Buffer.byteLength(content)));
      assert.deepEqual(JSON.parse(content), body);
      assert.equal(response.headers.get("allow"), allow);
    });
  }

  for (const path of ["/health?probe=1", "/missing"]) {
    await t.test(`HEAD preserves GET status and metadata without a body: ${path}`, async () => {
      const get = await fetch(base + path);
      const getText = await get.text();
      const head = await fetch(base + path, { method: "HEAD" });
      assert.equal(head.status, get.status);
      assert.equal(head.headers.get("content-type"), get.headers.get("content-type"));
      assert.equal(head.headers.get("content-length"), String(Buffer.byteLength(getText)));
      assert.equal(await head.text(), "");
    });
  }
});
