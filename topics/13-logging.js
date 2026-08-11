// 13 — Logging: structured JSON logs with levels (the shape real log pipelines expect).
// Run: node topics/13-logging.js

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };

function createLogger(minLevel = "info") {
  return Object.fromEntries(Object.keys(LEVELS).map((level) => [level, (msg, meta = {}) => {
    if (LEVELS[level] < LEVELS[minLevel]) return; // skip quieter levels
    const entry = { level, msg, time: new Date().toISOString(), ...redact(meta) };
    console.log(JSON.stringify(entry));
  }]));
}

// Never log secrets — redact known-sensitive keys before writing.
function redact(meta) {
  const clone = { ...meta };
  for (const key of Object.keys(clone)) {
    if (/password|token|secret|authorization/i.test(key)) clone[key] = "[REDACTED]";
  }
  return clone;
}

const log = createLogger("info");
log.debug("this won't print — below minLevel");
log.info("server started", { port: 3000 });
log.warn("high memory usage", { rssMB: 512 });
log.error("db connection failed", { password: "hunter2", host: "db.internal" });

console.log("\nNotice: the password above was redacted before logging — never log secrets in plaintext.");
