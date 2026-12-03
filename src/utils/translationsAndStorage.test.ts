import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORECAST_DATASETS,
  RADAR_INITIAL_MARKERS,
} from '../data/domainData.ts';
import {
  LEGAL_REFERENCES,
  LEGAL_VERIFICATION_DATE,
  OFFICIAL_CONTACTS,
} from '../data/legalReferences.ts';
import { MODULE_TRANSLATIONS } from '../data/moduleTranslations.ts';
import { SIMULATOR_SCENARIOS } from '../data/simulatorScenarios.ts';
import { TRANSLATIONS } from '../data/translations.ts';
import type { EmergencyScenarioId, IncidentRecord } from '../types.ts';
import {
  addEvidenceRecordUnique,
  computeSha256Hex,
  createDefaultStudentProfile,
  exportEvidenceBundleJson,
  exportVerifiedEvidenceBundleJson,
  loadSessionValue,
  normalizeIncidentsList,
  normalizeStudentProfile,
  saveSessionValue,
  STORAGE_KEYS,
  wipeLocalSession,
} from './storageManager.ts';

function collectKeyPaths(obj: unknown, prefix = ''): string[] {
  if (Array.isArray(obj)) {
    return [`${prefix}[]`];
  }
  if (obj !== null && typeof obj === 'object') {
    const keys: string[] = [];
    for (const [k, v] of Object.entries(obj)) {
      const next = prefix ? `${prefix}.${k}` : k;
      keys.push(...collectKeyPaths(v, next));
    }
    return keys.sort();
  }
  return [prefix];
}

test('TRANSLATIONS and MODULE_TRANSLATIONS have full recursive parity across kz, ru, en', () => {
  const coreKz = collectKeyPaths(TRANSLATIONS.kz);
  const coreRu = collectKeyPaths(TRANSLATIONS.ru);
  const coreEn = collectKeyPaths(TRANSLATIONS.en);

  assert.deepEqual(coreKz, coreRu);
  assert.deepEqual(coreRu, coreEn);

  const modKz = collectKeyPaths(MODULE_TRANSLATIONS.kz);
  const modRu = collectKeyPaths(MODULE_TRANSLATIONS.ru);
  const modEn = collectKeyPaths(MODULE_TRANSLATIONS.en);

  assert.deepEqual(modKz, modRu);
  assert.deepEqual(modRu, modEn);
});

test('Constitutional legal references enforce 2026 Constitution Articles 21, 29, 36 and exclude old 18, 26, 34', () => {
  const constArticles = LEGAL_REFERENCES.filter((r) => r.category === 'constitution');
  assert.deepEqual(
    constArticles.map((a) => a.articleNumber),
    ['21', '29', '36']
  );

  const corpus = JSON.stringify({
    LEGAL_REFERENCES,
    TRANSLATIONS,
    MODULE_TRANSLATIONS,
  });

  const forbiddenPatterns = [
    /(?:^|[^\d])Article 18\b/,
    /(?:^|[^\d])Статья 18\b/,
    /(?:^|[^\d])18-бап/,
    /(?:^|[^\d])Article 26\b/,
    /(?:^|[^\d])Статья 26\b/,
    /(?:^|[^\d])26-бап/,
    /(?:^|[^\d])Article 34\b/,
    /(?:^|[^\d])Статья 34\b/,
    /(?:^|[^\d])34-бап/,
  ];

  for (const pattern of forbiddenPatterns) {
    assert.ok(!pattern.test(corpus), `Forbidden outdated reference matched: ${pattern}`);
  }
});

test('OFFICIAL_CONTACTS include verified sources and verification date', () => {
  assert.ok(OFFICIAL_CONTACTS.length >= 5);
  for (const contact of OFFICIAL_CONTACTS) {
    assert.ok(contact.officialSource.length > 0);
    assert.ok(contact.sourceUrl.startsWith('https://'));
    assert.equal(contact.verificationDate, LEGAL_VERIFICATION_DATE);
  }
});

test('All 7 emergency workflows exist across kz, ru, en with ordered checklists and guidance fields', () => {
  const requiredScenarios: EmergencyScenarioId[] = [
    'card-cvv',
    'money-transferred',
    'sms-1414',
    'suspicious-apk',
    'personal-docs',
    'account-compromised',
    'suspicious-incoming',
  ];
  for (const lang of ['kz', 'ru', 'en'] as const) {
    for (const scId of requiredScenarios) {
      const scenario = MODULE_TRANSLATIONS[lang].emergency.scenarios[scId];
      assert.ok(scenario.label.length > 0);
      assert.ok(scenario.steps.length >= 3);
      assert.ok(scenario.doNotDo.length >= 2);
      assert.ok(scenario.officialChannel.length > 10);
      assert.ok(scenario.preserveEvidence.length >= 2);
    }
  }
});

