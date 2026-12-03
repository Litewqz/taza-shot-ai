import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Archive,
  BookmarkCheck,
  BookmarkPlus,
  Building2,
  Check,
  CheckSquare,
  Copy,
  ExternalLink,
  PhoneCall,
  Siren,
  Square,
} from 'lucide-react';
import { OFFICIAL_CONTACTS } from '../data/legalReferences';
import { MODULE_TRANSLATIONS } from '../data/moduleTranslations';
import type {
  EmergencyScenarioId,
  EvidenceRecord,
  IncidentRecord,
  Language,
  ScanHistoryEntry,
} from '../types';

interface EmergencyResponseViewProps {
  lang: Language;
  onSaveIncident: (incident: IncidentRecord) => void;
  onSaveEvidence: (
    record: Omit<EvidenceRecord, 'id' | 'createdAt'>
  ) => EvidenceRecord | void;
  onLogHistory: (entry: Omit<ScanHistoryEntry, 'id' | 'timestamp'>) => void;
}

const SCENARIO_ORDER: EmergencyScenarioId[] = [
  'card-cvv',
  'money-transferred',
  'sms-1414',
  'suspicious-apk',
  'personal-docs',
  'account-compromised',
  'suspicious-incoming',
];

export function EmergencyResponseView({
  lang,
  onSaveIncident,
  onSaveEvidence,
  onLogHistory,
}: EmergencyResponseViewProps) {
  const mt = MODULE_TRANSLATIONS[lang].emergency;
  const [selectedScenario, setSelectedScenario] = useState<EmergencyScenarioId>('card-cvv');
  const [completedByScenario, setCompletedByScenario] = useState<
    Record<EmergencyScenarioId, string[]>
  >({
    'card-cvv': [],
    'money-transferred': [],
    'sms-1414': [],
    'suspicious-apk': [],
    'personal-docs': [],
    'account-compromised': [],
    'suspicious-incoming': [],
  });
  const [notes, setNotes] = useState('');
  const [savedScenarioKey, setSavedScenarioKey] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scenarioData = mt.scenarios[selectedScenario];
  const completedIds = completedByScenario[selectedScenario] ?? [];

  const completedLabels = useMemo(
    () =>
      scenarioData.steps
        .filter((s) => completedIds.includes(s.id))
        .map((s) => s.label),
    [scenarioData.steps, completedIds]
  );

  const toggleStep = (stepId: string) => {
    setSavedScenarioKey(null);
    setCompletedByScenario((prev) => {
      const current = prev[selectedScenario] ?? [];
      const exists = current.includes(stepId);
      return {
        ...prev,
        [selectedScenario]: exists
          ? current.filter((id) => id !== stepId)
          : [...current, stepId],
      };
    });
  };

  const handleSaveIncident = () => {
    const id = `INC-${Date.now().toString(36).toUpperCase()}`;
    const createdAt = new Date().toISOString();
    const enTitle = MODULE_TRANSLATIONS.en.emergency.scenarios[selectedScenario].label;
    const ruTitle = MODULE_TRANSLATIONS.ru.emergency.scenarios[selectedScenario].label;
    const kzTitle = MODULE_TRANSLATIONS.kz.emergency.scenarios[selectedScenario].label;

    const savedEvidence = onSaveEvidence({
      category: selectedScenario,
      title: `SOS · ${scenarioData.label}`,
      rawTranscript:
        notes.trim() ||
        `${scenarioData.label} — ${scenarioData.shortDesc}`,
      suspiciousUrls: [],
      contactsOrUsernames: [],
      aiObservations: null,
      completedActions: completedLabels,
    });

    const incident: IncidentRecord = {
      id,
      createdAt,
      updatedAt: createdAt,
      scenarioId: selectedScenario,
      sourceModule: 'emergency',
      status: completedIds.length === scenarioData.steps.length ? 'USER_ACTION_COMPLETED' : 'ACTION_REQUIRED',
      title: { kz: kzTitle, ru: ruTitle, en: enTitle },
      completedActionIds: completedIds,
      linkedEvidenceIds: savedEvidence ? [savedEvidence.id] : [],
      linkedObservations: completedLabels,
      notes: notes.trim(),
    };

    onSaveIncident(incident);
    onLogHistory({
      module: 'emergency',
      category: selectedScenario,
      score: 0,
      verdict: 'insufficient_data',
      preview: scenarioData.label,
      actionTaken: `${mt.completedCountLabel}: ${completedIds.length}/${scenarioData.steps.length}`,
    });
    setSavedScenarioKey(`${selectedScenario}-${completedIds.length}`);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const isSaved = savedScenarioKey === `${selectedScenario}-${completedIds.length}`;

  return (
    <section aria-label={mt.title} className="space-y-5">
      {/* High-Contrast Emergency Header */}
      <div className="rounded-2xl p-5 sm:p-6 border-2 border-rose-500/60 bg-rose-50 dark:bg-rose-950/40 space-y-3">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-mono font-bold tracking-wider">
          <Siren className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{mt.badge}</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          {mt.title}
        </h1>
        <p className="text-sm text-slate-800 dark:text-rose-100 leading-relaxed max-w-4xl">
          {mt.subtitle}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-300">{{
          kz: 'Мұндағы белгілер мен жазбалар тек осы сессияда сақталады. Банкке немесе полицияға ресми арна арқылы өзіңіз хабарласыңыз.',
          ru: 'Отметки и записи сохраняются только в этой сессии. Для обращения в банк или полицию используйте их официальный канал самостоятельно.',
          en: 'Checklist and notes stay in this session. Contact your bank or police yourself through their official channels.',
        }[lang]}</p>
        <div className="rounded-xl px-3.5 py-2.5 bg-amber-500/15 border border-amber-500/40 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed font-medium">{mt.neverEnterWarning}</p>
        </div>
      </div>

      {/* Scenario Selector + Interactive Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 bento-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            {mt.scenarioSelectLabel}
          </h2>
          <div className="space-y-2">
            {SCENARIO_ORDER.map((id) => {
              const sc = mt.scenarios[id];
              const active = selectedScenario === id;
              const doneCount = completedByScenario[id]?.length ?? 0;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedScenario(id)}
                  aria-pressed={active}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer space-y-1 ${
                    active
                      ? 'border-rose-500 bg-rose-500/12 text-slate-950 dark:text-white shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-rose-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold">{sc.label}</span>
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-900/10 dark:bg-slate-950 text-slate-800 dark:text-slate-200 tabular-nums shrink-0">
                      {doneCount}/{sc.steps.length}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{sc.shortDesc}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bento-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {mt.checklistTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{scenarioData.label}</p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/12 border border-emerald-500/30 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
              {mt.completedCountLabel}: {completedIds.length}/{scenarioData.steps.length}
            </span>
          </div>

          <ol className="space-y-2.5">
            {scenarioData.steps.map((step, idx) => {
              const checked = completedIds.includes(step.id);
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    aria-pressed={checked}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                      checked
                        ? 'bg-emerald-500/12 border-emerald-500/45 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-slate-900/75 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-sky-400/50'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs sm:text-sm font-bold leading-snug">
                        <span className="font-mono text-sky-600 dark:text-sky-400 mr-1.5">
                          0{idx + 1}.
                        </span>
                        {step.label}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Do NOT Do / Official Channel / Preserve Evidence Panels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl p-3.5 bg-rose-500/8 border border-rose-500/30 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300">
                <AlertOctagon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{mt.doNotDoTitle}</span>
              </div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {scenarioData.doNotDo.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl p-3.5 bg-sky-500/8 border border-sky-500/30 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-300">
                <Archive className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{mt.preserveEvidenceTitle}</span>
              </div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {scenarioData.preserveEvidence.map((item) => (
                  <li key={item}>✓ {item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl p-3.5 bg-amber-500/8 border border-amber-500/30 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
              <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{mt.officialChannelTitle}</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {scenarioData.officialChannel}
            </p>
          </div>

          <div className="space-y-2 pt-1">
            <label
              htmlFor="sos-incident-notes"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              {mt.notesLabel}
            </label>
            <textarea
              id="sos-incident-notes"
              rows={3}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setSavedScenarioKey(null);
              }}
              placeholder={mt.notesPlaceholder}
              className="w-full rounded-xl p-3 text-xs sm:text-sm bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-white border border-slate-200 dark:border-sky-400/20 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
            />
          </div>

          <button
            type="button"
            onClick={handleSaveIncident}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide transition-colors cursor-pointer ${
              isSaved
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600 hover:bg-rose-500 text-white shadow-sm'
            }`}
          >
            {isSaved ? (
              <BookmarkCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <BookmarkPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isSaved ? mt.savedIncidentBtn : mt.saveIncidentBtn}</span>
          </button>
        </div>
      </div>

      {/* Verified Kazakhstan Official Reporting Directory */}
      <div className="bento-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {mt.directoryTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{mt.directorySubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {OFFICIAL_CONTACTS.map((contact) => {
            const isCopied = copiedId === contact.id;
            const copyPayload = `${contact.contactPrimary} (${contact.contactSecondary})`;
            return (
              <div
                key={contact.id}
                className={`rounded-xl p-4 border flex flex-col justify-between gap-3 ${
                  contact.isUniversalEmergency
                    ? 'bg-rose-500/8 border-rose-500/40'
                    : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-sky-400/20'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                      <PhoneCall
                        className={`w-4 h-4 shrink-0 ${
                          contact.isUniversalEmergency ? 'text-rose-500' : 'text-sky-500'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{contact.organizationName[lang]}</span>
                    </div>
                    {contact.isUniversalEmergency && (
                      <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-mono font-bold whitespace-nowrap shrink-0">
                        {contact.contactPrimary === '102' ? { kz: 'ПОЛИЦИЯ', ru: 'ПОЛИЦИЯ', en: 'POLICE' }[lang] : mt.universalBadge}
                      </span>
                    )}
                  </div>

                  <div className="font-mono text-sm font-extrabold text-sky-700 dark:text-sky-300">
                    {contact.contactPrimary}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-2">
                      {contact.contactSecondary}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {contact.purpose[lang]}
                  </p>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                    {contact.scopeNote[lang]}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <a
                      href={contact.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-sky-500 underline"
                    >
                      <span>{contact.officialSource}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    <span>
                      {mt.verifiedLabel}: {contact.verificationDate}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(contact.id, copyPayload)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors cursor-pointer"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copyPayload}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
