// 05 — Streams & Buffers: process data in chunks, with backpressure.
// Run: node topics/05-streams-buffers.js

const { Readable, Writable, Transform, pipeline } = require("stream");

// A custom Readable that produces numbers 1..5 lazily
const numberSource = new Readable({
  objectMode: true,
  read() {
    this._n = (this._n || 0) + 1;
    if (this._n > 5) return this.push(null); // null = end of stream
    this.push(this._n);
  }
});

// A custom Transform that doubles each number
const doubler = new Transform({
  objectMode: true,
  transform(chunk, enc, cb) { cb(null, chunk * 2); }
});

// A custom Writable that logs what it receives
const logger = new Writable({
  objectMode: true,
  write(chunk, enc, cb) { console.log("received:", chunk); cb(); }
});

pipeline(numberSource, doubler, logger, (err) => {
  if (err) console.error("pipeline failed:", err);
  else console.log("pipeline finished successfully");
});

// Buffers: raw binary data
const buf = Buffer.from("hello", "utf8");
console.log("Buffer bytes:", buf);
console.log("Buffer as string:", buf.toString("utf8"));
console.log("Buffer as hex:", buf.toString("hex"));
