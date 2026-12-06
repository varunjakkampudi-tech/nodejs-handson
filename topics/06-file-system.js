// 06 — File System: fs/promises plus a streaming copy via pipeline.
// Run: node topics/06-file-system.js

const { createReadStream, createWriteStream } = require("node:fs");
const fs = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { pipeline } = require("node:stream/promises");

async function runFileSystemDemo({ tempRoot = tmpdir(), log = console.log } = {}) {
  const directory = await fs.mkdtemp(join(tempRoot, "nodejs-handson-"));
  const source = join(directory, "source.txt");
  const copy = join(directory, "copy.txt");

  try {
    await fs.writeFile(source, "line 1\nline 2\nline 3\n", { flag: "wx" });

    // The sample is tiny. For a large input, skip the eager read and use a stream.
    const original = await fs.readFile(source, "utf8");
    log("read small file:", JSON.stringify(original));
    await fs.appendFile(source, "line 4\n");

    // pipeline honors backpressure and rejects if either stream fails.
    await pipeline(createReadStream(source), createWriteStream(copy, { flags: "wx" }));
    const { size } = await fs.stat(copy);
    const copied = await fs.readFile(copy, "utf8"); // verify this tiny teaching fixture
    log("streamed copy:", JSON.stringify(copied), `(${size} bytes)`);
    return { original, copied, size };
  } finally {
    // Only remove the directory made by this invocation, even on failure.
    await fs.rm(directory, { recursive: true, force: true });
  }
}

if (require.main === module) {
  runFileSystemDemo()
    .then(() => console.log("cleaned up temporary directory"))
    .catch((error) => {
      console.error("File-system demo failed:", error.message);
      process.exitCode = 1;
    });
}

module.exports = { runFileSystemDemo };
