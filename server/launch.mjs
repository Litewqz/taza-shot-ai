import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const web = 'http://127.0.0.1:4300/';
const ollama = 'http://127.0.0.1:11435/api/tags';
const get = async url => {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(1000) });
    return response.ok ? response : null;
  } catch {
    return null;
  }
};

function launch(program, args, env = process.env) {
  return new Promise(resolveLaunch => {
    const process = spawn(program, args, { env, detached: true, stdio: 'ignore', windowsHide: true });
    process.once('error', () => resolveLaunch(null));
    process.once('spawn', () => {
      process.unref();
      resolveLaunch(process);
    });
  });
}

async function existingApp() {
  const reply = await get(new URL('api/launcher/status', web));
  const status = await reply?.json().catch(() => null);
  return status?.application === 'taza-shot-ai';
}

async function openApp() {
  if (process.env.TAZA_NO_BROWSER !== '1') await launch('cmd.exe', ['/d', '/c', 'start', '', web]);
  console.log('TAZA SHOT AI ' + web);
}

if (await existingApp()) {
  await openApp();
  process.exit(0);
}
if (await get(web)) {
  console.error('Port 4300 is occupied by another application.');
  process.exit(1);
}

let provider = await get(ollama);
if (!provider) {
  const installed = resolve(process.env.LOCALAPPDATA ?? '.', 'Programs/Ollama/ollama.exe');
  const processHandle = await launch(existsSync(installed) ? installed : 'ollama.exe', ['serve'], {
    ...process.env, OLLAMA_HOST: '127.0.0.1:11435', OLLAMA_NO_CLOUD: '1',
    OLLAMA_DEBUG_LOG_REQUESTS: '0', OLLAMA_CONTEXT_LENGTH: '2048',
  });
  if (processHandle) {
    const deadline = Date.now() + 25000;
    while (!provider && processHandle.exitCode === null && Date.now() < deadline) {
      await delay(400);
      provider = await get(ollama);
    }
  }
}

const tags = await provider?.json().catch(() => null);
if (tags?.models?.some(model => model.name === 'qwen3:4b-instruct' && model.size > 0 && !model.remote_model)) {
  console.log('Local model available: qwen3:4b-instruct');
} else {
  console.log('Local model unavailable. OCR and heuristic checks remain available.');
}

process.env.TAZA_PORT = '4300';
try {
  const { server } = await import('./start.ts');
  if (!server.listening) await once(server, 'listening');
  if (!(await existingApp())) throw Error('Local readiness check failed.');
  console.log('Keep this window open. Press Q then Enter to stop TAZA SHOT AI.');
  const keyboard = createInterface({ input: process.stdin, terminal: false });
  const closed = once(server, 'close');
  const stop = () => {
    keyboard.close();
    process.stdin.pause();
    server.close();
    server.closeAllConnections();
  };
  keyboard.on('line', line => { if (line.trim().toLowerCase() === 'q') stop(); });
  process.once('SIGINT', stop);
  await openApp();
  await closed;
  await new Promise(resolveWrite => process.stdout.write('TAZA SHOT AI stopped. Ollama remains available.\n', resolveWrite));
  process.exit(0);
} catch (error) {
  console.error(error?.code === 'EADDRINUSE' ? 'Port 4300 is occupied by another application.' : 'App server did not start.');
  process.exit(1);
}
