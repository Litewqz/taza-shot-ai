import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { ws, requests, exceptions, origin, bodyHas, click, fill, navigate, english, page, waitFor } from './browser-cdp.mjs';

const fixtures = JSON.parse(await readFile(new URL('./ocr-fixtures.json', import.meta.url), 'utf8'));
function normalize(text) {
  return text.normalize('NFC').replace(/\s+/gu, ' ').trim();
}
function distance(expected, actual) {
  const a = [...expected];
  const b = [...actual];
  let previous = a.map((_, index) => index + 1);
  previous.unshift(0);
  for (let row = 0; row < b.length; row++) {
    const next = [row + 1];
    for (let col = 0; col < a.length; col++) {
      next.push(Math.min(previous[col + 1] + 1, next[col] + 1, previous[col] + Number(a[col] !== b[row])));
    }
    previous = next;
  }
  return previous[a.length];
}
try {
  await navigate('scanner');
  await english();
  await click('Chat Screenshot');
  const results = [];
  for (const fixture of fixtures) {
    const started = performance.now();
    const file = await page(async fixture => {
      const canvas = document.createElement('canvas');
      canvas.width = fixture.width; canvas.height = fixture.height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = fixture.dark ? '#161c24' : '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = fixture.dark ? '#edf1f6' : '#111';
      ctx.font = fixture.size + 'px Arial';
      ctx.textBaseline = 'top';
      fixture.lines.forEach((line, index) => ctx.fillText(line, 14, 16 + index * (fixture.size + 8)));
      let output = canvas;
      if (fixture.scale) {
        output = document.createElement('canvas');
        output.width = Math.round(canvas.width * fixture.scale);
        output.height = Math.round(canvas.height * fixture.scale);
        output.getContext('2d').drawImage(canvas, 0, 0, output.width, output.height);
      }
      const blob = await new Promise(resolve => output.toBlob(resolve, fixture.mime, fixture.quality));
      const input = document.querySelector('input[type=file]');
      const data = new DataTransfer();
      data.items.add(new File([blob], fixture.id + '.' + fixture.mime.split('/')[1], { type: blob.type }));
      input.files = data.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return { type: blob.type, bytes: blob.size, width: output.width, height: output.height };
    }, fixture);
    assert.equal(file.type, fixture.mime);
    await waitFor(() => document.querySelector('#ocr-text') || [...document.querySelectorAll('p[role=alert]')].some(p =>
      /recognition failed|No text|OCR language|PNG, JPEG/.test(p.textContent)));
    const result = await page(() => ({ text: document.querySelector('#ocr-text')?.value ?? null,
      error: [...document.querySelectorAll('p[role=alert]')].map(p => p.textContent).join(' ') || null }));
    const expected = fixture.lines.join('\n');
    const editDistance = result.text === null ? null : distance(normalize(expected), normalize(result.text));
    const row = { ...fixture, file, expected, ...result, editDistance, characters: [...normalize(expected)].length,
      elapsedMs: Math.round(performance.now() - started) };
    results.push(row);
    console.log(fixture.id, JSON.stringify({ recognized: row.text, error: row.error, editDistance, timeMs: row.elapsedMs }));
  }
  const modelRequests = () => requests.filter(({ url }) => url.endsWith('/api/llm/analyze'));
  assert.equal(modelRequests().length, 0);
  await waitFor(bodyHas, 'Model available');
  await fill('#ocr-text', 'A school meeting tomorrow. Contact synthetic-test@example.invalid or https://example.invalid/path?note=SECRET_SYNTHETIC.');
  await click('Recognized text · Analyze');
  await waitFor(bodyHas, 'Source: heuristics and Ollama');
  assert.equal(modelRequests().length, 1);
  const sent = modelRequests()[0].postData;
  assert.deepEqual(Object.keys(JSON.parse(sent)).sort(), ['language', 'tokens']);
  assert.ok(!/data:image|base64|SECRET_SYNTHETIC|synthetic-test|example\.invalid/i.test(sent));
  assert.deepEqual(requests.filter(({url}) => !url.startsWith(origin + '/') && !url.startsWith('data:') && !url.startsWith('blob:')), []);
  assert.deepEqual(exceptions, []);
  await writeFile(process.env.TAZA_TEST_RESULTS ?? new URL('./ocr-results.json', import.meta.url), JSON.stringify({ results, reviewedTextSent: true,
    postedFields: Object.keys(JSON.parse(sent)), externalPageRequests: 0 }, null, 2) + '\n');
  assert.ok(results.every(row => row.text !== null), 'A fixture failed to produce text');
  console.log('OCR review, local projection and external request checks passed');
} finally {
  ws.close();
}
