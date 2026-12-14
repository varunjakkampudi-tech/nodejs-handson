const assert = require("node:assert/strict");
const { fork } = require("node:child_process");
const { once } = require("node:events");
const { join } = require("node:path");
const { test } = require("node:test");

test("cluster CLI serves on a loopback socket and drains on parent disconnect", { timeout: 10000 }, async (t) => {
  const child = fork(join(__dirname, "../topics/08-cluster.js"), [], {
    env: { ...process.env, NODE_HANDSON_CLUSTER_PORT: "0" },
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  const exited = once(child, "exit");
  t.after(async () => {
    if (child.connected) child.disconnect();
    if (child.exitCode === null && child.signalCode === null) {
      const kill = setTimeout(() => child.kill("SIGKILL"), 1500);
      try { await exited; } finally { clearTimeout(kill); }
    }
  });

  let output = "";
  const address = await new Promise((resolve, reject) => {
    child.on("error", reject);
    child.once("exit", (code) => reject(new Error(`Cluster exited before listening (${code}): ${output}`)));
    child.stdout.on("data", (chunk) => {
      output += chunk;
      const match = output.match(/Worker (\d+) listening on http:\/\/127\.0\.0\.1:(\d+)/);
      if (match) resolve({ pid: Number(match[1]), port: Number(match[2]) });
    });
    child.stderr.on("data", (chunk) => { output += chunk; });
    const deadline = setTimeout(() => reject(new Error(`No loopback listener announced: ${output}`)), 4000);
    deadline.unref();
    child.stdout.once("end", () => clearTimeout(deadline));
  });

  const response = await fetch(`http://127.0.0.1:${address.port}/`, { signal: AbortSignal.timeout(2500) });
  assert.equal(response.status, 200);
  const { handledBy } = await response.json();
  assert.ok(Number.isInteger(handledBy));
  assert.notEqual(handledBy, child.pid);

  child.disconnect();
  assert.deepEqual(await exited, [0, null]);
  assert.doesNotMatch(output, /restarting/);
});

test("cluster CLI exits instead of reforking when its port is already in use", { timeout: 10000 }, async (t) => {
  const blocker = require("node:net").createServer();
  const listening = once(blocker, "listening");
  blocker.listen(0, "127.0.0.1");
  await listening;
  t.after(() => new Promise((resolve) => blocker.close(resolve)));

  const child = fork(join(__dirname, "../topics/08-cluster.js"), [], {
    env: { ...process.env, NODE_HANDSON_CLUSTER_PORT: String(blocker.address().port) },
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  const closed = once(child, "close");
  const deadline = setTimeout(() => child.kill("SIGKILL"), 6500);
  let output = "";
  child.stdout.on("data", (chunk) => { output += chunk; });
  child.stderr.on("data", (chunk) => { output += chunk; });
  try {
    assert.deepEqual(await closed, [1, null], output);
    assert.match(output, /Cluster worker could not listen: EADDRINUSE/);
    assert.doesNotMatch(output, /restarting/);
  } finally {
    clearTimeout(deadline);
  }
});
