// 13 — Logging: one structured JSON record per line.
// Run: node topics/13-logging.js

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };

function projectContext(meta) {
  // Copy only the typed fields this lesson needs, not an entire request or config.
  const context = {};
  if (meta === null || typeof meta !== "object") return context;
  if (Number.isInteger(meta.port) && meta.port > 0 && meta.port <= 65535) {
    context.port = meta.port;
  }
  if (Number.isFinite(meta.rssMB) && meta.rssMB >= 0) {
    context.rssMB = meta.rssMB;
  }
  return context;
}

function createLogger(minLevel = "info", writeLine = console.log) {
  if (!Object.hasOwn(LEVELS, minLevel)) throw new RangeError("Unknown log level");

  return Object.fromEntries(Object.keys(LEVELS).map((level) => [level, (msg, meta = {}) => {
    if (LEVELS[level] < LEVELS[minLevel]) return;
    if (typeof msg !== "string") throw new TypeError("Log message must be a string");
    const entry = { level, msg, time: new Date().toISOString(), context: projectContext(meta) };
    writeLine(JSON.stringify(entry));
  }]));
}

if (require.main === module) {
  const log = createLogger("info");
  log.debug("this is below the configured minimum");
  log.info("server started", { port: 3000 });
  log.warn("high memory usage", { rssMB: 512 });
  // The extra fields are deliberately synthetic and not part of the output schema.
  log.error("db connection failed", { password: "example-only", host: "fixture.internal" });
}

module.exports = { createLogger };
