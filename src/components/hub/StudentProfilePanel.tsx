import { useState } from 'react';
import {
  BadgeCheck,
  CheckSquare,
  ExternalLink,
  History,
  RotateCcw,
  ShieldAlert,
  Square,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { AUES_FACULTIES } from '../../data/domainData';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';
import type {
  EvidenceRecord,
  Language,
  ScanHistoryEntry,
  SecurityPostureChecklist,
  StudentProfile,
} from '../../types';

interface StudentProfilePanelProps {
  lang: Language;
  profile: StudentProfile;
  onUpdateProfile: (next: StudentProfile) => void;
  history: ScanHistoryEntry[];
  onReinspect: (entry: ScanHistoryEntry) => void;
  onExportHistoryToEvidence: (entry: ScanHistoryEntry) => void;
  onSaveDirectEvidence?: (record: Omit<EvidenceRecord, 'id' | 'createdAt'>) => void;
  onClearHistory: () => void;
  onRequestWipeSession: () => void;
}

const POSTURE_KEYS: (keyof SecurityPostureChecklist)[] = [
  'egovStopCredit',
  'twoFactorAuth',
  'bankLimitsConfigured',
  'accountPasswordsUpdated',
  'devicePermissionsAudited',
];

export function StudentProfilePanel({
  lang,
  profile,
  onUpdateProfile,
  history,
  onReinspect,
  onExportHistoryToEvidence,
  onClearHistory,
  onRequestWipeSession,
}: StudentProfilePanelProps) {
  const mt = MODULE_TRANSLATIONS[lang].cyberHub.profile;
  const facultyIndex = Object.values(AUES_FACULTIES).map(faculties => faculties.indexOf(profile.faculty)).find(index => index >= 0) ?? 0;
  const [moduleFilter, setModuleFilter] = useState<
    'all' | ScanHistoryEntry['module']
  >('all');
  const [exportedIds, setExportedIds] = useState<string[]>([]);

  const filteredHistory =
    moduleFilter === 'all'
      ? history
      : history.filter((item) => item.module === moduleFilter);

  const togglePosture = (key: keyof SecurityPostureChecklist) => {
    onUpdateProfile({
      ...profile,
      posture: {
        ...profile.posture,
        [key]: !profile.posture[key],
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Local Demo Student Card */}
        <div className="lg:col-span-6 bento-card rounded-2xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
                <span>{mt.cardTitle}</span>
              </h2>
              <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-[11px] font-mono font-bold text-amber-800 dark:text-amber-300">
                {mt.demoNotice}
              </div>
            </div>
            {profile.readinessScore !== null && (
              <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-500/35 font-mono text-xs font-bold text-sky-700 dark:text-sky-300 tabular-nums shrink-0">
                Sim: {profile.readinessScore}/100
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <label
                htmlFor="profile-alias"
                className="block font-semibold text-slate-500 dark:text-slate-400"
              >
                {mt.aliasLabel}
              </label>
              <input
                id="profile-alias"
                type="text"
                value={profile.alias}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, alias: e.target.value })
                }
                className="w-full rounded-xl px-3 py-2 bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-white border border-slate-200 dark:border-sky-400/20 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="profile-faculty"
                className="block font-semibold text-slate-500 dark:text-slate-400"
              >
                {mt.facultyLabel}
              </label>
              <select
                id="profile-faculty"
                value={facultyIndex}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, faculty: AUES_FACULTIES[lang][Number(e.target.value)] })
                }
                className="w-full rounded-xl px-3 py-2 bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-white border border-slate-200 dark:border-sky-400/20 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
              >
                {AUES_FACULTIES[lang].map((fac, index) => (
                  <option key={fac} value={index}>
                    {fac}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-1">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {mt.universityLabel}
              </div>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                {profile.university}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {mt.rankLabel}
              </div>
              <div className="font-bold text-sky-700 dark:text-sky-300 mt-0.5 flex items-center gap-1">
                <BadgeCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{profile.rank[lang]}</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {mt.dormStatusLabel}
              </div>
              <div className="font-bold text-emerald-700 dark:text-emerald-300 mt-0.5 truncate">
                {profile.dormOnboardingCompleted
                  ? mt.dormCompleted
                  : mt.dormPending}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-end">
            <button
              type="button"
              onClick={onRequestWipeSession}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600/15 text-rose-700 dark:text-rose-300 border border-rose-500/35 hover:bg-rose-600/25 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{mt.wipeBtn}</span>
            </button>
          </div>
        </div>

        {/* Manual Self-Reported Security Checklist */}
        <div className="lg:col-span-6 bento-card rounded-2xl p-5 space-y-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {mt.checklistTitle}
            </h2>
            <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
              {mt.checklistDisclaimer}
            </p>
          </div>

          <div className="space-y-2">
            {POSTURE_KEYS.map((key) => {
              const checked = profile.posture[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => togglePosture(key)}
                  aria-pressed={checked}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                    checked
                      ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-900 dark:text-emerald-200'
                      : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-400/50'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  )}
                  <span>{mt.checklistItems[key]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Scan & Action History */}
      <div className="bento-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {mt.historyTitle}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: mt.historyFilterAll },
                { id: 'scanner', label: 'Scanner' },
                { id: 'before-click', label: 'Before Click' },
                { id: 'job-truth', label: 'Job Truth' },
                { id: 'emergency', label: 'SOS' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setModuleFilter(f.id)}
                aria-pressed={moduleFilter === f.id}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  moduleFilter === f.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {f.label}
              </button>
            ))}

            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{mt.clearHistoryBtn}</span>
              </button>
            )}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
            {mt.historyEmpty}
          </p>
        ) : (
          <div className="space-y-2">
            {filteredHistory.map((item) => {
              const exported = exportedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="tabular-nums">{item.timestamp}</span>
                      <span>·</span>
                      <span className="uppercase font-bold text-sky-600 dark:text-sky-400">
                        {item.module}
                      </span>
                      <span>·</span>
                      <span
                        className={`font-bold tabular-nums ${
                          item.verdict === 'critical'
                            ? 'text-rose-600 dark:text-rose-400'
                            : item.verdict === 'warning'
                            ? 'text-amber-600 dark:text-amber-300'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {item.module === 'emergency' ? '—' : item.score + '/100'}
                      </span>
                    </div>
                    <div className="font-medium text-slate-900 dark:text-white truncate">
                      {item.preview}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.actionTaken}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.module !== 'emergency' && (
                      <button
                        type="button"
                        onClick={() => onReinspect(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600/15 text-sky-700 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-600/25 cursor-pointer whitespace-nowrap"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{mt.reinspectBtn}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={exported}
                      onClick={() => {
                        onExportHistoryToEvidence(item);
                        setExportedIds((prev) => [...prev, item.id]);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        exported
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      <ShieldAlert className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{exported ? '✓' : mt.exportEvidenceBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
