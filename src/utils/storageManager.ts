import type {
  AnonymousMarker,
  EmergencyScenarioId,
  EvidenceRecord,
  FieldTestEntry,
  IncidentRecord,
  IncidentStatus,
  Language,
  ScanHistoryEntry,
  StorageWriteResult,
  StudentProfile,
  ThreatCategory,
  VerdictLevel,
} from '../types.ts';
import { scrubPii } from './forensicEngine.ts';

export const STORAGE_SCHEMA_VERSION = 2;

export const STORAGE_LIMITS = {
  maxHistory: 40,
  maxEvidence: 25,
  maxIncidents: 30,
  maxMarkers: 60,
  maxFieldTests: 80,
  maxScreenshotChars: 350_000,
} as const;

export const STORAGE_KEYS = {
  profile: 'taza_shot_session_profile_v1',
  history: 'taza_shot_session_history_v1',
  evidence: 'taza_shot_session_evidence_v1',
  incidents: 'taza_shot_session_incidents_v1',
  markers: 'taza_shot_session_markers_v1',
  fieldTests: 'taza_shot_session_field_tests_v1',
  readinessScore: 'taza_shot_session_readiness_v1',
} as const;

const VALID_SCENARIOS = new Set<EmergencyScenarioId>([
  'card-cvv',
  'money-transferred',
  'sms-1414',
  'suspicious-apk',
  'personal-docs',
  'account-compromised',
  'suspicious-incoming',
]);

const VALID_INCIDENT_STATUSES = new Set<IncidentStatus>([
  'NEW',
  'REVIEWING',
  'ACTION_REQUIRED',
  'USER_ACTION_COMPLETED',
  'CLOSED',
]);

const VALID_VERDICTS = new Set<VerdictLevel>(['critical', 'warning', 'insufficient_data', 'safe']);

const VALID_CATEGORIES = new Set<ThreatCategory>([
  'CARD_MULE',
  'P2P_LAUNDERING',
  'VISHING_DEEPFAKE',
  'URL_PHISHING',
  'JOB_RECRUITMENT',
  'SUSPICIOUS',
  'INSUFFICIENT_DATA',
  'SAFE',
]);

export function createDefaultStudentProfile(): StudentProfile {
  return {
    alias: 'Student Demo (AUES)',
    university: 'Energo University (АУЭС / АЭжБУ)',
    faculty: 'ИИТ и ИБ',
    rank: {
      kz: 'Бастапқы қорғаушы',
      ru: 'Базовый защитник',
      en: 'Junior Defender',
    },
    demoPassLabel: 'DEMO PASS — NOT AN OFFICIAL UNIVERSITY ID',
    dormOnboardingCompleted: false,
    readinessScore: null,
    posture: {
      egovStopCredit: false,
      twoFactorAuth: true,
      bankLimitsConfigured: false,
      accountPasswordsUpdated: false,
      devicePermissionsAudited: false,
    },
  };
}

function getSafeSessionStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function sanitizeTrilingualRecord(
  val: unknown,
  fallback: Record<Language, string>
): Record<Language, string> {
  if (!isPlainRecord(val)) return { ...fallback };
  return {
    kz: typeof val.kz === 'string' && val.kz.trim() ? val.kz : fallback.kz,
    ru: typeof val.ru === 'string' && val.ru.trim() ? val.ru : fallback.ru,
    en: typeof val.en === 'string' && val.en.trim() ? val.en : fallback.en,
  };
}

