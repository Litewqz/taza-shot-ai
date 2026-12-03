export type Language = 'kz' | 'ru' | 'en';

export type ViewId =
  | 'scanner'
  | 'before-click'
  | 'emergency'
  | 'job-truth'
  | 'simulator'
  | 'evidence'
  | 'cyber-hub'
  | 'pulse'
  | 'trace'
  | 'legal';

export type InputTab = 'text' | 'screenshot' | 'audio';

export type ThreatCategory =
  | 'CARD_MULE'
  | 'P2P_LAUNDERING'
  | 'VISHING_DEEPFAKE'
  | 'URL_PHISHING'
  | 'JOB_RECRUITMENT'
  | 'SUSPICIOUS'
  | 'INSUFFICIENT_DATA'
  | 'SAFE';

export type VerdictLevel = 'critical' | 'warning' | 'insufficient_data' | 'safe';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export type DataProvenance = 'DEMO' | 'REPORTED' | 'VERIFIED';

export interface PiiScrubResult {
  sanitizedText: string;
  maskedCount: number;
  iinCount: number;
  cardCount: number;
  phoneCount: number;
}

export interface XRayMatch {
  start: number;
  end: number;
  phrase: string;
  severity: 'critical' | 'warning' | 'safe';
  title: Record<Language, string>;
  explanation: Record<Language, string>;
  legalCode: string;
}

export interface XRaySegment {
  text: string;
  match?: XRayMatch;
}

export type IndicatorCategory =
  | 'observable_technical'
  | 'suspicious_heuristic'
  | 'unverified_property'
  | 'confirmed_external';

export interface RiskIndicator {
  id: string;
  label: Record<Language, string>;
  severity: VerdictLevel;
  evidence: string;
  explanation: Record<Language, string>;
  legalRefId?: string;
  indicatorCategory?: IndicatorCategory;
  legitimateNote?: Record<Language, string>;
}

export interface ThreatAnalysisResult {
  id: string;
  module: 'scanner' | 'before-click' | 'job-truth';
  score: number; // Transparent heuristic indicator 0..100, NOT probability
  verdict: VerdictLevel;
  category: ThreatCategory;
  coverage: { inputChars: number; analyzedChars: number; limitExceeded: boolean };
  source?: 'demo' | 'history-preview';
  confidence: ConfidenceLevel;
  confidenceNote: Record<Language, string>;
  falsePositiveNote: Record<Language, string>;
  headline: Record<Language, string>;
  summary: Record<Language, string>;
  indicators: RiskIndicator[];
  recommendedActions: Record<Language, string[]>;
  legalArticles: string[];
  pii: PiiScrubResult;
  segments: XRaySegment[];
  matches: XRayMatch[];
  latencyMs: number;
  islandTitle: Record<Language, string>;
  islandSubtitle: Record<Language, string>;
  disclaimer: Record<Language, string>;
}

/** Backward-compatible alias preserved for existing components & tests */
export type ForensicResult = ThreatAnalysisResult;

export interface AnonymousMarker {
  id: string;
  timestamp: string;
  faculty: string;
  category: ThreatCategory;
  score: number;
  channel: InputTab | 'radar' | 'url';
  provenance?: DataProvenance;
}

export interface FieldTestEntry {
  id: string;
  studentAlias: string;
  faculty: string;
  triggerCase: string;
  recognizedBeforeAi: boolean;
  understoodAfterAi: boolean;
  testedAt: string;
}

export interface AwarenessMetrics {
  totalTested: number;
  beforeCount: number;
  afterCount: number;
  beforePct: number;
  afterPct: number;
  deltaPct: number;
}

export interface LegalReference {
  id: string;
  category: 'constitution' | 'criminal' | 'civil';
  officialTitle: Record<Language, string>;
  articleNumber: string;
  codeTag: string;
  plainExplanation: Record<Language, string>;
  applicableConditions: Record<Language, string>;
  limitations: Record<Language, string>;
  sourceUrl: string;
  sourceName: string;
  revisionUnconfirmed?: boolean;
  verificationDate: string;
}

export interface OfficialContact {
  id: string;
  organizationName: Record<Language, string>;
  contactPrimary: string;
  contactSecondary: string;
  purpose: Record<Language, string>;
  scopeNote: Record<Language, string>;
  officialSource: string;
  sourceUrl: string;
  verificationDate: string;
  isUniversalEmergency: boolean;
}

export type EmergencyScenarioId =
  | 'card-cvv'
  | 'money-transferred'
  | 'sms-1414'
  | 'suspicious-apk'
  | 'personal-docs'
  | 'account-compromised'
  | 'suspicious-incoming';

export type IncidentStatus =
  | 'NEW'
  | 'REVIEWING'
  | 'ACTION_REQUIRED'
  | 'USER_ACTION_COMPLETED'
  | 'CLOSED';

export interface SecurityAction {
  id: string;
  label: Record<Language, string>;
  detail: Record<Language, string>;
  completed: boolean;
}

export interface IncidentRecord {
  id: string;
  createdAt: string;
  updatedAt?: string;
  scenarioId: EmergencyScenarioId;
  sourceModule?: 'scanner' | 'before-click' | 'job-truth' | 'emergency';
  status: IncidentStatus;
  title: Record<Language, string>;
  completedActionIds: string[];
  linkedEvidenceIds: string[];
  linkedObservations: string[];
  notes: string;
}

export interface EvidenceRecord {
  id: string;
  createdAt: string;
  fingerprint?: string;
  category: ThreatCategory | EmergencyScenarioId;
  title: string;
  rawTranscript: string;
  suspiciousUrls: string[];
  contactsOrUsernames: string[];
  screenshotDataUrl?: string;
  screenshotName?: string;
  aiObservations: {
    module: string;
    heuristicScore: number;
    verdict: VerdictLevel;
    indicators: string[];
    disclaimer: string;
  } | null;
  completedActions: string[];
}

export interface SecurityPostureChecklist {
  egovStopCredit: boolean;
  twoFactorAuth: boolean;
  bankLimitsConfigured: boolean;
  accountPasswordsUpdated: boolean;
  devicePermissionsAudited: boolean;
}

export interface StudentProfile {
  alias: string;
  university: string;
  faculty: string;
  rank: Record<Language, string>;
  demoPassLabel: string;
  dormOnboardingCompleted: boolean;
  readinessScore: number | null;
  posture: SecurityPostureChecklist;
}

export interface ScanHistoryEntry {
  id: string;
  timestamp: string;
  module: 'scanner' | 'before-click' | 'job-truth' | 'emergency';
  category: ThreatCategory | EmergencyScenarioId;
  score: number;
  verdict: VerdictLevel;
  preview: string;
  actionTaken: string;
}

export interface StorageWriteResult {
  ok: boolean;
  error?: 'quota_exceeded' | 'storage_unavailable';
}

export interface RadarThreatMarker {
  id: string;
  scope: 'campus' | 'national';
  category: ThreatCategory;
  title: Record<Language, string>;
  description: Record<Language, string>;
  sourceLabel: Record<Language, string>;
  reportTime: string;
  provenance: DataProvenance;
  riskIndicators: Record<Language, string[]>;
  recommendedAction: Record<Language, string>;
  xPct: number;
  yPct: number;
}

export interface ForecastDataset {
  id: string;
  category: ThreatCategory;
  label: Record<Language, string>;
  provenance: DataProvenance;
  series: number[]; // 7-day synthetic educational index values
  color: string;
}
