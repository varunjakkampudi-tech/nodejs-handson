// 10 — Error handling: handle expected failures locally; observe fatal failures without resuming.
// Run: node topics/10-error-handling.js

const { writeSync } = require("node:fs");

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

function runOperation(shouldFail) {
  if (shouldFail) throw new AppError("Simulated business error", 400);
  return "success";
}

function main(mode) {
  if (mode === "--fatal-throw" || mode === "--fatal-rejection") {
    // This observer leaves Node's default fatal handling intact. Keep it synchronous;
    // an external supervisor, not this process, is responsible for restarting a service.
    process.once("uncaughtExceptionMonitor", (_error, origin) => {
      writeSync(2, `Observed fatal error (${origin})\n`);
    });

    if (mode === "--fatal-throw") throw new Error("Simulated programmer error");
    Promise.reject(new Error("Simulated unhandled rejection"));
    return;
  }

  if (mode !== undefined) {
    console.error("Usage: node topics/10-error-handling.js [--fatal-throw|--fatal-rejection]");
    process.exitCode = 2;
    return;
  }

  try {
    runOperation(true);
  } catch (error) {
    if (!(error instanceof AppError)) throw error;
    console.log(`Handled operational error (${error.statusCode}): ${error.message}`);
  }
  console.log(`Next operation: ${runOperation(false)}`);
}

if (require.main === module) main(process.argv[2]);
