import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeBeforeYouClick,
  analyzeJobTruth,
  evaluateWalletSimulation,
} from './urlAndRiskEngine.ts';

test('analyzeBeforeYouClick reports an official-domain match as a local observation', () => {
  const res = analyzeBeforeYouClick('https://egov.kz/cms/ru/services', 'ru');
  assert.equal(res.verdict, 'insufficient_data');
  assert.ok(res.score <= 15);
  assert.ok(res.indicators.some((i) => i.id.startsWith('url-official-')));
  assert.ok(res.disclaimer.ru.length > 10);
});

test('analyzeBeforeYouClick flags lookalike Kaspi URL without auto-fetching', () => {
  const res = analyzeBeforeYouClick('https://kaspi-kz-bonus.invalid/verify?card=4400', 'en');
  assert.ok(['critical', 'warning'].includes(res.verdict));
  assert.ok(res.score >= 45);
  assert.ok(res.indicators.some((i) => i.id.startsWith('url-impersonation-')));
});

test('analyzeBeforeYouClick detects Punycode (xn--) and unencrypted HTTP URLs', () => {
  const res = analyzeBeforeYouClick('http://xn--egv-1414-verify-0qa.com/login', 'kz');
  assert.equal(res.verdict, 'critical');
  assert.ok(res.indicators.some((i) => i.id.startsWith('url-punycode-')));
  assert.ok(res.indicators.some((i) => i.id.startsWith('url-http-')));
});

test('analyzeBeforeYouClick flags URL shorteners and raw IP URLs', () => {
  const shortRes = analyzeBeforeYouClick('Перейди по https://bit.ly/3xDemoVerify', 'ru');
  assert.ok(shortRes.indicators.some((i) => i.id.startsWith('url-shortener-')));

  const ipRes = analyzeBeforeYouClick('http://192.168.10.22/bank-login', 'en');
  assert.ok(ipRes.indicators.some((i) => i.id.startsWith('url-unusual-')));
});

test('analyzeBeforeYouClick warns that Caller ID cannot be verified by phone number alone', () => {
  const res = analyzeBeforeYouClick('+7 799 000 00 00', 'en');
  assert.ok(res.indicators.some((i) => i.id.startsWith('phone-')));
  assert.ok(
    res.indicators.some((i) => i.explanation.en.toLowerCase().includes('spoof'))
  );
});

test('analyzeJobTruth breaks down Kaspi/Halyk rental, zaliv, and P2P into promises vs reality', () => {
  const res = analyzeJobTruth(
    'Нужна аренда карты Kaspi Gold и Halyk Onlinebank, залив и обнал через P2P-связку за процент',
    'ru'
  );
  assert.equal(res.analysis.verdict, 'critical');
  assert.ok(res.promises.ru.length >= 2);
  assert.ok(res.realityChecks.ru.length >= 2);
  assert.ok(res.questionsToAsk.ru.length >= 2);
  assert.ok(res.safeVerificationSteps.ru.length >= 2);
});

test('analyzeJobTruth handles legitimate official contract internship neutrally', () => {
  const res = analyzeJobTruth(
    'ТОО Алматы: стажировка, официальное оформление через трудовой договор на enbek.kz',
    'ru'
  );
  assert.equal(res.analysis.verdict, 'insufficient_data');
  assert.ok(res.analysis.score <= 15);
});

test('evaluateWalletSimulation flags third-party P2P transit with Art. 953 note and safe sim for stipend', () => {
  const safeSim = evaluateWalletSimulation('grant_incoming', 47135, 'en');
  assert.equal(safeSim.status, 'safe');
  assert.ok(safeSim.civilCodeNote.en.includes('29'));

  const muleSim = evaluateWalletSimulation('third_party_p2p', 180000, 'ru');
  assert.equal(muleSim.status, 'frozen_sim');
  assert.ok(muleSim.civilCodeNote.ru.includes('953'));
  assert.ok(muleSim.freezeSimulationNote.ru.includes('не имеет доступа к банкам'));
});

