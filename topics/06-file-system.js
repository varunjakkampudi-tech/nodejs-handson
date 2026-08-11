// 06 — File System: fs/promises, streaming large files (avoid readFileSync in servers).
// Run: node topics/06-file-system.js

const fs = require("fs/promises");
const path = require("path");
const os = require("os");

(async () => {
  const tmpFile = path.join(os.tmpdir(), "nodejs-handson-demo.txt");

  await fs.writeFile(tmpFile, "line 1\nline 2\nline 3\n");
  console.log("wrote:", tmpFile);

  const content = await fs.readFile(tmpFile, "utf8");
  console.log("read back:", JSON.stringify(content));

  await fs.appendFile(tmpFile, "line 4\n");
  console.log("appended a line");

  const stat = await fs.stat(tmpFile);
  console.log("size:", stat.size, "bytes | isFile:", stat.isFile());

  const dir = os.tmpdir();
  const entries = await fs.readdir(dir);
  console.log(`readdir(${dir}) found`, entries.length, "entries");

  await fs.unlink(tmpFile);
  console.log("cleaned up demo file");

  console.log("Rule: never use readFileSync/writeFileSync in a server request handler — it blocks the whole event loop for every other request.");
})();
