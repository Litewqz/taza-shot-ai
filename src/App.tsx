import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { DynamicIsland } from './components/DynamicIsland';
import { NavDock } from './components/NavDock';
import { ThreatScannerView } from './components/ThreatScannerView';
import { TopBar } from './components/TopBar';
import {
  DEMO_PRESETS,
  INITIAL_ANONYMOUS_MARKERS,
  INITIAL_FIELD_TESTS,
} from './data/domainData';
import { TRANSLATIONS } from './data/translations';
import type {
  AnonymousMarker,
  EvidenceRecord,
  FieldTestEntry,
  ForensicResult,
  IncidentRecord,
  IncidentStatus,
  InputTab,
  Language,
  RadarThreatMarker,
  ScanHistoryEntry,
  StudentProfile,
  ViewId,
} from './types';
import { STAGE_COPY } from './data/stageCopy';
import { analyzeThreat } from './utils/forensicEngine';
import {
  addEvidenceRecordUnique,
  addOrMergeIncidentRecord,
  createDefaultStudentProfile,
  loadSessionValue,
  normalizeEvidenceList,
  normalizeFieldTestsList,
  normalizeHistoryList,
  normalizeIncidentsList,
  normalizeMarkersList,
  normalizeStudentProfile,
  saveSessionValue,
  STORAGE_KEYS,
  wipeLocalSession,
} from './utils/storageManager';

const BeforeYouClickView = lazy(() =>
  import('./components/BeforeYouClickView').then((m) => ({
    default: m.BeforeYouClickView,
  }))
);
const EmergencyResponseView = lazy(() =>
  import('./components/EmergencyResponseView').then((m) => ({
    default: m.EmergencyResponseView,
  }))
);
const JobTruthView = lazy(() =>
  import('./components/JobTruthView').then((m) => ({
    default: m.JobTruthView,
  }))
);
const OneWrongMoveView = lazy(() =>
  import('./components/OneWrongMoveView').then((m) => ({
    default: m.OneWrongMoveView,
  }))
);
const DigitalEvidenceView = lazy(() =>
  import('./components/DigitalEvidenceView').then((m) => ({
    default: m.DigitalEvidenceView,
  }))
);
const CyberHubView = lazy(() =>
  import('./components/CyberHubView').then((m) => ({
    default: m.CyberHubView,
  }))
);
const CampusPulseView = lazy(() =>
  import('./components/CampusPulseView').then((m) => ({
    default: m.CampusPulseView,
  }))
);
const TraceMapView = lazy(() =>
  import('./components/TraceMapView').then((m) => ({
    default: m.TraceMapView,
  }))
);
const LegalShieldView = lazy(() =>
  import('./components/LegalShieldView').then((m) => ({
    default: m.LegalShieldView,
  }))
);

const VALID_VIEWS: ViewId[] = [
  'scanner',
  'before-click',
  'emergency',
  'job-truth',
  'simulator',
  'evidence',
  'cyber-hub',
  'pulse',
  'trace',
  'legal',
];

function getInitialView(): ViewId {
  if (typeof window === 'undefined') return 'scanner';
  const params = new URLSearchParams(window.location.search);
  const v = params.get('view') as ViewId | null;
  if (v && VALID_VIEWS.includes(v)) {
    return v;
  }
  return 'scanner';
}

function nowTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function mapCategoryToScenarioId(
  category: EvidenceRecord['category']
): IncidentRecord['scenarioId'] {
  if (
    category === 'card-cvv' ||
    category === 'money-transferred' ||
    category === 'sms-1414' ||
    category === 'suspicious-apk' ||
    category === 'personal-docs' ||
    category === 'account-compromised' ||
    category === 'suspicious-incoming'
  ) {
    return category;
  }
  if (category === 'CARD_MULE') return 'card-cvv';
  if (category === 'P2P_LAUNDERING' || category === 'JOB_RECRUITMENT') {
    return 'suspicious-incoming';
  }
  if (category === 'VISHING_DEEPFAKE') return 'sms-1414';
  if (category === 'URL_PHISHING') return 'account-compromised';
  return 'suspicious-incoming';
}

