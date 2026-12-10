// 11 — Child Processes: spawn/exec external commands from Node.
// Run: node topics/11-child-processes.js

const { spawn, exec } = require("node:child_process");
const { createInterface } = require("node:readline");

// exec: buffers all output, good for short commands with small output
exec(process.platform === "win32" ? "echo Hello from exec" : "echo 'Hello from exec'", (err, stdout) => {
  if (err) return console.error(err);
  console.log("exec output:", stdout.trim());
});

// spawn: streams output chunk by chunk, better for long-running or large-output commands
const isWin = process.platform === "win32";
const child = spawn(isWin ? "cmd" : "ls", isWin ? ["/c", "dir"] : ["-la"]);

// A stdout chunk can split a line or contain several lines. Count complete
// lines, not chunks or split parts; readline also treats CRLF as one break.
const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
let lineCount = 0;
lines.on("line", () => { lineCount++; });
child.on("close", (code) => console.log(`spawn finished with code ${code}, ${lineCount} lines of output`));
child.on("error", (err) => console.log("spawn error (command may not exist here):", err.message));

console.log("Rule of thumb: exec() for short commands, spawn() for streaming/long-running ones.");
