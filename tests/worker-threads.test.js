'use strict';
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');
const { runFibonacci } = require('../topics/09-worker-threads');

function runChild(script) {
  const child = spawnSync(process.execPath, ['-e', script], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 6000
  });
  assert.ifError(child.error);
  return child;
}

test('the real worker returns the Fibonacci result on a clean exit', async () => {
  assert.equal(await runFibonacci(0), 0);
  assert.equal(await runFibonacci(12), 144);
});

test('a real worker error rejects and does not leave the demo heartbeat alive', () => {
  const child = runChild([
    'const { runFibonacci } = require("./topics/09-worker-threads");',
    'runFibonacci(-1, () => {}).then(() => { process.exitCode = 2; }).catch(error => {',
    '  console.error(error.message); process.exitCode = 1;',
    '});'
  ].join('\n'));
  assert.equal(child.status, 1);
  assert.match(child.stderr, /integer from 0 to 38/);
});

test('a worker exiting without a result rejects and releases the heartbeat', () => {
  const child = runChild([
    'const { EventEmitter } = require("node:events");',
    'require("node:worker_threads").Worker = class extends EventEmitter {',
    '  constructor() { super(); queueMicrotask(() => this.emit("exit", 0)); }',
    '};',
    'const { runFibonacci } = require("./topics/09-worker-threads");',
    'runFibonacci(0, () => {}).then(() => { process.exitCode = 2; }).catch(error => {',
    '  console.error(error.message); process.exitCode = 1;',
    '});'
  ].join('\n'));
  assert.equal(child.status, 1);
  assert.match(child.stderr, /exited without a Fibonacci result/);
});

test('a synchronous worker constructor failure also rejects without hanging', () => {
  const child = runChild([
    'require("node:worker_threads").Worker = class {',
    '  constructor() { throw new Error("synthetic startup refusal"); }',
    '};',
    'const { runFibonacci } = require("./topics/09-worker-threads");',
    'runFibonacci(0, () => {}).then(() => { process.exitCode = 2; }).catch(error => {',
    '  console.error(error.message); process.exitCode = 1;',
    '});'
  ].join('\n'));
  assert.equal(child.status, 1);
  assert.match(child.stderr, /synthetic startup refusal/);
});
