import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { ws, cdp, page, waitFor, bodyHas, navigate, english, click, fill, requests, exceptions, origin } from './browser-cdp.mjs';

const consoleProblems = [];
ws.addEventListener('message', ({ data }) => {
  const { method, params } = JSON.parse(data);
  if (method === 'Runtime.consoleAPICalled' && ['warning', 'error'].includes(params.type)) {
    consoleProblems.push(params.args.map(arg => arg.value ?? arg.description).join(' '));
  }
  if (method === 'Log.entryAdded' && ['warning', 'error'].includes(params.entry.level)) consoleProblems.push(params.entry.text);
});
const clickSelector = async selector => {
  await waitFor(selector => {
    const button = document.querySelector(selector);
    return button && !button.disabled;
  }, selector);
  await page(selector => document.querySelector(selector).click(), selector);
};
const desktopNav = async label => {
  const previous = await page(() => document.querySelector('main h1')?.innerText);
  assert.ok(await page(label => {
    const target = [...document.querySelectorAll('aside nav button')].find(b => b.getClientRects().length && b.innerText.trim().endsWith(label));
    target?.click();
    return Boolean(target);
  }, label), label);
  await waitFor(previous => { const heading = document.querySelector('main h1'); return heading && heading.innerText !== previous; }, previous);
};
const mainButton = async pattern => {
  await waitFor(source => [...document.querySelectorAll('main button')].some(b => b.getClientRects().length && !b.disabled && new RegExp(source, 'i').test(b.innerText.trim())), pattern);
  const text = await page(source => [...document.querySelectorAll('main button')].find(b => b.getClientRects().length && !b.disabled && new RegExp(source, 'i').test(b.innerText.trim()))?.innerText.trim(), pattern);
  assert.ok(text, pattern);
  await click(text, 'main');
};
const routes = [
  ['scanner', 'Scanner'], ['before-click', 'Before Click'], ['emergency', 'SOS'], ['job-truth', 'Job Truth'],
  ['simulator', 'Simulator'], ['evidence', 'Evidence'], ['cyber-hub', 'Cyber-Hub'], ['pulse', 'Pulse'],
  ['trace', 'Trace Map'], ['legal', 'Legal'],
];
const currentLabel = label => [...document.querySelectorAll('aside nav button[aria-current="page"]')].some(b => b.innerText.trim().endsWith(label));
const atRoute = async label => {
  await waitFor(currentLabel, label);
  await waitFor(() => document.querySelector('main h1'));
};
const passed = [];
try {
  await cdp('Log.enable');
  await cdp('Page.bringToFront');
  await cdp('Emulation.setFocusEmulationEnabled', { enabled: true });
  await cdp('Browser.grantPermissions', { origin, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] });
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await navigate('scanner');
  await english();
  await click('Wipe Session');
  await clickSelector('[data-testid="confirm-wipe-session"]');
  await waitFor(() => !document.querySelector('[data-testid="confirm-wipe-session"]'));

  await click('Audio & Deepfake', 'main');
  await waitFor(bodyHas, 'Simulation');
  await click('Text / Chat', 'main');
  await fill('textarea', 'Our study group will meet in the library tomorrow.');
  await click('Run Heuristic Audit', 'main');
  await waitFor(bodyHas, 'Insufficient data to assess risk');
  await click('Clear', 'main');
  await waitFor(() => document.querySelector('textarea').value === '');
  passed.push('scanner: audio label, text analysis, clear');
  console.log(passed.at(-1));

  await desktopNav('Before Click');
  await atRoute('Before Click');
  await click('Kaspi Lookalike URL (edu)', 'main');
  assert.match(await page(() => document.querySelector('textarea').value), /\.invalid\//);
  assert.ok(await page(() => [...document.querySelectorAll('main button')].find(b => b.innerText === 'Save to Digital Evidence').disabled));
  await fill('textarea', 'Classroom exercise at https://example.invalid/notice');
  await click('Analyze Risk', 'main');
  await click('Save to Digital Evidence', 'main');
  passed.push('before-click: local inspection and save');
  console.log(passed.at(-1));

  await desktopNav('SOS');
  await atRoute('SOS');
  await mainButton('Transferred money to an unknown account');
  await clickSelector('main ol li:first-child button[aria-pressed="false"]');
  await fill('textarea', 'FINAL-SYNTHETIC-LOCAL-NOTE');
  await click('SAVE INCIDENT TO DIGITAL EVIDENCE', 'main');
  await waitFor(bodyHas, 'Incident Saved to Digital Evidence');
  passed.push('emergency: category, checklist, local note and save');
  console.log(passed.at(-1));

  await desktopNav('Job Truth');
  await atRoute('Job Truth');
  await click('Formal IT Internship', 'main');
  await fill('textarea', 'The school career center shared an internship announcement for tomorrow.');
  await click('Inspect Job Offer', 'main');
  await click('Save to Evidence', 'main');
  passed.push('job-truth: inspect and save');
  console.log(passed.at(-1));

  await desktopNav('Simulator');
  await atRoute('Simulator');
  for (let step = 0; step < 4; step++) {
    await clickSelector('main section button[aria-pressed="false"]');
    await mainButton('^next scenario$|^finish & view score$');
  }
  await waitFor(() => document.querySelector('[data-testid="simulator-results"]'));
  await mainButton('restart|try again');
  assert.equal(await page(() => Boolean(document.querySelector('[data-testid="simulator-results"]'))), false);
  passed.push('simulator: four decisions, result and restart');
  console.log(passed.at(-1));

  await desktopNav('Evidence');
  await atRoute('Evidence');
  await fill('form input[type=text]', 'FINAL-SYNTHETIC-INCIDENT');
  await fill('form textarea', 'FINAL-SYNTHETIC-TRANSCRIPT');
  await click('Add Evidence Record', 'main');
  await page(() => {
    window.releaseProof = { printed: 0, exports: [] };
    window.print = () => window.releaseProof.printed++;
    const create = URL.createObjectURL;
    URL.createObjectURL = blob => {
      window.releaseProof.exports.push({ type: blob.type, content: blob.text() });
      return create(blob);
    };
    const anchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (!this.download) anchorClick.call(this); };
  });
  await click('Export JSON + SHA-256', 'main');
  await waitFor(() => window.releaseProof.exports.some(file => file.type.startsWith('application/json')));
  const exported = await page(() => window.releaseProof.exports.find(file => file.type.startsWith('application/json')).content);
  assert.ok(!exported.includes('FINAL-SYNTHETIC'));
  assert.equal(JSON.parse(exported).privacyMode, 'metadata-only');
  await click('Print / PDF Report', 'main');
  await waitFor(() => window.releaseProof.printed === 1);
  passed.push('evidence: add, masked JSON and print action');
  console.log(passed.at(-1));

  await desktopNav('Cyber-Hub');
  await atRoute('Cyber-Hub');
  await fill('main input[type=text]', 'Contest sample');
  await page(() => { const select = document.querySelector('#profile-faculty'); select.selectedIndex = 1; select.dispatchEvent(new Event('change', { bubbles: true })); });
  await click('ҚАЗ', '[aria-label="Language switcher"]');
  assert.equal(await page(() => document.querySelector('#profile-faculty').selectedIndex), 1);
  await english();
  await click('Two-factor authentication (2FA) enabled', 'main');
  await click('Protected Wallet (Sim)', 'main');
  await mainButton('^simulate|run.*sim');
  await waitFor(() => document.querySelector('[data-testid="wallet-sim-status"]'));
  await click('Attack Forecast', 'main');
  await clickSelector('main button[aria-pressed]');
  await click('Threat Radar', 'main');
  await clickSelector('[data-testid="threat-radar-canvas"] button');
  await waitFor(() => document.querySelector('[data-testid="radar-marker-card"]'));
  await mainButton('add.*pulse|send.*pulse|submit.*pulse');
  passed.push('cyber-hub: profile, wallet simulation, forecast and radar marker');
  console.log(passed.at(-1));

  await desktopNav('Pulse');
  await atRoute('Pulse');
  await mainButton('Card Rental \\(Demo');
  await mainButton('Refuse immediately');
  await click('Confirm Answer', 'main');
  await fill('main input[type=text]', 'FINAL-SYNTHETIC-ROW');
  await page(() => { const select = document.querySelector('#field-faculty'); select.selectedIndex = 2; select.dispatchEvent(new Event('change', { bubbles: true })); });
  await click('РУС', '[aria-label="Language switcher"]');
  assert.equal(await page(() => document.querySelector('#field-faculty').selectedIndex), 2);
  await english();
  await click('Add Entry', 'main');
  await click('Export CSV', 'main');
  await waitFor(() => window.releaseProof.exports.some(file => file.type.includes('csv')));
  assert.match(await page(() => window.releaseProof.exports.find(file => file.type.includes('csv')).content), /FINAL-SYNTHETIC-ROW/);
  await click('Print / PDF Report', 'main');
  await waitFor(() => window.releaseProof.printed === 2);
  passed.push('pulse: filter, quiz response, journal form, CSV and print action');
  console.log(passed.at(-1));

  await desktopNav('Trace Map');
  await atRoute('Trace Map');
  await mainButton('Overseas Organizer Crypto Wallet');
  passed.push('trace: alternate node');
  console.log(passed.at(-1));

  await desktopNav('Legal');
  await atRoute('Legal');
  for (const filter of ['Constitution (2026)', 'Criminal Code RK', 'Civil Code & Law 94-V', 'Official Channels', 'All Norms']) await click(filter, 'main');
  await click('Copy', 'main');
  await waitFor(bodyHas, 'Copied');
  assert.match(await page(() => navigator.clipboard.readText()), /102 · qamqor\.gov\.kz/);
  passed.push('legal: five filters and clipboard');
  console.log(passed.at(-1));

  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await waitFor(() => innerWidth === 390);
  await clickSelector('nav button[aria-expanded]');
  await page(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  await waitFor(() => document.querySelector('nav button[aria-expanded]').getAttribute('aria-expanded') === 'false');
  await clickSelector('nav button[aria-expanded]');
  await click('Evidence', 'div[class*="bottom-14"][class*="md:hidden"]');
  await waitFor(bodyHas, 'Digital Evidence Vault');

  let localeThemeChecks = 0;
  for (const width of [390, 1440]) {
    await cdp('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width === 390 });
    for (const [route] of routes) {
      await navigate(route);
      const headings = [];
      for (const [switcher, code] of [['ҚАЗ', 'kk'], ['РУС', 'ru'], ['ENG', 'en']]) {
        await click(switcher, '[aria-label="Language switcher"]');
        await waitFor(code => document.documentElement.lang === code, code);
        headings.push(await page(() => document.querySelector('main h1').innerText));
        for (const dark of [false, true]) {
          if ((await page(() => document.documentElement.classList.contains('dark'))) !== dark) {
            await clickSelector('[aria-label="Language switcher"] + button');
          }
          assert.equal(await page(() => document.documentElement.classList.contains('dark')), dark, route);
          assert.ok(await page(width => innerWidth === width && document.documentElement.scrollWidth === document.documentElement.clientWidth, width), route);
          localeThemeChecks++;
        }
      }
      assert.equal(new Set(headings).size, 3, route);
    }
  }
  assert.deepEqual(exceptions, []);
  assert.deepEqual(consoleProblems, []);
  assert.deepEqual(requests.filter(({ url }) => !url.startsWith(origin + '/') && !/^(blob|data):/.test(url)), []);
  const result = { passed, mobileDrawer: 'Escape and selection', localeThemeChecks, consoleWarningsOrErrors: 0, runtimeErrors: 0, externalRequests: 0 };
  await writeFile(new URL('./ui-final-results.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result));
} finally {
  ws.close();
}
