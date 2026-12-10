# File-system lab: promise reads and streamed copies

[Run the lab](../README.md#run-the-checks) to follow one invocation of
[`runFileSystemDemo`](../topics/06-file-system.js). It creates new files inside
its own temporary directory; it neither opens an existing user file nor
writes the copy into the repository.

```mermaid
flowchart TD
    Start["CLI starts runFileSystemDemo"] --> Temp["Create a unique temporary directory"]
    Temp --> Prepare["Write and read a tiny source fixture; append line 4"]
    Prepare --> Copy["Stream source.txt through pipeline() to copy.txt"]
    Copy --> Check["Stat the copy and read this tiny fixture back"]
    Prepare -. error .-> Cleanup["finally: remove this invocation's directory"]
    Copy -. error .-> Cleanup
    Check --> Cleanup
    Cleanup --> Outcome["Report completion or set failure exit code"]
```

The flow draws the normal path and representative operation failures. Any
failure in the guarded preparation, copy, or verification path attempts the
same cleanup before propagation. If directory creation itself fails there is
no newly owned directory to clean up. Running concurrently gives each
invocation different paths. The demo uses exclusive creation for both files.

## Verify the lesson

Use Node.js on its own; no dependencies are needed:

```sh
node topics/06-file-system.js
npm test
```

The CLI prints the original three lines, the streamed copy with the appended
fourth line, and a cleanup message. The fixture copy is **28 bytes**. On a
normal run the temp directory is gone before the cleanup message appears.
Importing the module does not run the CLI; use the exported helper when
testing with a controlled temporary root.

## What carries over to large files

The promise-based `readFile()` examples load their entire inputs; they are
only for the tiny fixture and are not the large-file pattern. The middle step
uses readable and writable streams through `pipeline()`. It coordinates
backpressure and rejects if a stream fails. For larger files, avoid the eager
reads around the copy and verify with a size check or a streaming checksum.
This example is not a replacement for a resumable or atomic copy workflow.
