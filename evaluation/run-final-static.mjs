import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../dist/', import.meta.url);
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', woff2: 'font/woff2' };
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
  const file = new URL('.' + (pathname === '/' ? '/index.html' : pathname), root);
  const type = types[file.pathname.split('.').at(-1)] ?? 'application/octet-stream';
  if (!file.href.startsWith(root.href)) { response.writeHead(404).end(); return; }
  try {
    const content = await readFile(file);
    response.writeHead(200, { 'Content-Type': type });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
process.env.TAZA_URL = 'http://127.0.0.1:' + server.address().port;
const { ws, navigate, english, page, waitFor, bodyHas, click, fill, requests, exceptions, origin } = await import('./browser-cdp.mjs');
try {
  await navigate('scanner');
  await english();
  assert.equal(await page(() => document.querySelector('meta[name="taza-local-adapter"]')?.content ?? null), null);
  await fill('textarea', 'Our study group has a meeting tomorrow in the library.');
  await click('Run Heuristic Audit', 'main');
  await waitFor(bodyHas, 'Insufficient data to assess risk');
  await waitFor(bodyHas, 'Source: heuristics only');
  await click('Chat Screenshot', 'main');
  const fixtures = [
    ['library-en.png', /The library opens tomorrow/i],
    ['library-kz.png', /Кітапхана ертең ашылады/i],
    ['classroom-ru.png', /попросил сооб[щш]ить одноразовый код/i],
  ];
  const recognized = [];
  for (const [name, expected] of fixtures) {
    const data = (await readFile(new URL('../DEMO_ASSETS/' + name, import.meta.url))).toString('base64');
    await page((name, base64) => {
      const bytes = Uint8Array.from(atob(base64), character => character.charCodeAt(0));
      const input = document.querySelector('input[type=file]');
      const payload = new DataTransfer();
      payload.items.add(new File([bytes], name, { type: 'image/png' }));
      input.files = payload.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }, name, data);
    await waitFor(() => document.querySelector('#ocr-text'));
    const text = await page(() => document.querySelector('#ocr-text').value);
    assert.match(text, expected);
    recognized.push({ name, text });
  }
  await fill('#ocr-text', 'A synthetic class reminder for tomorrow.');
  await click('Recognized text · Analyze', 'main');
  await waitFor(bodyHas, 'Source: heuristics only');
  assert.deepEqual(requests.filter(({ url }) => url.startsWith(origin + '/api/')), []);
  assert.deepEqual(requests.filter(({ url }) => !url.startsWith(origin + '/') && !/^(blob|data):/.test(url)), []);
  assert.deepEqual(exceptions, []);
  const evidence = { recognized, mode: 'heuristics only', apiRequests: 0, externalRequests: 0, runtimeErrors: 0 };
  await writeFile(new URL('./static-final-results.json', import.meta.url), JSON.stringify(evidence, null, 2) + '\n');
  console.log(JSON.stringify(evidence));
} finally {
  ws.close();
  server.closeAllConnections();
  server.close();
}