export default function App() {
  const [lang, setLang] = useState<Language>('ru');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [activeView, setActiveView] = useState<ViewId>(getInitialView);

  // Scanner state initialized with Preset #1 so first paint demonstrates full capability
  const [activeTab, setActiveTab] = useState<InputTab>('text');
  const [inputText, setInputText] = useState<string>(DEMO_PRESETS[0].text.ru);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [result, setResult] = useState<ForensicResult>(() => (
    { ...analyzeThreat(DEMO_PRESETS[0].text.ru, 'ru'), source: 'demo' }
  ));
  const [analyzedText, setAnalyzedText] = useState(DEMO_PRESETS[0].text.ru);
  const [scannerEpoch, setScannerEpoch] = useState(0);
  const scanTimer = useRef<number | null>(null);
  const [islandResult, setIslandResult] = useState<ForensicResult | null>(null);

  // Cross-module prefill state for reinspection from Scan History
  const [beforeClickPrefill, setBeforeClickPrefill] = useState<string | undefined>(undefined);
  const [jobTruthPrefill, setJobTruthPrefill] = useState<string | undefined>(undefined);

  // Session-persisted Cyber-Defense State with schema normalization
  const [sessionScans, setSessionScans] = useState<number>(0);
  const [markers, setMarkers] = useState<AnonymousMarker[]>(() =>
    loadSessionValue(STORAGE_KEYS.markers, INITIAL_ANONYMOUS_MARKERS, (raw) =>
      normalizeMarkersList(raw, INITIAL_ANONYMOUS_MARKERS)
    )
  );
  const [markerSentForId, setMarkerSentForId] = useState<string | null>(null);
  const [evidenceSavedForId, setEvidenceSavedForId] = useState<string | null>(null);
  const [fieldTests, setFieldTests] = useState<FieldTestEntry[]>(() =>
    loadSessionValue(STORAGE_KEYS.fieldTests, INITIAL_FIELD_TESTS, (raw) =>
      normalizeFieldTestsList(raw, INITIAL_FIELD_TESTS)
    )
  );
  const [profile, setProfile] = useState<StudentProfile>(() =>
    loadSessionValue(
      STORAGE_KEYS.profile,
      createDefaultStudentProfile(),
      normalizeStudentProfile
    )
  );
  const [history, setHistory] = useState<ScanHistoryEntry[]>(() =>
    loadSessionValue(STORAGE_KEYS.history, [], normalizeHistoryList)
  );
  const [evidenceRecords, setEvidenceRecords] = useState<EvidenceRecord[]>(() =>
    loadSessionValue(STORAGE_KEYS.evidence, [], normalizeEvidenceList)
  );
  const [incidents, setIncidents] = useState<IncidentRecord[]>(() =>
    loadSessionValue(STORAGE_KEYS.incidents, [], normalizeIncidentsList)
  );

  // Storage write status banner & Wipe modal focus management
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [wipeModalOpen, setWipeModalOpen] = useState<boolean>(false);
  const wipeCancelRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedBeforeWipeRef = useRef<HTMLElement | null>(null);

  const t = TRANSLATIONS[lang];

  // Sync Tailwind v4 .dark class & language attribute on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = lang === 'kz' ? 'kk' : lang;
  }, [isDark, lang]);

  // Focus & Escape management for Wipe Session dialog
  useEffect(() => {
    if (!wipeModalOpen) {
      if (lastFocusedBeforeWipeRef.current) {
        lastFocusedBeforeWipeRef.current.focus();
        lastFocusedBeforeWipeRef.current = null;
      }
      return;
    }

    lastFocusedBeforeWipeRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    wipeCancelRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setWipeModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [wipeModalOpen]);

  const checkWriteResult = (res: ReturnType<typeof saveSessionValue>) => {
    if (!res.ok) {
      setStorageWarning(t.brand.storageErrorNotice);
    }
  };

  // Persist session state to sessionStorage
  useEffect(() => {
    checkWriteResult(saveSessionValue(STORAGE_KEYS.profile, profile));
  }, [profile]);

  useEffect(() => {
    checkWriteResult(saveSessionValue(STORAGE_KEYS.history, history));
  }, [history]);

  useEffect(() => {
    checkWriteResult(saveSessionValue(STORAGE_KEYS.evidence, evidenceRecords));
  }, [evidenceRecords]);

  useEffect(() => {
    checkWriteResult(saveSessionValue(STORAGE_KEYS.incidents, incidents));
  }, [incidents]);

  useEffect(() => {
    checkWriteResult(saveSessionValue(STORAGE_KEYS.markers, markers));
  }, [markers]);

  useEffect(() => {
    checkWriteResult(saveSessionValue(STORAGE_KEYS.fieldTests, fieldTests));
  }, [fieldTests]);

  const handleChangeLang = (nextLang: Language) => {
    const matchingPreset = DEMO_PRESETS.find((p) => p.text[lang] === inputText);
    const nextText = matchingPreset ? matchingPreset.text[nextLang] : inputText;
    setLang(nextLang);
    setInputText(nextText);
    const analyzedPreset = result.source === 'demo' ? DEMO_PRESETS.find((p) => p.text[lang] === analyzedText) : undefined;
    const nextAnalyzedText = analyzedPreset?.text[nextLang] ?? analyzedText;
    setAnalyzedText(nextAnalyzedText);
    const updated = { ...analyzeThreat(nextAnalyzedText, nextLang), source: result.source };
    setResult(updated);
    if (islandResult) {
      setIslandResult(updated);
    }
  };

  const handleLogHistory = (entry: Omit<ScanHistoryEntry, 'id' | 'timestamp'>) => {
    const record: ScanHistoryEntry = {
      ...entry,
      id: `HIS-${Date.now().toString(36).toUpperCase()}`,
      timestamp: nowTimeHHMM(),
    };
    setHistory((prev) => [record, ...prev].slice(0, 40));
  };

  const handleSaveEvidence = (
    record: Omit<EvidenceRecord, 'id' | 'createdAt'>,
    sourceModule?: IncidentRecord['sourceModule']
  ): EvidenceRecord => {
    const outcome = addEvidenceRecordUnique(evidenceRecords, record);
    if (outcome.inserted) {
      setEvidenceRecords(outcome.records);
      if (
        sourceModule &&
        sourceModule !== 'emergency' &&
        record.aiObservations &&
        record.aiObservations.heuristicScore >= 45
      ) {
        const nowIso = new Date().toISOString();
        const inc: IncidentRecord = {
          id: `INC-${Date.now().toString(36).toUpperCase()}`,
          createdAt: nowIso,
          updatedAt: nowIso,
          scenarioId: mapCategoryToScenarioId(record.category),
          sourceModule,
          status: 'ACTION_REQUIRED',
          title: {
            kz: record.title,
            ru: record.title,
            en: record.title,
          },
          completedActionIds: [],
          linkedEvidenceIds: [outcome.record.id],
          linkedObservations: record.aiObservations.indicators.slice(0, 6),
          notes: '',
        };
        setIncidents((prev) => addOrMergeIncidentRecord(prev, inc));
      }
    }
    return outcome.record;
  };

  const handleSaveIncident = (incident: IncidentRecord) => {
    setIncidents((prev) => addOrMergeIncidentRecord(prev, incident));
  };

  const handleUpdateIncidentStatus = (incidentId: string, status: IncidentStatus) => {
    const nowIso = new Date().toISOString();
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId ? { ...inc, status, updatedAt: nowIso } : inc
      )
    );
  };

  const handleRunScan = (
    textToScan: string,
    sourceTab: InputTab = activeTab,
    source?: ForensicResult['source']
  ) => {
    if (scanTimer.current !== null) window.clearTimeout(scanTimer.current);
    setIsScanning(true);
    setMarkerSentForId(null);
    setEvidenceSavedForId(null);
    scanTimer.current = window.setTimeout(() => {
      scanTimer.current = null;
      const preset = DEMO_PRESETS.some((item) => Object.values(item.text).includes(textToScan));
      const previousSource = textToScan === analyzedText ? result.source : undefined;
      const forensic = {
        ...analyzeThreat(textToScan, lang),
        source: source ?? previousSource ?? (preset ? 'demo' as const : undefined),
      };
      setAnalyzedText(textToScan);
      setResult(forensic);
      setIslandResult(forensic);
      setIsScanning(false);
      if (sourceTab !== activeTab) {
        setActiveTab(sourceTab);
      }
      if (forensic.source || !forensic.coverage.analyzedChars) return;
      setSessionScans((c) => c + 1);
      handleLogHistory({
        module: 'scanner',
        category: forensic.category,
        score: forensic.score,
        verdict: forensic.verdict,
        preview: forensic.pii.sanitizedText.slice(0, 90),
        actionTaken: forensic.headline[lang],
      });
    }, 0);
  };

  const handleSaveScannerEvidence = (forensic: ForensicResult, rawText: string) => {
    if (forensic.source || !forensic.coverage.analyzedChars || rawText !== analyzedText) return;
    const urls =
      rawText.match(/https?:\/\/[^\s]+|(?:[a-z0-9-]+\.)+(?:kz|com|info|net|org|ru)(?:\/[^\s]*)?/gi) ??
      [];
    const contacts = rawText.match(/(?:\+?\d[\d\s()-]{8,16}\d|@[a-z0-9_]{4,})/gi) ?? [];
    handleSaveEvidence(
      {
        category: forensic.category,
        title: `Scanner · ${forensic.headline[lang]}`,
        rawTranscript: rawText,
        suspiciousUrls: Array.from(new Set(urls)),
        contactsOrUsernames: Array.from(new Set(contacts)),
        aiObservations: {
          module: 'scanner',
          heuristicScore: forensic.score,
          verdict: forensic.verdict,
          indicators: forensic.indicators.map((i) => `${i.label[lang]} (${i.evidence})`),
          disclaimer: forensic.disclaimer[lang],
        },
        completedActions: [],
      },
      'scanner'
    );
    setEvidenceSavedForId(forensic.id);
  };

  const handleSendMarker = (forensic: ForensicResult, channel: InputTab) => {
    if (forensic.source || !forensic.coverage.analyzedChars || forensic.verdict === 'insufficient_data') return;
    const newMarker: AnonymousMarker = {
      id: `MK-${forensic.id.slice(3)}`,
      timestamp: nowTimeHHMM(),
      faculty: profile.faculty || 'АЭжБУ / Energo',
      category: forensic.category,
      score: forensic.score,
      channel,
      provenance: 'REPORTED',
    };
    setMarkers((prev) => [newMarker, ...prev]);
    setMarkerSentForId(forensic.id);
  };

  const handleSubmitRadarMarkerToPulse = (marker: RadarThreatMarker) => {
    const newMarker: AnonymousMarker = {
      id: `MK-${marker.id.slice(0, 8)}`,
      timestamp: nowTimeHHMM(),
      faculty: marker.scope === 'campus' ? profile.faculty : 'National Advisory',
      category: marker.category,
      score: 0,
      channel: 'radar',
      provenance: 'DEMO',
    };
    setMarkers((prev) => [newMarker, ...prev]);
  };

  const handleAddFieldTest = (entry: Omit<FieldTestEntry, 'id' | 'testedAt'>) => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    const newEntry: FieldTestEntry = {
      ...entry,
      id: `FT-${String(fieldTests.length + 1).padStart(2, '0')}`,
      testedAt: `${yyyy}-${mo}-${dd} ${hh}:${mm}`,
    };
    setFieldTests((prev) => [newEntry, ...prev]);
  };

  const handleReinspectHistory = (entry: ScanHistoryEntry) => {
    if (entry.module === 'before-click') {
      setBeforeClickPrefill(entry.preview);
      setActiveView('before-click');
    } else if (entry.module === 'job-truth') {
      setJobTruthPrefill(entry.preview);
      setActiveView('job-truth');
    } else {
      setInputText(entry.preview);
      setActiveView('scanner');
      handleRunScan(entry.preview, 'text', 'history-preview');
    }
  };

  const handleExportHistoryToEvidence = (entry: ScanHistoryEntry) => {
    handleSaveEvidence({
      category: entry.category,
      title: STAGE_COPY[lang].historyPreview,
      rawTranscript: entry.preview,
      suspiciousUrls: [],
      contactsOrUsernames: [],
      aiObservations: {
        module: entry.module,
        heuristicScore: entry.score,
        verdict: entry.verdict,
        indicators: [entry.actionTaken],
        disclaimer: result.disclaimer[lang],
      },
      completedActions: [],
    });
  };

  const handleConfirmWipeSession = () => {
    setScannerEpoch(epoch => epoch + 1);
    if (scanTimer.current !== null) window.clearTimeout(scanTimer.current);
    scanTimer.current = null;
    setIsScanning(false);
    setInputText('');
    setAnalyzedText('');
    setResult(analyzeThreat('', lang));
    const wiped = wipeLocalSession(INITIAL_ANONYMOUS_MARKERS, INITIAL_FIELD_TESTS);
    setProfile(wiped.profile);
    setHistory(wiped.history);
    setEvidenceRecords(wiped.evidence);
    setIncidents(wiped.incidents);
    setMarkers(wiped.markers);
    setFieldTests(wiped.fieldTests);
    setBeforeClickPrefill(undefined);
    setJobTruthPrefill(undefined);
    setIslandResult(null);
    setMarkerSentForId(null);
    setEvidenceSavedForId(null);
    setSessionScans(0);
    setStorageWarning(null);
    setWipeModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb] dark:bg-[#050914] text-slate-900 dark:text-slate-100 relative overflow-x-hidden">
      {/* Subtle Ambient Radial Backlighting (Dark mode cyber glow) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden dark:block overflow-hidden z-0"
      >
        <div className="absolute -top-40 left-1/4 w-[540px] h-[540px] rounded-full bg-sky-500/8 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 w-[460px] h-[460px] rounded-full bg-violet-500/8 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 w-[420px] h-[420px] rounded-full bg-amber-500/5 blur-[120px]" />
      </div>

      <TopBar
        lang={lang}
        onChangeLang={handleChangeLang}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        isScanning={isScanning}
        lastResult={islandResult}
        t={t}
        onOpenSos={() => setActiveView('emergency')}
        onRequestWipeSession={() => setWipeModalOpen(true)}
      />

      <div className="relative z-10 flex-1 flex max-w-[1440px] w-full mx-auto">
        <NavDock
          activeView={activeView}
          onSelectView={setActiveView}
          t={t}
          sessionScans={sessionScans}
          evidenceCount={evidenceRecords.length}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-4 sm:py-5 pb-20 md:pb-8 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <div className="md:hidden flex justify-center">
              <DynamicIsland
                lang={lang}
                isScanning={isScanning}
                lastResult={islandResult}
                idleLabel={t.brand.zeroRetentionIdle}
                idleDesc={t.brand.zeroRetentionDesc}
              />
            </div>

            {storageWarning && (
              <div
                role="alert"
                className="rounded-xl px-4 py-2.5 bg-amber-500/12 border border-amber-500/40 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3"
              >
                <span className="inline-flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
                  <span>{storageWarning}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setStorageWarning(null)}
                  aria-label={t.brand.wipeCancelAction}
                  className="p-1 rounded-lg hover:bg-amber-500/15 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {activeView === 'scanner' && (
              <ThreatScannerView
                key={scannerEpoch}
                lang={lang}
                t={t}
                inputText={inputText}
                onChangeInputText={setInputText}
                activeTab={activeTab}
                onChangeTab={setActiveTab}
                isScanning={isScanning}
                result={result}
                analyzedText={analyzedText}
                onRunScan={handleRunScan}
                onSendMarker={handleSendMarker}
                markerSentForId={markerSentForId}
                onSaveToEvidence={handleSaveScannerEvidence}
                evidenceSavedForId={evidenceSavedForId}
                onOpenSos={() => setActiveView('emergency')}
              />
            )}

            <Suspense
              fallback={
                <div className="bento-card rounded-2xl p-8 text-center text-xs font-mono text-slate-500 dark:text-slate-400">
                  Loading module...
                </div>
              }
            >
              {activeView === 'before-click' && (
                <BeforeYouClickView
                  lang={lang}
                  initialInput={beforeClickPrefill}
                  onSaveEvidence={(rec) => handleSaveEvidence(rec, 'before-click')}
                  onLogHistory={handleLogHistory}
                  onOpenSos={() => setActiveView('emergency')}
                />
              )}

              {activeView === 'emergency' && (
                <EmergencyResponseView
                  lang={lang}
                  onSaveIncident={handleSaveIncident}
                  onSaveEvidence={(rec) => handleSaveEvidence(rec, 'emergency')}
                  onLogHistory={handleLogHistory}
                />
              )}

              {activeView === 'job-truth' && (
                <JobTruthView
                  lang={lang}
                  initialInput={jobTruthPrefill}
                  onSaveEvidence={(rec) => handleSaveEvidence(rec, 'job-truth')}
                  onLogHistory={handleLogHistory}
                />
              )}

              {activeView === 'simulator' && (
                <OneWrongMoveView
                  lang={lang}
                  onUpdateReadinessScore={(score) =>
                    setProfile((prev) => ({
                      ...prev,
                      readinessScore: score,
                      rank:
                        score >= 75
                          ? {
                              kz: 'Алтын Кибер-Қорғаушы',
                              ru: 'Продвинутый защитник',
                              en: 'Advanced Cyber Defender',
                            }
                          : prev.rank,
                    }))
                  }
                />
              )}

              {activeView === 'evidence' && (
                <DigitalEvidenceView
                  lang={lang}
                  records={evidenceRecords}
                  incidents={incidents}
                  onAddEvidence={(rec) => handleSaveEvidence(rec)}
                  onDeleteEvidence={(id) =>
                    setEvidenceRecords((prev) => prev.filter((r) => r.id !== id))
                  }
                  onDeleteAllEvidence={() => setEvidenceRecords([])}
                  onUpdateIncidentStatus={handleUpdateIncidentStatus}
                />
              )}

              {activeView === 'cyber-hub' && (
                <CyberHubView
                  lang={lang}
                  profile={profile}
                  onUpdateProfile={setProfile}
                  history={history}
                  onReinspect={handleReinspectHistory}
                  onExportHistoryToEvidence={handleExportHistoryToEvidence}
                  onClearHistory={() => setHistory([])}
                  onRequestWipeSession={() => setWipeModalOpen(true)}
                  onSubmitRadarMarkerToPulse={handleSubmitRadarMarkerToPulse}
                />
              )}

              {activeView === 'pulse' && (
                <CampusPulseView
                  lang={lang}
                  t={t}
                  sessionScans={sessionScans}
                  markers={markers}
                  fieldTests={fieldTests}
                  onAddFieldTest={handleAddFieldTest}
                  onDormCompleted={() =>
                    setProfile((prev) => ({ ...prev, dormOnboardingCompleted: true }))
                  }
                />
              )}

              {activeView === 'trace' && <TraceMapView lang={lang} t={t} />}

              {activeView === 'legal' && <LegalShieldView lang={lang} t={t} />}
            </Suspense>
          </div>

          {/* Authoritative Footer */}
          <footer className="border-t border-slate-200 dark:border-sky-400/15 pt-5 pb-2 text-xs text-slate-600 dark:text-slate-400 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                {t.footer.line1}
              </div>
              <button
                type="button"
                onClick={() => setWipeModalOpen(true)}
                className="no-print inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 hover:underline font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.footer.privacyLink}</span>
              </button>
            </div>
            <p className="leading-relaxed max-w-4xl">{t.footer.disclaimer}</p>
          </footer>
        </main>
      </div>

      {/* Wipe Local Session Confirmation Modal */}
      {wipeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="wipe-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-white dark:bg-[#0b1326] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-base">
                <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h2 id="wipe-modal-title">{t.brand.wipeConfirmTitle}</h2>
              </div>
              <button
                type="button"
                onClick={() => setWipeModalOpen(false)}
                aria-label={t.brand.wipeCancelAction}
                className="p-1 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.brand.wipeConfirmBody}
            </p>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-1">
              <button
                ref={wipeCancelRef}
                type="button"
                onClick={() => setWipeModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                {t.brand.wipeCancelAction}
              </button>
              <button
                type="button"
                onClick={handleConfirmWipeSession}
                data-testid="confirm-wipe-session"
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
              >
                {t.brand.wipeConfirmAction}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
