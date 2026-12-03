import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeThreat,
  buildLegalReportText,
  calculateAwarenessMetrics,
  formatFieldTestsCsv,
  scrubPii,
  MAX_ANALYSIS_INPUT_CHARS,
  INSUFFICIENT_DATA,
} from './forensicEngine.ts';

test('scrubPii masks IIN, Kaspi/Halyk card numbers, and KZ phones locally', () => {
  const input =
    'Отправь на карту 0000 0000 0000 0001, мой ИИН 991332001234, звони +7 799 000 00 00';
  const scrubbed = scrubPii(input, 'ru');

  assert.equal(scrubbed.cardCount, 1);
  assert.equal(scrubbed.iinCount, 1);
  assert.equal(scrubbed.phoneCount, 1);
  assert.equal(scrubbed.maskedCount, 3);
  assert.ok(!scrubbed.sanitizedText.includes('0000 0000 0000 0001'));
  assert.ok(!scrubbed.sanitizedText.includes('991332001234'));
  assert.ok(!scrubbed.sanitizedText.includes('+7 799 000 00 00'));
});

test('analyzeThreat detects Kaspi card-rental money muling at critical risk', () => {
  const input = 'Нужна аренда Kaspi Gold за 50 000 ₸/день, заливы чистые, пиши в ЛС';
  const res = analyzeThreat(input, 'ru');

  assert.equal(res.verdict, 'critical');
  assert.equal(res.category, 'CARD_MULE');
  assert.ok(res.score >= 85);
  assert.ok(res.matches.length >= 2);
  assert.ok(res.legalArticles.some((a) => a.includes('232-1')));
});

test('analyzeThreat detects 1414 vishing / deepfake trap', () => {
  const input = 'Служба безопасности банка: продиктуйте SMS-код 1414 и переведите на безопасный счет';
  const res = analyzeThreat(input, 'ru');

  assert.equal(res.verdict, 'critical');
  assert.equal(res.category, 'VISHING_DEEPFAKE');
  assert.ok(res.score >= 70);
});

test('analyzeThreat detects P2P USDT crypto laundering', () => {
  const input = 'P2P-связка без вложений 18+, покупай USDT на Bybit с карты друга';
  const res = analyzeThreat(input, 'ru');

  assert.equal(res.verdict, 'critical');
  assert.equal(res.category, 'P2P_LAUNDERING');
  assert.ok(res.score >= 70);
});

test('analyzeThreat does not infer safety from official-contract wording', () => {
  const input = 'Официальное оформление через трудовой договор в IT-компании Алматы';
  const res = analyzeThreat(input, 'ru');

  assert.equal(res.verdict, 'insufficient_data');
  assert.equal(res.category, 'INSUFFICIENT_DATA');
  assert.ok(res.score <= 15);
});

test('calculateAwarenessMetrics computes accurate before/after AI delta', () => {
  const metrics = calculateAwarenessMetrics([
    {
      id: '1',
      studentAlias: 'AUES-01',
      faculty: 'IT',
      triggerCase: 'Kaspi Rent',
      recognizedBeforeAi: false,
      understoodAfterAi: true,
      testedAt: '2026-12-01',
    },
    {
      id: '2',
      studentAlias: 'AUES-02',
      faculty: 'Energy',
      triggerCase: 'P2P USDT',
      recognizedBeforeAi: true,
      understoodAfterAi: true,
      testedAt: '2026-12-01',
    },
  ]);

  assert.equal(metrics.totalTested, 2);
  assert.equal(metrics.beforePct, 50);
  assert.equal(metrics.afterPct, 100);
  assert.equal(metrics.deltaPct, 50);
});

test('formatFieldTestsCsv produces localized header and valid CSV rows', () => {
  const csv = formatFieldTestsCsv(
    [
      {
        id: 'F-1',
        studentAlias: 'AUES-101',
        faculty: 'ИИТ и ИБ',
        triggerCase: 'Kaspi 50k',
        recognizedBeforeAi: false,
        understoodAfterAi: true,
        testedAt: '2026-12-01',
      },
    ],
    'kz'
  );

  assert.ok(csv.includes('АЭжБУ факультеті'));
  assert.ok(csv.includes('"Жоқ","Иә"'));
});

