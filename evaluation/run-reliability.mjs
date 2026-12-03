import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { ws, cdp, page, waitFor, bodyHas, navigate, english, click, fill, requests, exceptions, origin } from './browser-cdp.mjs';

try {
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: '(' + (() => {
    const original = window.fetch;
    window.tazaFixture = { count: 0, mode: 'stall', aborts: 0 };
    window.fetch = (url, options) => {
      if (url === '/api/llm/status') return Promise.resolve(Response.json({ connected: true, modelAvailable: false }));
      if (url !== '/api/llm/analyze') return original(url, options);
      const fixture = window.tazaFixture;
      fixture.count++;
      if (fixture.mode === 'missing') return Promise.resolve(Response.json({ error: 'model_missing' }));
      return new Promise((_, reject) => options.signal.addEventListener('abort', () => {
        fixture.aborts++;
        reject(options.signal.reason);
      }, { once: true }));
    };
  }).toString() + ')();' });
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await navigate('scanner');
  await english();
  await waitFor(bodyHas, 'Model not installed');

  const fillRisk = () => fill('textarea', 'Учебный анализ: аренда Kaspi Gold. Срочно переведите деньги.');
  await fillRisk();
  await page(() => {
    const button = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Run Heuristic Audit'));
    button.click();
    button.click();
  });
  await waitFor(bodyHas, 'Ollama is analyzing');
  assert.equal(await page(() => window.tazaFixture.count), 1);
  await waitFor(bodyHas, 'MONEY-MULE INDICATORS DETECTED');
  await click('Cancel model analysis');
  await waitFor(bodyHas, 'Model analysis cancelled');
  assert.equal(await page(() => window.tazaFixture.aborts), 1);
  await waitFor(bodyHas, 'MONEY-MULE INDICATORS DETECTED');
  console.log('Mock provider: repeat click, abort, and preservation of heuristic warning');

  await page(() => { window.tazaFixture.mode = 'missing'; });
  await click('Run Heuristic Audit');
  await waitFor(bodyHas, 'Source: heuristics only');
  await waitFor(bodyHas, 'Model not installed');
  assert.equal(await page(() => window.tazaFixture.count), 2);
  console.log('Mock provider: missing model shown with heuristic fallback');

  await page(() => { window.tazaFixture.mode = 'stall'; });
  await click('Run Heuristic Audit');
  await waitFor(bodyHas, 'Ollama is analyzing');
  const time = performance.now();
  await waitFor(bodyHas, 'The request timed out');
  const clientTimeoutMs = Math.round(performance.now() - time);
  console.log('Mock provider: real client timeout after UI entered pending state, ms =', clientTimeoutMs);
  await click('Run Heuristic Audit');
  await waitFor(bodyHas, 'Ollama is analyzing');
  await cdp('Page.reload');
  await waitFor(() => document.documentElement.lang === 'ru' && window.tazaFixture.count === 0);
  await english();
  assert.ok(!(await page(bodyHas, 'Ollama is analyzing')));
  console.log('Mock provider: reload during pending request yields fresh idle UI');

  await click('ҚАЗ', '[aria-label="Language switcher"]');
  await waitFor(() => document.documentElement.lang === 'kk');
  await click('РУС', '[aria-label="Language switcher"]');
  await waitFor(() => document.documentElement.lang === 'ru');
  await english();
  await click('Light GovTech');
  assert.equal(await page(() => document.documentElement.classList.contains('dark')), false);
  await click('Dark Cyber');
  assert.equal(await page(() => document.documentElement.classList.contains('dark')), true);

  await navigate('evidence');
  await english();
  await fill('form input[type=text]', 'STAGE4-SYNTHETIC-EVIDENCE');
  await fill('form textarea', 'STAGE4-SYNTHETIC-TRANSCRIPT');
  await click('Add Evidence Record');
  await waitFor(bodyHas, 'STAGE4-SYNTHETIC-EVIDENCE');
  await page(() => {
    window.exports = [];
    window.confirms = 0;
    window.confirm = () => { window.confirms++; return window.approveExport === true; };
    const create = URL.createObjectURL;
    URL.createObjectURL = blob => {
      if (blob.type.startsWith('application/json')) window.exports.push(blob.text());
      return create(blob);
    };
    const original = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (!this.download) original.call(this); };
  });
  await click('Export JSON + SHA-256');
  await waitFor(() => window.exports?.length === 1);
  const masked = await page(() => window.exports[0]);
  assert.ok(!masked.includes('STAGE4-SYNTHETIC'));
  assert.equal(JSON.parse(masked).privacyMode, 'metadata-only');
  await page(() => document.querySelector('input[type=checkbox]').click());
  await click('Export JSON + SHA-256');
  assert.equal(await page(() => window.exports.length), 1);
  assert.equal(await page(() => window.confirms), 1);
  await page(() => { window.approveExport = true; });
  await click('Export JSON + SHA-256');
  await waitFor(() => window.exports.length === 2);
  assert.ok((await page(() => window.exports[1])).includes('STAGE4-SYNTHETIC-TRANSCRIPT'));
  await click('Wipe Session');
  await page(() => document.querySelector('[data-testid="confirm-wipe-session"]').click());
  await waitFor(() => !document.body.innerText.includes('STAGE4-SYNTHETIC-EVIDENCE'));
  console.log('Evidence: masked export, raw confirmation decline and accept, local reset');

  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  for (const view of ['scanner', 'before-click', 'emergency', 'job-truth', 'simulator', 'evidence', 'cyber-hub', 'pulse', 'trace', 'legal']) {
    await navigate(view);
    assert.equal(await page(() => document.documentElement.scrollWidth), 390, view);
  }
  assert.deepEqual(exceptions, []);
  assert.deepEqual(requests.filter(({url}) => !url.startsWith(origin + '/') && !url.startsWith('data:') && !url.startsWith('blob:')), []);
  await writeFile(process.env.TAZA_TEST_RESULTS ?? new URL('./ui-results.json', import.meta.url), JSON.stringify({ browserProvider: 'mock', clientTimeoutMs,
    repeatedClick: 'one request', cancelled: 'signal aborted; heuristics preserved', missingModel: 'heuristic fallback', reload: 'idle',
    evidence: 'masked JSON and confirmation declined/accepted for raw JSON', desktopWidth: 1440, mobileWidth: 390,
    languages: ['kz', 'ru', 'en'], themes: ['light', 'dark'], renderedRoutes: 10, externalRequests: 0, runtimeErrors: 0 }, null, 2) + '\n');
  console.log('Desktop and mobile checks, three languages, two themes, all 10 routes and no external page requests');
} finally {
  ws.close();
}
