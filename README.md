# Node.js Hands-On

Runnable, topic-by-topic companion code for the [Node.js guide](https://varunjakkampudi-tech.github.io/training/nodejs.html) in the [Tech Learning Library](https://github.com/varunjakkampudi-tech/training).

## Quick start

Use a current Node.js LTS release. These examples use Node's built-in modules and require no install step.

```sh
node topics/01-event-loop-libuv.js
```

Start with [the event loop](topics/01-event-loop-libuv.js) to compare synchronous code, microtasks, and callbacks. Do not assume top-level timers and immediates always run in the same order.

The [HTTP example](topics/07-http-server.js) listens only on the loopback address, port 4001. Try `http://127.0.0.1:4001/health`, and stop the process with Ctrl+C when done. Try `curl -I http://127.0.0.1:4001/health` for the GET metadata without a response body. An unknown path returns 404; a known path with a disallowed method returns 405 and advertises `Allow: GET, HEAD` ([HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html#name-405-method-not-allowed)). The [cluster example](topics/08-cluster.js) starts real worker processes on loopback port 4002. Try `curl http://127.0.0.1:4002` to see a worker PID, then Ctrl+C to stop without restarting workers. If the port is busy, the example exits instead of repeatedly forking. The child-process topic also starts real processes.
The [worker-thread lesson](topics/09-worker-threads.js) starts its heartbeat
and real worker when run directly. It waits for the worker to exit before
reporting success and stops the heartbeat if the worker fails. Importing its
helper alone does not run the demo.

The [error-handling lesson](topics/10-error-handling.js) handles an expected
failure and then completes another operation. To contrast this with a fatal
failure, run these commands separately; each is **expected to exit with code 1**:

```sh
node topics/10-error-handling.js --fatal-throw
node --unhandled-rejections=strict topics/10-error-handling.js --fatal-rejection
```

The [fatal-error monitor](https://nodejs.org/api/process.html#event-uncaughtexceptionmonitor)
reports the origin without resuming the process. Let an external supervisor
restart a failed service instead of continuing in potentially inconsistent state.

The [streams lesson](topics/05-streams-buffers.js) runs a pipeline and then
pauses a two-chunk producer explicitly. In the second example, a `false` return from `write()`
means the first chunk was accepted but the configured object threshold was
reached. The producer sends the second chunk only after `drain`; it does not
retry the first chunk. The watermark is a threshold, not a memory limit. See
[Node's writable stream docs](https://nodejs.org/api/stream.html#event-drain).

Run the [logging lesson](topics/13-logging.js) with
`node topics/13-logging.js`. Standard output is newline-delimited JSON, not a
JSON array: every line is one record with a level, message, UTC timestamp and
typed context. The demo drops messages below `info`. For emitted levels, it
rejects non-string messages before serialization and copies only the numeric
`port` and `rssMB` fields into context. Do not pass whole requests, credentials,
or private values as message text. This small allowlist is not a general
redaction tool. Importing the helper does not write to
[standard output](https://nodejs.org/api/process.html#processstdout).

Run the [event loop lesson](topics/01-event-loop-libuv.js) with
`node topics/01-event-loop-libuv.js`. In this CommonJS file, synchronous code
finishes first, followed by the next-tick callback and the promise reaction.
The top-level timeout and immediate have no guaranteed relative order. When
scheduled together inside the file-read callback, the immediate runs first.
Predict those two ordering constraints before running the lesson. Do not carry
the CommonJS top-level next-tick rule over to ES module evaluation. See
[Node’s event loop guide](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick)
and [the queue comparison](https://nodejs.org/api/process.html#when-to-use-queuemicrotask-vs-processnexttick).

Run the [async patterns lesson](topics/03-async-patterns.js) with
`node topics/03-async-patterns.js` (optionally pass a path to a local text
file). It reads the same file using an error-first callback, a promisified
callback and Node's native promise API. The reads start before aggregation.
`Promise.all` preserves input order on success and rejects when an input
rejects; it does not cancel unfinished inputs. Predict the last two output
lines, then run the example: a sibling held behind a manual barrier resumes
after the aggregate has rejected, without relying on elapsed time. For real
cancellation, choose an API that explicitly supports a signal; this example
does not cancel I/O. See [Node's promisify reference](https://nodejs.org/api/util.html#utilpromisifyoriginal)
and the [Promise.all specification](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all).

## Run the checks

```sh
npm test
node topics/06-file-system.js
```

The built-in test runner covers local HTTP routing and JSON responses on a temporary port, TTL expiry, fatal and handled errors in separate Node processes, and the file-system demo's streaming copy, concurrent runs, and cleanup. The file-system example reads a tiny fixture to show the promise API, then uses stream `pipeline()` to illustrate how a large file can be copied without loading it all at once. Each run owns a separate temporary directory. Follow the [file-system flow](docs/file-system-flow.md) to compare eager reads with the streaming copy and see where cleanup runs.

## Topics

| # | File | Topic |
|---|------|-------|
| 01 | `event-loop-libuv.js` | Timers and immediates at top level vs. inside I/O; CommonJS queues |
| 02 | `modules-commonjs.js` + `modules-lib.js` | CommonJS require/module.exports |
| 03 | `async-patterns.js` | Callbacks, promisify, async/await, and aggregate failure vs. cancellation |
| 04 | `event-emitter.js` | Custom EventEmitter, once, error events |
| 05 | `streams-buffers.js` | Readable/Writable/Transform streams, backpressure |
| 06 | `file-system.js` | fs/promises, streaming large files |
| 07 | `http-server.js` | Core `http` module server + routing |
| 08 | `cluster.js` | Multi-core cluster with worker restart |
| 09 | `worker-threads.js` | Offloading CPU-bound work |
| 10 | `error-handling.js` | Operational errors vs fatal errors; non-interfering diagnostics |
| 11 | `child-processes.js` | spawn/exec external commands |
| 12 | `caching.js` | Entry-bounded in-memory TTL cache (reclaim expired entries, then evict the oldest live write) |
| 13 | `logging.js` | Structured JSON logger with levels |
| 14 | `security-basics.js` | Security headers, input sanitization, rate limiting |
| 15 | `node-internals-memory.js` | V8 heap vs Buffer storage and RSS; optional `--expose-gc` comparison |