test('buildLegalReportText includes case ID, score and external verification boundary', () => {
  const res = analyzeThreat('Аренда Kaspi Gold за 50 000 ₸', 'en');
  const report = buildLegalReportText(res, 'en');

  assert.ok(report.includes(res.id));
  assert.ok(report.includes('No external verification was performed'));
  assert.ok(report.includes(res.score + '/100'));
});

test('analyzeThreat covers accepted input, including markers after 8,000 code units', () => {
  const marker = ' аренда Kaspi Gold за 50 000 ₸';
  const text = 'я'.repeat(MAX_ANALYSIS_INPUT_CHARS - marker.length) + marker;
  const result = analyzeThreat(text);
  assert.equal(result.coverage.analyzedChars, text.length);
  assert.equal(result.coverage.limitExceeded, false);
  assert.equal(result.segments.map((segment) => segment.text).join(''), text);
  assert.equal(result.category, 'CARD_MULE');
  assert.ok(result.matches.some((match) => match.start >= 8_000));
});

test('analyzeThreat rejects oversized input in every language without a partial verdict', () => {
  for (const lang of ['kz', 'ru', 'en'] as const) {
    const input = 'Аренда Kaspi Gold ' + 'я'.repeat(MAX_ANALYSIS_INPUT_CHARS);
    const result = analyzeThreat(input, lang);
    assert.deepEqual(result.coverage, { inputChars: input.length, analyzedChars: 0, limitExceeded: true });
    assert.equal(result.verdict, 'insufficient_data');
    assert.equal(result.headline[lang], INSUFFICIENT_DATA[lang]);
    assert.equal(result.matches.length, 0);
  }
});

test('analyzeThreat distinguishes no matching indicators from confirmed safety', () => {
  for (const text of ['', 'Добрый день, встреча в университете завтра.']) {
    const result = analyzeThreat(text);
    assert.equal(result.verdict, 'insufficient_data');
    assert.equal(result.score, 0);
    assert.equal(result.confidence, 'low');
    assert.deepEqual(result.indicators, []);
    assert.deepEqual(result.legalArticles, []);
    assert.ok(result.latencyMs >= 0);
  }
});

test('analyzeThreat reports weak crypto wording without a critical verdict', () => {
  const benign =
    'Лекция в АУЭС по финтеху: как устроена биржа Binance, стейблкоин USDT и комплаенс криптокошельков';
  const res = analyzeThreat(benign, 'ru');

  assert.equal(res.verdict, 'warning');
  assert.ok(res.score <= 28);
  assert.ok(
    res.indicators.every(
      (ind) =>
        Boolean(ind.indicatorCategory) &&
        typeof ind.legitimateNote?.ru === 'string'
    )
  );
});


test('credential vocabulary in warnings and bare mentions does not by itself imply an active request', () => {
  for (const text of ['Never disclose a verification code.', 'Памятка: нельзя передавать SMS-код.', 'Ескертуде «қауіпсіз шот» тіркесі келтірілген.', 'Кіру коды аталған.']) {
    assert.equal(analyzeThreat(text).verdict, 'insufficient_data');
  }
});

test('a previously quoted caution does not hide a separate request for credentials', () => {
  for (const [text, lang] of [
    ['The note says never give out a code. A caller requested a one-time password.', 'en'],
    ['Кодты ешкімге бермеңіз. Бейтаныс адам кіру кодын сұраған.', 'kz'],
  ] as const) {
    const result = analyzeThreat(text, lang);
    assert.equal(result.category, 'VISHING_DEEPFAKE');
    assert.ok(result.indicators.some(i => i.id === 'rule-1414-vishing'));
  }
});

test('an instruction to stay on a call does not negate a separate credential request', () => {
  const result = analyzeThreat('В учебной сцене говорящий просил не прерывать разговор и попросил сообщить одноразовый код.');
  assert.ok(result.indicators.some(indicator => indicator.id === 'rule-1414-vishing'));
});

test('field-test CSV exports spreadsheet formula prefixes as text', () => {
  const csv = formatFieldTestsCsv([{ id: 'DEMO', studentAlias: '=1+1', faculty: '  @demo',
    triggerCase: 'Workshop', recognizedBeforeAi: false, understoodAfterAi: true, testedAt: '2026-12-03' }], 'en');
  assert.ok(csv.includes("\"'=1+1\""));
  assert.ok(csv.includes("\"'  @demo\""));
});