test('Simulator contains 4 scenarios with 0..100 score range', () => {
  assert.equal(SIMULATOR_SCENARIOS.length, 4);
  const maxTotal = SIMULATOR_SCENARIOS.reduce(
    (sum, s) => sum + Math.max(...s.choices.map((c) => c.points)),
    0
  );
  assert.equal(maxTotal, 100);
});

test('exportEvidenceBundleJson separates raw user evidence from AI observations', () => {
  const jsonStr = exportEvidenceBundleJson([
    {
      id: 'EV-TEST-1',
      createdAt: '2026-12-02T10:00:00.000Z',
      category: 'URL_PHISHING',
      title: 'Suspicious URL check',
      rawTranscript: 'https://kaspi-kz-bonus.invalid/claim',
      suspiciousUrls: ['https://kaspi-kz-bonus.invalid/claim'],
      contactsOrUsernames: ['@scam_drop'],
      aiObservations: {
        module: 'Before You Click',
        heuristicScore: 84,
        verdict: 'critical',
        indicators: ['Brand lookalike'],
        disclaimer: 'Preliminary heuristic observation only',
      },
      completedActions: ['Did not click'],
    },
  ]);

  const parsed = JSON.parse(jsonStr);
  assert.equal(parsed.schema, 'taza-shot-evidence-v1');
  assert.equal(parsed.recordCount, 1);
  assert.equal(
    parsed.records[0].rawUserEvidence.rawTranscript,
    'https://kaspi-kz-bonus.invalid/claim'
  );
  assert.equal(parsed.records[0].aiHeuristicObservations.heuristicScore, 84);
});

test('wipeLocalSession clears all app-managed sessionStorage keys and resets state cleanly', () => {
  const store = new Map<string, string>();
  Object.values(STORAGE_KEYS).forEach((k) => store.set(k, '{"dummy":true}'));

  const prevWindow = (globalThis as unknown as { window?: unknown }).window;
  (globalThis as unknown as { window: unknown }).window = {
    sessionStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
  };

  try {
    const reset = wipeLocalSession([], []);
    assert.equal(store.size, 0);
    assert.equal(reset.evidence.length, 0);
    assert.equal(reset.history.length, 0);
    assert.equal(reset.profile.alias, createDefaultStudentProfile().alias);
  } finally {
    (globalThis as unknown as { window?: unknown }).window = prevWindow;
  }
});

test('Radar markers and forecast datasets identify all static items as demo', () => {
  assert.ok(RADAR_INITIAL_MARKERS.every((m) => m.provenance === 'DEMO'));
  assert.ok(FORECAST_DATASETS.every((d) => d.provenance === 'DEMO'));
});

test('loadSessionValue recovers from corrupted JSON and invalid types, and saveSessionValue reports quota/unavailable failures', () => {
  assert.deepEqual(
    saveSessionValue(STORAGE_KEYS.profile, createDefaultStudentProfile()),
    { ok: false, error: 'storage_unavailable' }
  );

  const store = new Map<string, string>();
  store.set(STORAGE_KEYS.profile, '{broken json');
  store.set(STORAGE_KEYS.history, '{"v":2,"data":"not-an-array"}');

  const prevWindow = (globalThis as unknown as { window?: unknown }).window;
  (globalThis as unknown as { window: unknown }).window = {
    sessionStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: (k: string) => store.delete(k),
    },
  };

  try {
    const recoveredProfile = loadSessionValue(
      STORAGE_KEYS.profile,
      createDefaultStudentProfile(),
      normalizeStudentProfile
    );
    assert.equal(recoveredProfile.alias, createDefaultStudentProfile().alias);

    const recoveredHistory = loadSessionValue(STORAGE_KEYS.history, []);
    assert.deepEqual(recoveredHistory, []);

    const writeErr = saveSessionValue(STORAGE_KEYS.history, []);
    assert.deepEqual(writeErr, { ok: false, error: 'quota_exceeded' });
  } finally {
    (globalThis as unknown as { window?: unknown }).window = prevWindow;
  }
});

