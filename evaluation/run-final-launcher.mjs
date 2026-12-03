import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

const base = 'http://127.0.0.1:4300';
const statusUrl = base + '/api/launcher/status';
const provider = 'http://127.0.0.1:11435/api/tags';
const get = async url => fetch(url, { signal: AbortSignal.timeout(1200) }).catch(() => null);
assert.equal(await get(base), null, 'The app must be stopped before this check');
assert.equal(await get(provider), null, 'The test needs a free Ollama port to verify auto-start');

const env = {
  ...process.env, NODE_USE_ENV_PROXY: '1', npm_config_offline: 'true',
  HTTP_PROXY: 'http://127.0.0.1:9', HTTPS_PROXY: 'http://127.0.0.1:9',
  NO_PROXY: '127.0.0.1,localhost',
};
function batch(openBrowser = false) {
  const start = performance.now();
  const child = spawn('cmd.exe', ['/d', '/c', 'START_TAZA_SHOT.bat'], {
    env: { ...env, TAZA_NO_BROWSER: openBrowser ? '0' : '1' },
    windowsHide: true,
  });
  let output = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', data => { output += data; });
  child.stdin.on('error', () => {});
  const done = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', code => resolve({ code, output: output.trim(), elapsedMs: Math.round(performance.now() - start) }));
  });
  return { child, done, output: () => output, elapsed: () => Math.round(performance.now() - start) };
}
async function waitFor(check, timeout = 30000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if (await check()) return;
    await delay(200);
  }
  throw Error('Readiness timeout');
}
async function modelCall() {
  const start = performance.now();
  const response = await fetch(base + '/api/llm/analyze', {
    method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: 'en', tokens: ['example', 'asked', 'transfer', 'money'] }),
    signal: AbortSignal.timeout(42000),
  });
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.ok(result.finding, JSON.stringify(result));
  return { elapsedMs: Math.round(performance.now() - start), finding: result.finding };
}
const unrelated = createServer((_req, res) => res.end('fixture'));
await new Promise(resolve => unrelated.listen(4300, '127.0.0.1', resolve));
let occupied;
try {
  occupied = await batch().done;
  console.log('Occupied-port check complete');
  assert.notEqual(occupied.code, 0);
  assert.match(occupied.output, /occupied by another application/);
} finally {
  await new Promise(resolve => unrelated.close(resolve));
}
await new Promise(resolve => unrelated.listen(0, '127.0.0.1', resolve));
const unrelatedUrl = 'http://127.0.0.1:' + unrelated.address().port;
const cold = batch(process.env.TAZA_FINAL_OPEN_BROWSER === '1');
try {
  await waitFor(async () => cold.output().includes('TAZA SHOT AI http') && (await get(statusUrl))?.ok);
  const readyMs = cold.elapsed();
  console.log('Cold launch ready in ' + readyMs + ' ms');
  assert.match(cold.output(), /Local model available: qwen3:4b-instruct/);
  const status = await (await get(base + '/api/llm/status')).json();
  assert.equal(status.modelAvailable, true);
  const repeated = await batch().done;
  console.log('Repeat launch complete');
  assert.equal(repeated.code, 0);
  assert.match(repeated.output, /http:\/\/127\.0\.0\.1:4300/);
  const firstModel = await modelCall();
  const secondModel = await modelCall();
  console.log('Ollama responded twice');
  cold.child.stdin.end('q\r\n');
  const stopped = await cold.done;
  assert.equal(stopped.code, 0);
  assert.match(stopped.output, /TAZA SHOT AI stopped/);
  assert.equal(await get(base), null);
  assert.ok((await get(provider))?.ok);
  assert.equal(await (await get(unrelatedUrl))?.text(), 'fixture');
  const evidence = {
    occupied, readyMs, status, repeated, firstModel, secondModel, stopped,
    offlineProxy: true, browserDispatchRequested: process.env.TAZA_FINAL_OPEN_BROWSER === '1',
    appStopped: true, ollamaStillAvailable: true, unrelatedServerAlive: true,
  };
  await writeFile(new URL('./launcher-final-results.json', import.meta.url), JSON.stringify(evidence, null, 2) + '\n');
  console.log(JSON.stringify(evidence));
} finally {
  if (cold.child.exitCode === null && !cold.child.stdin.writableEnded) cold.child.stdin.end('q\r\n');
  unrelated.close();
}
