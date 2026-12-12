// 05 — Streams & Buffers: process data in chunks, with backpressure.
// Run: node topics/05-streams-buffers.js

const { once } = require("node:events");
const { Readable, Writable, Transform } = require("node:stream");
const { finished, pipeline } = require("node:stream/promises");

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

async function demonstrateBackpressure() {
  let acknowledgeFirst;
  const writer = new Writable({
    objectMode: true,
    highWaterMark: 1, // one object is enough to cross the threshold
    write(chunk, _encoding, done) {
      console.log("sink received:", chunk);
      if (chunk === "first") acknowledgeFirst = done;
      else done();
    },
  });
  writer.once("drain", () => console.log("sink drained"));
  const completion = finished(writer);
  // Wire the waits together so an error cannot leave a rejected promise unhandled.
  const produce = async () => {
    const canContinue = writer.write("first");
    console.log("first write can continue:", canContinue);
    if (!canContinue) {
      const drained = once(writer, "drain");
      setImmediate(acknowledgeFirst); // Release on the next check phase.
      await drained;
      console.log("producer resuming");
    } else {
      acknowledgeFirst();
    }
    writer.end("second");
  };
  await Promise.all([completion, produce()]);
}

async function main() {
  await pipeline(numberSource, doubler, logger);
  console.log("pipeline finished successfully");
  await demonstrateBackpressure();

  // Buffers: raw binary data
  const buf = Buffer.from("hello", "utf8");
  console.log("Buffer bytes:", buf);
  console.log("Buffer as string:", buf.toString("utf8"));
  console.log("Buffer as hex:", buf.toString("hex"));
}

main().catch((error) => {
  console.error("stream example failed:", error);
  process.exitCode = 1;
});