export function normalizeStudentProfile(raw: unknown): StudentProfile {
  const def = createDefaultStudentProfile();
  if (!isPlainRecord(raw)) return def;

  const postureRaw = isPlainRecord(raw.posture) ? raw.posture : {};
  return {
    alias:
      typeof raw.alias === 'string' && raw.alias.trim()
        ? raw.alias.slice(0, 80)
        : def.alias,
    university:
      typeof raw.university === 'string' && raw.university.trim()
        ? raw.university.slice(0, 120)
        : def.university,
    faculty:
      typeof raw.faculty === 'string' && raw.faculty.trim()
        ? raw.faculty.slice(0, 120)
        : def.faculty,
    rank: sanitizeTrilingualRecord(raw.rank, def.rank),
    demoPassLabel:
      typeof raw.demoPassLabel === 'string' && raw.demoPassLabel.trim()
        ? raw.demoPassLabel
        : def.demoPassLabel,
    dormOnboardingCompleted: Boolean(raw.dormOnboardingCompleted),
    readinessScore:
      typeof raw.readinessScore === 'number' &&
      Number.isFinite(raw.readinessScore) &&
      raw.readinessScore >= 0 &&
      raw.readinessScore <= 100
        ? Math.round(raw.readinessScore)
        : null,
    posture: {
      egovStopCredit: Boolean(postureRaw.egovStopCredit),
      twoFactorAuth:
        typeof postureRaw.twoFactorAuth === 'boolean'
          ? postureRaw.twoFactorAuth
          : def.posture.twoFactorAuth,
      bankLimitsConfigured: Boolean(postureRaw.bankLimitsConfigured),
      accountPasswordsUpdated: Boolean(postureRaw.accountPasswordsUpdated),
      devicePermissionsAudited: Boolean(postureRaw.devicePermissionsAudited),
    },
  };
}

export function normalizeHistoryList(raw: unknown): ScanHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const validModules = new Set(['scanner', 'before-click', 'job-truth', 'emergency']);
  const out: ScanHistoryEntry[] = [];
  for (const item of raw) {
    if (!isPlainRecord(item)) continue;
    if (typeof item.id !== 'string' || typeof item.preview !== 'string') continue;
    const mod = validModules.has(String(item.module))
      ? (item.module as ScanHistoryEntry['module'])
      : 'scanner';
    const verdict = VALID_VERDICTS.has(item.verdict as VerdictLevel)
      ? (item.verdict as VerdictLevel)
      : 'warning';
    const cat =
      VALID_CATEGORIES.has(item.category as ThreatCategory) ||
      VALID_SCENARIOS.has(item.category as EmergencyScenarioId)
        ? (item.category as ScanHistoryEntry['category'])
        : 'SUSPICIOUS';
    out.push({
      id: item.id,
      timestamp: typeof item.timestamp === 'string' ? item.timestamp : '00:00',
      module: mod,
      category: cat,
      score:
        typeof item.score === 'number' && Number.isFinite(item.score)
          ? Math.max(0, Math.min(100, Math.round(item.score)))
          : 0,
      verdict,
      preview: item.preview.slice(0, 180),
      actionTaken: typeof item.actionTaken === 'string' ? item.actionTaken.slice(0, 180) : '',
    });
    if (out.length >= STORAGE_LIMITS.maxHistory) break;
  }
  return out;
}