test('normalizeIncidentsList migrates legacy v1 incidents and addEvidenceRecordUnique deduplicates duplicates', () => {
  const migrated = normalizeIncidentsList([
    {
      id: 'INC-LEGACY-1',
      createdAt: '2026-12-01T10:00:00.000Z',
      scenarioId: 'card-cvv',
      title: { kz: 'KZ', ru: 'RU', en: 'EN' },
      completedActionIds: ['c1'],
      notes: 'Legacy note',
    },
  ]);

  assert.equal(migrated.length, 1);
  assert.equal(migrated[0].status, 'USER_ACTION_COMPLETED');
  assert.equal(migrated[0].sourceModule, 'emergency');
  assert.deepEqual(migrated[0].linkedEvidenceIds, []);

  const first = addEvidenceRecordUnique([], {
    category: 'CARD_MULE',
    title: 'Kaspi Alert',
    rawTranscript: 'Аренда Kaspi Gold за 50 000 ₸',
    suspiciousUrls: [],
    contactsOrUsernames: [],
    aiObservations: null,
    completedActions: [],
  });
  assert.equal(first.inserted, true);

  const dup = addEvidenceRecordUnique(first.records, {
    category: 'CARD_MULE',
    title: 'Kaspi Alert',
    rawTranscript: 'Аренда   Kaspi Gold за 50 000 ₸',
    suspiciousUrls: [],
    contactsOrUsernames: [],
    aiObservations: null,
    completedActions: [],
  });
  assert.equal(dup.inserted, false);
  assert.equal(dup.records.length, 1);
});

test('exportVerifiedEvidenceBundleJson computes matching SHA-256 digests and applies PII masking when requested', async () => {
  const sampleRecord = {
    id: 'EV-HASH-1',
    createdAt: '2026-12-02T12:00:00.000Z',
    category: 'CARD_MULE' as const,
    title: 'Kaspi Dropper Evidence',
    rawTranscript: 'ИИН 991332001234 и карта 0000 0000 0000 0001',
    suspiciousUrls: [],
    contactsOrUsernames: ['@dropper_test'],
    aiObservations: null,
    completedActions: [],
  };

  const sampleIncident: IncidentRecord = {
    id: 'INC-HASH-1',
    createdAt: '2026-12-02T12:01:00.000Z',
    updatedAt: '2026-12-02T12:01:00.000Z',
    scenarioId: 'card-cvv',
    sourceModule: 'scanner',
    status: 'ACTION_REQUIRED',
    title: { kz: 'Test', ru: 'Тест', en: 'Test' },
    completedActionIds: [],
    linkedEvidenceIds: ['EV-HASH-1'],
    linkedObservations: [],
    notes: 'Телефон +7 799 000 00 00',
  };

  const maskedBundle = await exportVerifiedEvidenceBundleJson([sampleRecord], {
    maskSensitivePii: true,
    incidents: [sampleIncident],
  });
  const parsedMasked = JSON.parse(maskedBundle.json);

  assert.equal(parsedMasked.piiMaskingAppliedInRawField, true);
  assert.equal(parsedMasked.containsUnmaskedSensitivePii, false);
  assert.ok(!parsedMasked.records[0].rawUserEvidence.rawTranscript.includes('991332001234'));
  assert.ok(!parsedMasked.incidents[0].notes.includes('+7 799 000 00 00'));
  assert.equal(maskedBundle.fileSha256, await computeSha256Hex(maskedBundle.json));

  // Verify canonical core hash matches integrity.canonicalCoreSha256
  const { integrity: _omitted, ...reconstructedCore } = parsedMasked;
  assert.equal(
    parsedMasked.integrity.canonicalCoreSha256,
    await computeSha256Hex(JSON.stringify(reconstructedCore))
  );
  assert.ok(typeof parsedMasked.integrity.exportedAt === 'string');

  // Verify two separate exports of identical data produce deterministic coreSha256
  await new Promise((r) => setTimeout(r, 15));
  const repeatBundle = await exportVerifiedEvidenceBundleJson([sampleRecord], {
    maskSensitivePii: true,
    incidents: [sampleIncident],
  });
  assert.equal(repeatBundle.coreSha256, maskedBundle.coreSha256);

  // Retained metadata affects the digest. Omitted fields do not.
  const modifiedBundle = await exportVerifiedEvidenceBundleJson(
    [{ ...sampleRecord, category: 'P2P_LAUNDERING' }],
    { maskSensitivePii: true, incidents: [sampleIncident] }
  );
  assert.notEqual(modifiedBundle.coreSha256, maskedBundle.coreSha256);
  const omittedChange = await exportVerifiedEvidenceBundleJson(
    [{ ...sampleRecord, title: 'Private title changed' }],
    { maskSensitivePii: true, incidents: [sampleIncident] }
  );
  assert.equal(omittedChange.coreSha256, maskedBundle.coreSha256);
  assert.notEqual(modifiedBundle.fileSha256, maskedBundle.fileSha256);

  const unmaskedBundle = await exportVerifiedEvidenceBundleJson([sampleRecord], {
    maskSensitivePii: false,
  });
  const parsedUnmasked = JSON.parse(unmaskedBundle.json);
  assert.equal(parsedUnmasked.containsUnmaskedSensitivePii, true);
  assert.ok(parsedUnmasked.records[0].rawUserEvidence.rawTranscript.includes('991332001234'));
  assert.ok('rawUserEvidence' in parsedUnmasked.records[0]);
  assert.ok('aiHeuristicObservations' in parsedUnmasked.records[0]);
});


