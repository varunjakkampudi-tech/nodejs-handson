// 11 — Child Processes: spawn/exec external commands from Node.
// Run: node topics/11-child-processes.js

const { spawn, exec } = require("child_process");

// exec: buffers all output, good for short commands with small output
exec(process.platform === "win32" ? "echo Hello from exec" : "echo 'Hello from exec'", (err, stdout) => {
  if (err) return console.error(err);
  console.log("exec output:", stdout.trim());
});

// spawn: streams output chunk by chunk, better for long-running or large-output commands
const isWin = process.platform === "win32";
const child = spawn(isWin ? "cmd" : "ls", isWin ? ["/c", "dir"] : ["-la"]);

let lineCount = 0;
child.stdout.on("data", (data) => { lineCount += data.toString().split("\n").length; });
child.on("close", (code) => console.log(`spawn finished with code ${code}, ~${lineCount} lines of output`));
child.on("error", (err) => console.log("spawn error (command may not exist here):", err.message));

console.log("Rule of thumb: exec() for short commands, spawn() for streaming/long-running ones.");