test('analyzeBeforeYouClick flags unsafe javascript:/data: schemes, @ userinfo, custom port, and percent encoding', () => {
  const jsRes = analyzeBeforeYouClick('javascript:alert(1)', 'en');
  assert.equal(jsRes.verdict, 'critical');
  assert.ok(jsRes.indicators.some((i) => i.id.startsWith('url-unsafe-scheme-javascript')));

  const dataRes = analyzeBeforeYouClick('data:text/html,<script>alert(1)</script>', 'en');
  assert.equal(dataRes.verdict, 'critical');
  assert.ok(dataRes.indicators.some((i) => i.id.startsWith('url-unsafe-scheme-data')));

  const userinfoRes = analyzeBeforeYouClick('https://kaspi.kz@evil-example.com/login', 'en');
  assert.ok(userinfoRes.indicators.some((i) => i.id.startsWith('url-unusual-')));

  const portRes = analyzeBeforeYouClick('https://verify-portal.com:8080/login', 'en');
  assert.ok(portRes.indicators.some((i) => i.id.startsWith('url-custom-port-')));

  const pctRes = analyzeBeforeYouClick('https://example.com/%6b%61%73%70%69/login', 'en');
  assert.ok(pctRes.indicators.some((i) => i.id.startsWith('url-percent-encoding-')));
});

test('analyzeBeforeYouClick catches brand in path, mixed Cyrillic/Latin homoglyphs, Bidi control chars, and unverified boundary', () => {
  const pathBrandRes = analyzeBeforeYouClick('https://evil-portal.info/kaspi/login', 'en');
  assert.ok(pathBrandRes.indicators.some((i) => i.id.startsWith('url-path-brand-')));

  // Cyrillic 'а' (U+0430) inside otherwise Latin 'kaspi.kz'
  const mixedRes = analyzeBeforeYouClick('https://k\u0430spi.kz/login', 'en');
  assert.equal(mixedRes.verdict, 'critical');
  assert.ok(mixedRes.indicators.some((i) => i.id.startsWith('url-punycode-')));

  const bidiRes = analyzeBeforeYouClick('https://egov.kz/\u202Eexe.pdf', 'en');
  assert.equal(bidiRes.verdict, 'critical');
  assert.ok(bidiRes.indicators.some((i) => i.id === 'url-unicode-control'));
  assert.ok(
    bidiRes.indicators.some((i) => i.indicatorCategory === 'unverified_property')
  );
  assert.ok(
    pathBrandRes.indicators.some((i) => typeof i.legitimateNote?.en === 'string')
  );
});

test('analyzeBeforeYouClick avoids phone false positive on numeric URL IDs and catches misleading subdomains', () => {
  const officialWithDigits = analyzeBeforeYouClick(
    'https://adilet.zan.kz/rus/docs/K1400000226',
    'ru'
  );
  assert.equal(officialWithDigits.verdict, 'insufficient_data');
  assert.ok(!officialWithDigits.indicators.some((i) => i.id.startsWith('phone-')));

  const neutralDigitsUrl = analyzeBeforeYouClick(
    'https://example-library.org/archive/2026120201',
    'en'
  );
  assert.equal(neutralDigitsUrl.verdict, 'insufficient_data');
  assert.ok(!neutralDigitsUrl.indicators.some((i) => i.id.startsWith('phone-')));

  const misleadingSub = analyzeBeforeYouClick(
    'https://login.kaspi.kz.verify-portal.info/auth',
    'en'
  );
  assert.equal(misleadingSub.verdict, 'critical');
  assert.ok(misleadingSub.indicators.some((i) => i.id.startsWith('url-impersonation-')));
  assert.ok(misleadingSub.indicators.some((i) => i.id.startsWith('url-subdomains-')));

  const longJob = 'Обычная стажировка. '.repeat(140) + ' аренда Kaspi Gold за 50 000 ₸';
  const jobBounded = analyzeJobTruth(longJob, 'ru');
  assert.equal(jobBounded.analysis.coverage.analyzedChars, longJob.length);
  assert.equal(jobBounded.analysis.category, 'JOB_RECRUITMENT');
});


test('URL and job checks reject oversized input and preserve URL findings at the end of accepted input', () => {
  const text = 'Привет. '.repeat(1_200) + ' https://kaspi-example.invalid/verify';
  const url = analyzeBeforeYouClick(text);
  assert.equal(url.coverage.analyzedChars, text.length);
  assert.equal(url.category, 'URL_PHISHING');
  const oversized = text + 'x'.repeat(16_000);
  for (const result of [analyzeBeforeYouClick(oversized), analyzeJobTruth(oversized).analysis]) {
    assert.equal(result.coverage.limitExceeded, true);
    assert.equal(result.coverage.analyzedChars, 0);
    assert.equal(result.verdict, 'insufficient_data');
    assert.deepEqual(result.indicators, []);
  }
});