export function computeEvidenceFingerprint(
  record: Pick<EvidenceRecord, 'category' | 'title' | 'rawTranscript' | 'suspiciousUrls'>
): string {
  const normalized = [
    String(record.category),
    record.title.trim().toLowerCase(),
    record.rawTranscript.trim().replace(/\s+/g, ' ').toLowerCase(),
    record.suspiciousUrls.join(',').toLowerCase(),
  ].join('|');
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `FP-${(hash >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

export function normalizeEvidenceList(raw: unknown): EvidenceRecord[] {
  if (!Array.isArray(raw)) return [];
  const out: EvidenceRecord[] = [];
  const seenFingerprints = new Set<string>();

  for (const item of raw) {
    if (!isPlainRecord(item)) continue;
    if (typeof item.id !== 'string' || typeof item.rawTranscript !== 'string') continue;
    const cat =
      VALID_CATEGORIES.has(item.category as ThreatCategory) ||
      VALID_SCENARIOS.has(item.category as EmergencyScenarioId)
        ? (item.category as EvidenceRecord['category'])
        : 'SUSPICIOUS';
    const title = typeof item.title === 'string' && item.title.trim() ? item.title : 'Evidence';
    const suspiciousUrls = Array.isArray(item.suspiciousUrls)
      ? item.suspiciousUrls.filter((u): u is string => typeof u === 'string').slice(0, 20)
      : [];
    const contactsOrUsernames = Array.isArray(item.contactsOrUsernames)
      ? item.contactsOrUsernames.filter((c): c is string => typeof c === 'string').slice(0, 20)
      : [];
    const completedActions = Array.isArray(item.completedActions)
      ? item.completedActions.filter((a): a is string => typeof a === 'string').slice(0, 30)
      : [];
    const screenshotDataUrl =
      typeof item.screenshotDataUrl === 'string' &&
      item.screenshotDataUrl.startsWith('data:image/') &&
      item.screenshotDataUrl.length <= STORAGE_LIMITS.maxScreenshotChars
        ? item.screenshotDataUrl
        : undefined;

    let aiObservations: EvidenceRecord['aiObservations'] = null;
    if (isPlainRecord(item.aiObservations)) {
      aiObservations = {
        module:
          typeof item.aiObservations.module === 'string'
            ? item.aiObservations.module
            : 'Scanner',
        heuristicScore:
          typeof item.aiObservations.heuristicScore === 'number' &&
          Number.isFinite(item.aiObservations.heuristicScore)
            ? Math.max(0, Math.min(100, Math.round(item.aiObservations.heuristicScore)))
            : 0,
        verdict: VALID_VERDICTS.has(item.aiObservations.verdict as VerdictLevel)
          ? (item.aiObservations.verdict as VerdictLevel)
          : 'warning',
        indicators: Array.isArray(item.aiObservations.indicators)
          ? item.aiObservations.indicators.filter((i): i is string => typeof i === 'string')
          : [],
        disclaimer:
          typeof item.aiObservations.disclaimer === 'string'
            ? item.aiObservations.disclaimer
            : '',
      };
    }

    const fingerprint =
      typeof item.fingerprint === 'string' && item.fingerprint.trim()
        ? item.fingerprint
        : computeEvidenceFingerprint({
            category: cat,
            title,
            rawTranscript: item.rawTranscript,
            suspiciousUrls,
          });

    if (seenFingerprints.has(fingerprint)) continue;
    seenFingerprints.add(fingerprint);

    out.push({
      id: item.id,
      createdAt:
        typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      fingerprint,
      category: cat,
      title,
      rawTranscript: item.rawTranscript,
      suspiciousUrls,
      contactsOrUsernames,
      screenshotDataUrl,
      screenshotName:
        typeof item.screenshotName === 'string' ? item.screenshotName : undefined,
      aiObservations,
      completedActions,
    });

    if (out.length >= STORAGE_LIMITS.maxEvidence) break;
  }

  return out;
}

export function normalizeIncidentsList(raw: unknown): IncidentRecord[] {
  if (!Array.isArray(raw)) return [];
  const out: IncidentRecord[] = [];
  const validSourceModules = new Set(['scanner', 'before-click', 'job-truth', 'emergency']);

  for (const item of raw) {
    if (!isPlainRecord(item) || typeof item.id !== 'string') continue;
    const scenarioId = VALID_SCENARIOS.has(item.scenarioId as EmergencyScenarioId)
      ? (item.scenarioId as EmergencyScenarioId)
      : 'card-cvv';

    const completedActionIds = Array.isArray(item.completedActionIds)
      ? item.completedActionIds.filter((s): s is string => typeof s === 'string')
      : [];

    // Backward-compatible v1 -> v2 migration for status & links
    let status: IncidentStatus = VALID_INCIDENT_STATUSES.has(item.status as IncidentStatus)
      ? (item.status as IncidentStatus)
      : completedActionIds.length > 0
      ? 'USER_ACTION_COMPLETED'
      : 'ACTION_REQUIRED';

    if (!VALID_INCIDENT_STATUSES.has(status)) {
      status = 'NEW';
    }

    const sourceModule = validSourceModules.has(String(item.sourceModule))
      ? (item.sourceModule as IncidentRecord['sourceModule'])
      : 'emergency';

    const fallbackTitle: Record<Language, string> = {
      kz: `Оқиға (${scenarioId})`,
      ru: `Инцидент (${scenarioId})`,
      en: `Incident (${scenarioId})`,
    };

    out.push({
      id: item.id,
      createdAt:
        typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      updatedAt:
        typeof item.updatedAt === 'string'
          ? item.updatedAt
          : typeof item.createdAt === 'string'
          ? item.createdAt
          : new Date().toISOString(),
      scenarioId,
      sourceModule,
      status,
      title: sanitizeTrilingualRecord(item.title, fallbackTitle),
      completedActionIds,
      linkedEvidenceIds: Array.isArray(item.linkedEvidenceIds)
        ? item.linkedEvidenceIds.filter((s): s is string => typeof s === 'string')
        : [],
      linkedObservations: Array.isArray(item.linkedObservations)
        ? item.linkedObservations.filter((s): s is string => typeof s === 'string')
        : [],
      notes: typeof item.notes === 'string' ? item.notes : '',
    });

    if (out.length >= STORAGE_LIMITS.maxIncidents) break;
  }

  return out;
}

export function normalizeMarkersList(
  raw: unknown,
  fallback: AnonymousMarker[]
): AnonymousMarker[] {
  if (!Array.isArray(raw)) return [...fallback];
  const out: AnonymousMarker[] = [];
  for (const item of raw) {
    if (!isPlainRecord(item) || typeof item.id !== 'string') continue;
    const cat = VALID_CATEGORIES.has(item.category as ThreatCategory)
      ? (item.category as ThreatCategory)
      : 'SUSPICIOUS';
    out.push({
      id: item.id,
      timestamp: typeof item.timestamp === 'string' ? item.timestamp : '00:00',
      faculty: typeof item.faculty === 'string' ? item.faculty : 'AUES',
      category: cat,
      score:
        typeof item.score === 'number' && Number.isFinite(item.score)
          ? Math.max(0, Math.min(100, Math.round(item.score)))
          : 50,
      channel:
        item.channel === 'text' ||
        item.channel === 'screenshot' ||
        item.channel === 'audio' ||
        item.channel === 'radar' ||
        item.channel === 'url'
          ? item.channel
          : 'text',
      provenance:
        item.provenance === 'DEMO' ||
        item.provenance === 'REPORTED' ||
        item.provenance === 'VERIFIED'
          ? item.provenance
          : 'DEMO',
    });
    if (out.length >= STORAGE_LIMITS.maxMarkers) break;
  }
  return out.length > 0 ? out : [...fallback];
}

export function normalizeFieldTestsList(
  raw: unknown,
  fallback: FieldTestEntry[]
): FieldTestEntry[] {
  if (!Array.isArray(raw)) return [...fallback];
  const out: FieldTestEntry[] = [];
  for (const item of raw) {
    if (!isPlainRecord(item) || typeof item.id !== 'string') continue;
    if (typeof item.studentAlias !== 'string') continue;
    out.push({
      id: item.id,
      studentAlias: item.studentAlias,
      faculty: typeof item.faculty === 'string' ? item.faculty : 'ИИТ и ИБ',
      triggerCase: typeof item.triggerCase === 'string' ? item.triggerCase : 'Kaspi Gold',
      recognizedBeforeAi: Boolean(item.recognizedBeforeAi),
      understoodAfterAi: Boolean(item.understoodAfterAi),
      testedAt: typeof item.testedAt === 'string' ? item.testedAt : '2026-12-02',
    });
    if (out.length >= STORAGE_LIMITS.maxFieldTests) break;
  }
  return out;
}

export function loadSessionValue<T>(
  key: string,
  fallback: T,
  validator?: (raw: unknown) => T
): T {
  const storage = getSafeSessionStorage();
  if (!storage) return fallback;
  try {
    const rawStr = storage.getItem(key);
    if (!rawStr) return fallback;
    const parsed: unknown = JSON.parse(rawStr);

    // Unwrap versioned envelope { v: number, data: unknown } or accept legacy raw value
    const unwrapped =
      isPlainRecord(parsed) &&
      typeof parsed.v === 'number' &&
      'data' in parsed
        ? parsed.data
        : parsed;

    if (validator) {
      return validator(unwrapped);
    }

    // Minimal structural guard even when no custom validator passed
    if (Array.isArray(fallback) && !Array.isArray(unwrapped)) {
      return fallback;
    }
    if (isPlainRecord(fallback) && !isPlainRecord(unwrapped)) {
      return fallback;
    }
    return unwrapped as T;
  } catch {
    return fallback;
  }
}

export function saveSessionValue<T>(key: string, value: T): StorageWriteResult {
  const storage = getSafeSessionStorage();
  if (!storage) {
    return { ok: false, error: 'storage_unavailable' };
  }
  try {
    const envelope = JSON.stringify({
      v: STORAGE_SCHEMA_VERSION,
      data: value,
    });
    storage.setItem(key, envelope);
    return { ok: true };
  } catch {
    return { ok: false, error: 'quota_exceeded' };
  }
}

export function addEvidenceRecordUnique(
  prev: EvidenceRecord[],
  candidate: Omit<EvidenceRecord, 'id' | 'createdAt'>,
  maxItems: number = STORAGE_LIMITS.maxEvidence
): { records: EvidenceRecord[]; inserted: boolean; record: EvidenceRecord } {
  const fingerprint =
    candidate.fingerprint ||
    computeEvidenceFingerprint({
      category: candidate.category,
      title: candidate.title,
      rawTranscript: candidate.rawTranscript,
      suspiciousUrls: candidate.suspiciousUrls,
    });

  const existing = prev.find((r) => r.fingerprint === fingerprint);
  if (existing) {
    return { records: prev, inserted: false, record: existing };
  }

  const created: EvidenceRecord = {
    ...candidate,
    fingerprint,
    id: `EV-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 90 + 10)}`,
    createdAt: new Date().toISOString(),
  };

  return {
    records: [created, ...prev].slice(0, maxItems),
    inserted: true,
    record: created,
  };
}

export function addOrMergeIncidentRecord(
  prev: IncidentRecord[],
  candidate: IncidentRecord,
  maxItems: number = STORAGE_LIMITS.maxIncidents
): IncidentRecord[] {
  const existingIdx = prev.findIndex((i) => i.id === candidate.id);
  if (existingIdx >= 0) {
    const updated = [...prev];
    updated[existingIdx] = candidate;
    return updated;
  }
  return [candidate, ...prev].slice(0, maxItems);
}

export interface WipedSessionSnapshot {
  profile: StudentProfile;
  history: ScanHistoryEntry[];
  evidence: EvidenceRecord[];
  incidents: IncidentRecord[];
  markers: AnonymousMarker[];
  fieldTests: FieldTestEntry[];
  readinessScore: number | null;
}

/**
 * Clears all application-managed session data, evidence, history, and profile state.
 * Note: Cannot guarantee deletion of external browser backups, OS screenshots, or previously downloaded files.
 */
export function wipeLocalSession(
  initialMarkers: AnonymousMarker[],
  initialFieldTests: FieldTestEntry[]
): WipedSessionSnapshot {
  const storage = getSafeSessionStorage();
  if (storage) {
    for (const key of Object.values(STORAGE_KEYS)) {
      try {
        storage.removeItem(key);
      } catch {
        // Ignore storage removal errors
      }
    }
  }

  return {
    profile: createDefaultStudentProfile(),
    history: [],
    evidence: [],
    incidents: [],
    markers: [...initialMarkers],
    fieldTests: [...initialFieldTests],
    readinessScore: null,
  };
}

export interface SensitivitySummary {
  containsSensitivePii: boolean;
  iinCount: number;
  cardCount: number;
  phoneCount: number;
  credentialHints: number;
}

export function inspectSensitiveDataInEvidence(
  records: EvidenceRecord[]
): SensitivitySummary {
  let iinCount = 0;
  let cardCount = 0;
  let phoneCount = 0;
  let credentialHints = 0;

  for (const rec of records) {
    const pii = scrubPii(rec.rawTranscript, 'en');
    iinCount += pii.iinCount;
    cardCount += pii.cardCount;
    phoneCount += pii.phoneCount;
    if (/(?:\bcvv\b|\bcvc\b|парол[ьи]|password|pin[-\s]?код|\b1414\b)/i.test(rec.rawTranscript)) {
      credentialHints += 1;
    }
  }

  return {
    containsSensitivePii:
      iinCount + cardCount + phoneCount + credentialHints > 0,
    iinCount,
    cardCount,
    phoneCount,
    credentialHints,
  };
}

// Pure-TypeScript SHA-256 fallback (RFC 6234) when WebCrypto subtle is unavailable
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256SyncBytes(input: Uint8Array): string {
  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const bitLen = input.length * 8;
  const padLen = ((input.length + 9 + 63) >> 6) << 6;
  const padded = new Uint8Array(padLen);
  padded.set(input);
  padded[input.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(padLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  for (let offset = 0; offset < padLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 =
        ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^
        ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^
        (w[i - 15] >>> 3);
      const s1 =
        ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^
        ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^
        (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i += 1) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const temp1 = (hh + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hh) >>> 0;
  }

  return Array.from(h)
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

export async function computeSha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  try {
    if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
      const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fall back to deterministic pure-TS SHA-256
  }
  return sha256SyncBytes(bytes);
}

// Free text, URLs and attachments can contain identifiers in arbitrary formats.
// Build masked exports from an allowlist instead of attempting to redact arbitrary objects.
function buildMaskedEvidenceRecords(records: EvidenceRecord[], incidents: IncidentRecord[]) {
  const recordIds = new Map(records.map((record, index) => [record.id, `evidence-${index + 1}`]));
  return {
    records: records.map((record, index) => {
      const observation = record.aiObservations;
      return {
        id: `evidence-${index + 1}`,
        category: VALID_CATEGORIES.has(record.category as ThreatCategory)
          || VALID_SCENARIOS.has(record.category as EmergencyScenarioId)
          ? record.category : 'SUSPICIOUS',
        title: '[OMITTED]',
        rawUserEvidence: {
          rawTranscript: '[OMITTED]',
          suspiciousUrls: [],
          contactsOrUsernames: [],
          screenshotAttached: Boolean(record.screenshotDataUrl),
          screenshotIncluded: false,
        },
        aiHeuristicObservations: observation && Number.isFinite(observation.heuristicScore)
          && VALID_VERDICTS.has(observation.verdict)
          ? { heuristicScore: Math.max(0, Math.min(100, observation.heuristicScore)), verdict: observation.verdict }
          : null,
      };
    }),
    incidents: incidents.map((incident, index) => ({
      id: `incident-${index + 1}`,
      scenarioId: VALID_SCENARIOS.has(incident.scenarioId) ? incident.scenarioId : null,
      status: VALID_INCIDENT_STATUSES.has(incident.status) ? incident.status : null,
      linkedEvidenceIds: (Array.isArray(incident.linkedEvidenceIds) ? incident.linkedEvidenceIds : [])
        .map((id) => recordIds.get(id))
        .filter((id): id is string => id !== undefined),
      notes: '[OMITTED]',
    })),
  };
}

export function buildEvidenceExportPayload(
  records: EvidenceRecord[],
  options?: { maskSensitivePii?: boolean; incidents?: IncidentRecord[] }
) {
  const maskPii = Boolean(options?.maskSensitivePii);
  const incidents = options?.incidents ?? [];
  const metadata = {
    schema: 'taza-shot-evidence-v1',
    version: 2,
    piiMaskingAppliedInRawField: maskPii,
    containsUnmaskedSensitivePii: !maskPii && (records.length > 0 || incidents.length > 0),
    privacyMode: maskPii ? 'metadata-only' : 'raw',
    disclaimer:
      'AI / heuristic observations included in this bundle are preliminary educational indicators and are NOT independently verified forensic findings.',
    recordCount: records.length,
    incidentsCount: incidents.length,
  };
  if (maskPii) return { ...metadata, ...buildMaskedEvidenceRecords(records, incidents) };

  return {
    ...metadata,
    incidents: incidents.map((inc) => ({
      id: inc.id,
      createdAt: inc.createdAt,
      updatedAt: inc.updatedAt ?? inc.createdAt,
      scenarioId: inc.scenarioId,
      sourceModule: inc.sourceModule ?? 'emergency',
      status: inc.status,
      statusNote:
        'User-selected local tracking status only; does NOT indicate official law enforcement or bank resolution.',
      title: inc.title,
      completedActionIds: inc.completedActionIds,
      linkedEvidenceIds: inc.linkedEvidenceIds,
      linkedObservations: inc.linkedObservations,
      notes: inc.notes,
    })),
    records: records.map((rec) => {
      const scrubbed = scrubPii(rec.rawTranscript, 'en');
      return {
        id: rec.id,
        createdAt: rec.createdAt,
        fingerprint: rec.fingerprint ?? computeEvidenceFingerprint(rec),
        category: rec.category,
        title: rec.title,
        rawUserEvidence: {
          rawTranscript: rec.rawTranscript,
          suspiciousUrls: rec.suspiciousUrls,
          contactsOrUsernames: rec.contactsOrUsernames,
          screenshotAttached: Boolean(rec.screenshotDataUrl),
          screenshotName: rec.screenshotName ?? null,
        },
        safeDisplayRepresentation: {
          maskedPreview: scrubbed.sanitizedText,
          maskedPiiCount: scrubbed.maskedCount,
          iinCount: scrubbed.iinCount,
          cardCount: scrubbed.cardCount,
          phoneCount: scrubbed.phoneCount,
        },
        completedSecurityActions: rec.completedActions,
        aiHeuristicObservations: rec.aiObservations,
      };
    }),
  };
}

export function exportEvidenceBundleJson(
  records: EvidenceRecord[],
  options?: { maskSensitivePii?: boolean; incidents?: IncidentRecord[] }
): string {
  const core = buildEvidenceExportPayload(records, options);
  const canonicalJson = JSON.stringify(core);
  const sha256 = sha256SyncBytes(new TextEncoder().encode(canonicalJson));
  const payload = {
    ...core,
    integrity: {
      algorithm: 'SHA-256',
      exportedAt: new Date().toISOString(),
      canonicalCoreSha256: sha256,
      hashedFields: [
        'schema',
        'version',
        'piiMaskingAppliedInRawField',
        'containsUnmaskedSensitivePii',
        'disclaimer',
        'recordCount',
        'incidentsCount',
        'incidents',
        'records',
      ],
      limitationNote:
        'This SHA-256 digest verifies byte integrity of the exported core JSON payload after export only. It does NOT verify authenticity, authorship, legal chain-of-custody, or trusted timestamps.',
    },
  };
  return JSON.stringify(payload, null, 2);
}

export async function exportVerifiedEvidenceBundleJson(
  records: EvidenceRecord[],
  options?: { maskSensitivePii?: boolean; incidents?: IncidentRecord[] }
): Promise<{ json: string; coreSha256: string; fileSha256: string }> {
  const core = buildEvidenceExportPayload(records, options);
  const canonicalCoreJson = JSON.stringify(core);
  const coreSha256 = await computeSha256Hex(canonicalCoreJson);
  const payload = {
    ...core,
    integrity: {
      algorithm: 'SHA-256',
      exportedAt: new Date().toISOString(),
      canonicalCoreSha256: coreSha256,
      hashedFields: [
        'schema',
        'version',
        'piiMaskingAppliedInRawField',
        'containsUnmaskedSensitivePii',
        'disclaimer',
        'recordCount',
        'incidentsCount',
        'incidents',
        'records',
      ],
      limitationNote:
        'This SHA-256 digest verifies byte integrity of the exported core JSON payload after export only. It does NOT verify authenticity, authorship, legal chain-of-custody, or trusted timestamps.',
    },
  };
  const json = JSON.stringify(payload, null, 2);
  const fileSha256 = await computeSha256Hex(json);
  return { json, coreSha256, fileSha256 };
}

/**
 * Compresses/resizes uploaded local screenshot images before placing them in sessionStorage
 * so browser storage quota (~5MB) is not exhausted silently.
 */
export async function compressLocalScreenshotFile(
  file: File
): Promise<{ ok: true; dataUrl: string } | { ok: false; error: string }> {
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'Unsupported file type; please choose PNG, JPG, or WEBP.' };
  }
  if (file.size > 10 * 1024 * 1024) {
    return { ok: false, error: 'File exceeds 10 MB maximum limit.' };
  }

  const rawDataUrl = await new Promise<string | null>((resolve) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });

  if (!rawDataUrl) {
    return { ok: false, error: 'Could not read selected image file.' };
  }

  if (
    rawDataUrl.length <= STORAGE_LIMITS.maxScreenshotChars ||
    typeof document === 'undefined'
  ) {
    return { ok: true, dataUrl: rawDataUrl };
  }

  const compressed = await new Promise<string | null>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const q75 = canvas.toDataURL('image/jpeg', 0.75);
      if (q75.length <= STORAGE_LIMITS.maxScreenshotChars) {
        resolve(q75);
        return;
      }
      resolve(canvas.toDataURL('image/jpeg', 0.55));
    };
    img.onerror = () => resolve(null);
    img.src = rawDataUrl;
  });

  if (!compressed || compressed.length > STORAGE_LIMITS.maxScreenshotChars) {
    return {
      ok: false,
      error: 'Screenshot remains too large for browser sessionStorage after compression.',
    };
  }

  return { ok: true, dataUrl: compressed };
}
