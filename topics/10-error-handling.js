// 10 — Error Handling: domain-level error boundaries for a Node process.
// Run: node topics/10-error-handling.js

class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.isOperational = true; // "expected" errors vs programmer bugs
  }
}

function riskyOperation(shouldFail) {
  if (shouldFail) throw new AppError("Simulated business error", 400);
  return "success";
}

try {
  riskyOperation(true);
} catch (e) {
  if (e.isOperational) console.log(`Handled operational error (${e.statusCode}):`, e.message);
  else throw e; // programmer errors should crash loudly in dev, be logged+alerted in prod
}

// Global safety nets — last line of defense, should still trigger monitoring/restart
process.on("unhandledRejection", (reason) => {
  console.log("Caught an unhandled promise rejection:", reason.message || reason);
});
process.on("uncaughtException", (err) => {
  console.log("Caught an uncaught exception (log it, then exit gracefully):", err.message);
  // In real apps: log to monitoring, then process.exit(1) — never keep running after this.
});

Promise.reject(new Error("forgotten .catch()")); // demonstrates the unhandledRejection handler above

setTimeout(() => {
  console.log("Process kept running because the safety nets caught both errors above.");
}, 50);
