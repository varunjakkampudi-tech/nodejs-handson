# Node.js Hands-On

Runnable, topic-by-topic companion code for the [Node.js guide](https://varunjakkampudi-tech.github.io/training/nodejs.html) in the [Tech Learning Library](https://github.com/varunjakkampudi-tech/training).

## Running

```bash
node topics/01-event-loop-libuv.js
```

Cluster/worker-thread/child-process examples spawn real processes/threads — run them directly, don't import them.

## Topics

| # | File | Topic |
|---|------|-------|
| 01 | `event-loop-libuv.js` | libuv phases: timers, poll, check, nextTick priority |
| 02 | `modules-commonjs.js` + `modules-lib.js` | CommonJS require/module.exports |
| 03 | `async-patterns.js` | Callbacks, promisify, async/await in Node |
| 04 | `event-emitter.js` | Custom EventEmitter, once, error events |
| 05 | `streams-buffers.js` | Readable/Writable/Transform streams, backpressure |
| 06 | `file-system.js` | fs/promises, streaming large files |
| 07 | `http-server.js` | Core `http` module server + routing |
| 08 | `cluster.js` | Multi-core cluster with worker restart |
| 09 | `worker-threads.js` | Offloading CPU-bound work |
| 10 | `error-handling.js` | Central error handling, uncaughtException safety net |
| 11 | `child-processes.js` | spawn/exec external commands |
| 12 | `caching.js` | In-memory TTL cache (Redis-style API) |
| 13 | `logging.js` | Structured JSON logger with levels |
| 14 | `security-basics.js` | Security headers, input sanitization, rate limiting |
| 15 | `node-internals-memory.js` | process.memoryUsage(), heap vs RSS |
