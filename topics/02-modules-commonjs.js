// 02 — Modules & NPM: CommonJS require/module.exports, caching, package.json basics.
// Run: node topics/02-modules-commonjs.js

const { PI, circleArea } = require("./02-modules-lib");
console.log("PI:", PI, "| circleArea(3):", circleArea(3).toFixed(2));

// require() caches modules — the SAME instance is returned every time.
const libAgain = require("./02-modules-lib");
console.log("same module instance (cached)?", require("./02-modules-lib") === libAgain);

// Built-in modules need no path resolution
const os = require("os");
console.log("platform:", os.platform(), "| cpus:", os.cpus().length);

// __dirname / __filename are CommonJS-only globals (not available in ESM without import.meta)
console.log("this file:", __filename);

// package.json fields that matter most:
console.log(`
Key package.json fields:
  "main"    -> entry point for require("your-package")
  "type"    -> "commonjs" (default) or "module" (enables ESM by default)
  "exports" -> modern, explicit map of what's importable
  "engines" -> declares required Node version
`);
