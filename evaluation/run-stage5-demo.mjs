import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { ws, cdp, page, waitFor, bodyHas, navigate, english, click, fill, requests, exceptions, origin } from './browser-cdp.mjs';

try {
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await navigate('scanner');
  await english();
  await click('Wipe Session');
  await page(() => document.querySelector('[data-testid="confirm-wipe-session"]').click());
  await waitFor(() => document.querySelector('textarea').value === '');
  await fill('textarea', 'Our study group has a meeting tomorrow in the library.');
  await click('Run Heuristic Audit');
  await waitFor(bodyHas, 'Insufficient data to assess risk');
  await waitFor(bodyHas, 'Source: heuristics and Ollama');

  await click('Chat Screenshot');
  const png = (await readFile(process.env.TAZA_DEMO_IMAGE ?? new URL('./demo-ocr-ru.png', import.meta.url))).toString('base64');
  await page(base64 => {
    const bytes = Uint8Array.from(atob(base64), character => character.charCodeAt(0));
    const input = document.querySelector('input[type=file]');
    const files = new DataTransfer();
    files.items.add(new File([bytes], 'demo-ocr-ru.png', { type: 'image/png' }));
    input.files = files.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, png);
  await waitFor(() => document.querySelector('#ocr-text'));
  const recognized = await page(() => document.querySelector('#ocr-text').value);
  assert.match(recognized, /попросил сооб[щш]ить одноразовый код/);
  const corrected = recognized.replace('сообшить', 'сообщить');
  if (corrected !== recognized) await fill('#ocr-text', corrected);
  await click('Recognized text · Analyze');
  await waitFor(bodyHas, 'Source: heuristics and Ollama');
  await waitFor(bodyHas, 'ONE-TIME CODE REQUEST OR PRESSURE INDICATORS');
  assert.ok(await page(() => document.querySelector('[data-testid="xray-terminal"]').innerText.includes('одноразовый код')));

  await navigate('emergency');
  await english();
  await waitFor(bodyHas, 'Checklist and notes stay in this session');
  await fill('textarea', 'STAGE5-SYNTHETIC-LOCAL-NOTE');
  await click('SAVE INCIDENT TO DIGITAL EVIDENCE');
  await waitFor(bodyHas, 'Incident Saved to Digital Evidence');

  await navigate('evidence');
  await english();
  await page(() => {
    const original = URL.createObjectURL;
    URL.createObjectURL = blob => {
      if (blob.type.startsWith('application/json')) window.stage5Export = blob.text();
      return original(blob);
    };
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (!this.download) click.call(this); };
  });
  await click('Export JSON + SHA-256');
  await waitFor(() => window.stage5Export);
  const masked = await page(() => window.stage5Export);
  assert.ok(!masked.includes('STAGE5-SYNTHETIC-LOCAL-NOTE') && !masked.includes('data:image'));
  const exported = JSON.parse(masked);
  assert.equal(exported.privacyMode, 'metadata-only');
  assert.ok(exported.integrity?.canonicalCoreSha256);

  await navigate('legal');
  await english();
  await waitFor(bodyHas, 'Art. 232-1');
  await waitFor(bodyHas, 'Current wording needs confirmation');
  const officialLinks = await page(() => [...document.querySelectorAll('main article a[href^="https://"]')].map(a => a.href));
  assert.ok(officialLinks.length >= 10 && officialLinks.every(url => new URL(url).pathname.length > 1));
  await click('ҚАЗ', '[aria-label="Language switcher"]');
  await waitFor(bodyHas, 'Редакцияны нақтылау қажет');
  await click('РУС', '[aria-label="Language switcher"]');
  await waitFor(bodyHas, 'Редакция требует уточнения');
  assert.deepEqual(exceptions, []);
  assert.ok(requests.every(({url}) => url.startsWith(origin + '/') || /^(blob|data):/.test(url)));
  assert.ok(requests.filter(({method}) => method === 'POST').every(({url}) => url.endsWith('/api/llm/analyze')));
  const result = { provider: 'real Ollama', exportedMode: exported.privacyMode,
    recognized, correctedBeforeAnalysis: recognized !== corrected, checkedLegalLocales: ['en', 'kz', 'ru'], checkedOfficialLinks: officialLinks.length,
    externalRequests: 0, unexpectedPosts: 0 };
  await writeFile(process.env.TAZA_TEST_RESULTS ?? new URL('./stage5-demo-results.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
} finally {
  ws.close();
}
