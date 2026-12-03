import assert from 'node:assert/strict';
import test from 'node:test';
import type { EvidenceRecord, IncidentRecord } from '../types.ts';
import { exportEvidenceBundleJson, exportVerifiedEvidenceBundleJson } from './storageManager.ts';

test('masked export excludes identifying evidence, incidents, nested observations and screenshots', async () => {
  const identifiers = {
    title: 'IDENTIFYING-TITLE',
    contact: 'stage-test@example.invalid',
    parameter: 'PRIVATE%2BURL%2BVALUE',
    path: 'PRIVATE-PROFILE-PATH',
    note: 'PRIVATE-INCIDENT-NOTE',
    transcript: 'PRIVATE-UNSTRUCTURED-NAME',
    nested: 'NESTED-PRIVATE-OBJECT',
    filename: 'PRIVATE-FILENAME.png',
    image: 'data:image/png;base64,VEVTVF9QUklWQVRFX0JZVEVT',
    indicator: 'PRIVATE-ANALYTICS-INDICATOR',
    observation: 'PRIVATE-LINKED-OBSERVATION',
    disclaimer: 'PRIVATE-OBSERVATION-DISCLAIMER',
    module: 'PRIVATE-OBSERVATION-MODULE',
    action: 'PRIVATE-FREE-TEXT-ACTION',
    id: 'PRIVATE-RECORD-ID',
    fingerprint: 'PRIVATE-RAW-FINGERPRINT',
    unknownLink: 'PRIVATE-UNKNOWN-LINK',
  };
  const observations = {
    module: identifiers.module,
    heuristicScore: 68,
    verdict: 'warning' as const,
    indicators: [identifiers.indicator],
    disclaimer: identifiers.disclaimer,
    nested: { user: [{ display: identifiers.nested }] },
  };
  const record: EvidenceRecord = {
    id: identifiers.id,
    createdAt: identifiers.nested,
    title: identifiers.title,
    fingerprint: identifiers.fingerprint,
    category: 'SUSPICIOUS',
    rawTranscript: identifiers.transcript,
    suspiciousUrls: [`https://example.invalid/${identifiers.path}?key=${identifiers.parameter}`],
    contactsOrUsernames: [identifiers.contact],
    screenshotDataUrl: identifiers.image,
    screenshotName: identifiers.filename,
    aiObservations: observations,
    completedActions: [identifiers.action],
  };
  const title = { kz: identifiers.title, ru: identifiers.title, en: identifiers.title, extra: { name: identifiers.nested } };
  const incident: IncidentRecord = {
    id: identifiers.nested,
    createdAt: identifiers.nested,
    scenarioId: 'card-cvv',
    status: 'REVIEWING',
    title,
    notes: identifiers.note,
    completedActionIds: [identifiers.action],
    linkedEvidenceIds: [record.id, identifiers.unknownLink],
    linkedObservations: [identifiers.observation],
  };

  const options = { maskSensitivePii: true, incidents: [incident] };
  for (const json of [
    exportEvidenceBundleJson([record], options),
    (await exportVerifiedEvidenceBundleJson([record], options)).json,
  ]) {
    for (const value of Object.values(identifiers)) {
      assert.ok(!json.includes(value), `Masked output leaked ${value}`);
    }
    const data = JSON.parse(json);
    assert.equal(data.privacyMode, 'metadata-only');
    assert.deepEqual(data.records[0].rawUserEvidence, {
      rawTranscript: '[OMITTED]',
      suspiciousUrls: [],
      contactsOrUsernames: [],
      screenshotAttached: true,
      screenshotIncluded: false,
    });
    assert.deepEqual(data.records[0].aiHeuristicObservations, { heuristicScore: 68, verdict: 'warning' });
    assert.deepEqual(data.incidents[0].linkedEvidenceIds, [data.records[0].id]);
  }

  const raw = JSON.parse(exportEvidenceBundleJson([record], { incidents: [incident] }));
  assert.equal(raw.records[0].rawUserEvidence.screenshotName, identifiers.filename);
  assert.equal(raw.incidents[0].notes, identifiers.note);
  assert.equal(raw.containsUnmaskedSensitivePii, true);
});
