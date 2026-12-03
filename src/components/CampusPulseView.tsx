import { INSUFFICIENT_DATA } from '../utils/forensicEngine';
import { STAGE_COPY } from '../data/stageCopy';
import { useMemo, useState, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Flame,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  AUES_FACULTIES,
  DORM_QUIZ_QUESTIONS,
  THREAT_DISTRIBUTION_DATA,
} from '../data/domainData';
import type { Translations } from '../data/translations';
import type {
  AnonymousMarker,
  FieldTestEntry,
  Language,
  ThreatCategory,
} from '../types';
import {
  calculateAwarenessMetrics,
  formatFieldTestsCsv,
} from '../utils/forensicEngine';

interface CampusPulseViewProps {
  lang: Language;
  t: Translations;
  sessionScans: number;
  markers: AnonymousMarker[];
  fieldTests: FieldTestEntry[];
  onAddFieldTest: (entry: Omit<FieldTestEntry, 'id' | 'testedAt'>) => void;
  onDormCompleted?: () => void;
}

function MiniWaveSparkline({
  points,
  stroke,
}: {
  points: string;
  stroke: string;
}) {
  return (
    <svg
      viewBox="0 0 120 36"
      className="w-24 h-8 shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export function CampusPulseView({
  lang,
  t,
  sessionScans,
  markers,
  fieldTests,
  onAddFieldTest,
  onDormCompleted,
}: CampusPulseViewProps) {
  const [selectedDistCat, setSelectedDistCat] = useState<ThreatCategory | 'ALL'>('ALL');

  // Dormitory 3-Question Onboarding State
  const [dormStep, setDormStep] = useState(0);
  const [dormAnswers, setDormAnswers] = useState<Record<string, string>>({});
  const [dormCompleted, setDormCompleted] = useState(false);

  // Field Testing Form State
  const faculties = AUES_FACULTIES[lang];
  const [studentAlias, setStudentAlias] = useState('');
  const [facultyIndex, setFacultyIndex] = useState(0);
  const [triggerCase, setTriggerCase] = useState('Kaspi Gold 50 000 ₸');
  const [recognizedBeforeAi, setRecognizedBeforeAi] = useState(false);
  const [understoodAfterAi, setUnderstoodAfterAi] = useState(true);
  const [formError, setFormError] = useState('');

  const awareness = useMemo(() => calculateAwarenessMetrics(fieldTests.filter((entry) => !entry.studentAlias.startsWith('DEMO-AUES-'))), [fieldTests]);

  const filteredMarkers = useMemo(() => {
    if (selectedDistCat === 'ALL') return markers;
    return markers.filter((m) => m.category === selectedDistCat);
  }, [markers, selectedDistCat]);

  const currentQuestion = DORM_QUIZ_QUESTIONS[dormStep];
  const selectedOptionId = currentQuestion ? dormAnswers[currentQuestion.id] : undefined;
  const selectedOption = currentQuestion?.options.find((o) => o.id === selectedOptionId);

  const handleSelectDormOption = (qId: string, optId: string) => {
    setDormAnswers((prev) => ({ ...prev, [qId]: optId }));
  };

  const handleDormNext = () => {
    if (!selectedOptionId) return;
    if (dormStep < DORM_QUIZ_QUESTIONS.length - 1) {
      setDormStep((s) => s + 1);
    } else {
      setDormCompleted(true);
      onDormCompleted?.();
    }
  };

  const handleDormReset = () => {
    setDormStep(0);
    setDormAnswers({});
    setDormCompleted(false);
  };

  const correctCount = DORM_QUIZ_QUESTIONS.filter((q) => {
    const picked = dormAnswers[q.id];
    return q.options.find((o) => o.id === picked)?.isCorrect;
  }).length;

  const handleSubmitFieldTest = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = studentAlias.trim();
    if (!cleaned) {
      setFormError(
        lang === 'kz'
          ? 'Студент кодын енгізіңіз'
          : lang === 'ru'
          ? 'Укажите шифр студента'
          : 'Please enter a student alias'
      );
      return;
    }
    setFormError('');
    onAddFieldTest({
      studentAlias: cleaned,
      faculty: faculties[facultyIndex],
      triggerCase,
      recognizedBeforeAi,
      understoodAfterAi,
    });
    setStudentAlias('');
  };

  const handleExportCsv = () => {
    const csv = formatFieldTestsCsv(fieldTests, lang);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taza-shot-aues-field-tests-${lang}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const categoryLabel = (cat: ThreatCategory) => {
    const found = THREAT_DISTRIBUTION_DATA.find((d) => d.category === cat);
    if (found) return found.label[lang];
    return INSUFFICIENT_DATA[lang];
  };

  return (
    <section aria-label={t.nav.pulse} className="space-y-5">
      {/* Section Header */}
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t.pulse.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{STAGE_COPY[lang].campus}</p>
      </div>

      {/* 4 Glowing Bento KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bento-card rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.pulse.kpiPilotBase}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
              1 000
            </div>
            <div className="text-[11px] text-sky-600 dark:text-sky-400 font-medium">
              {t.pulse.kpiPilotSub}
            </div>
          </div>
          <MiniWaveSparkline points="0,28 20,24 40,26 60,16 80,19 100,10 120,6" stroke="#0EA5E9" />
        </div>

        <div className="bento-card rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.pulse.kpiSessionScans}
            </div>
            <div
              data-testid="session-scan-counter"
              className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white"
            >
              {sessionScans}
            </div>
            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              {t.pulse.kpiSessionSub}
            </div>
          </div>
          <MiniWaveSparkline points="0,30 20,26 40,20 60,22 80,12 100,14 120,4" stroke="#10B981" />
        </div>

        <div className="bento-card rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.pulse.kpiCardSchemes}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-rose-600 dark:text-rose-400">
              66.0%
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {t.pulse.kpiCardSub}
            </div>
          </div>
          <MiniWaveSparkline points="0,22 20,18 40,24 60,12 80,14 100,8 120,10" stroke="#EF4444" />
        </div>

        <div className="bento-card rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.pulse.kpiDeepfakes}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 dark:text-amber-400">
              19.4%
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {t.pulse.kpiDeepfakesSub}
            </div>
          </div>
          <MiniWaveSparkline points="0,28 20,27 40,22 60,24 80,16 100,15 120,11" stroke="#F59E0B" />
        </div>
      </div>

      {/* Threat Distribution + Live Anonymous Marker Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bento-card rounded-2xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t.pulse.distributionTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.pulse.distributionSub}
              </p>
            </div>
            {selectedDistCat !== 'ALL' && (
              <button
                type="button"
                onClick={() => setSelectedDistCat('ALL')}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer shrink-0"
              >
                {t.legal.filters.all}
              </button>
            )}
          </div>

          <div className="space-y-3">
            {THREAT_DISTRIBUTION_DATA.map((item) => {
              const selected = selectedDistCat === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() =>
                    setSelectedDistCat((prev) => (prev === item.category ? 'ALL' : item.category))
                  }
                  className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                    selected
                      ? 'bg-sky-500/10 border-sky-500/40'
                      : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {item.label[lang]}
                    </span>
                    <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white shrink-0">
                      {item.pct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 bento-card rounded-2xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t.pulse.feedTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.pulse.feedSub}</p>
            </div>
            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 shrink-0">
              0 B PII
            </span>
          </div>

          <div
            data-testid="anonymous-marker-feed"
            className="space-y-2 max-h-72 overflow-y-auto pr-1"
          >
            {filteredMarkers.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                {t.pulse.feedEmpty}
              </p>
            ) : (
              filteredMarkers.map((marker) => (
                <div
                  key={marker.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/65 border border-slate-200 dark:border-slate-800 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="tabular-nums">{marker.timestamp}</span>
                      <span aria-hidden="true">·</span>
                      <span>{marker.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/12 text-amber-700 dark:text-amber-300 font-bold">
                        {marker.provenance ?? 'DEMO'}
                      </span>
                      <span className="truncate">{marker.faculty}</span>
                    </div>
                    <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {categoryLabel(marker.category)}
                    </div>
                  </div>
                  <span
                    className={`font-mono font-bold px-2 py-1 rounded-lg tabular-nums shrink-0 ${
                      marker.score >= 70
                        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        : marker.score >= 35
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {marker.channel === 'radar' ? '—' : `${marker.score}/100`}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 3-Minute Dormitory Onboarding Filter (Energo University / АЭжБУ) */}
      <div className="bento-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t.pulse.dormTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.pulse.dormSubtitle}</p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-700 dark:text-emerald-300 shrink-0">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.pulse.dormPrivacyNote}</span>
          </div>
        </div>

        {!dormCompleted && currentQuestion ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {DORM_QUIZ_QUESTIONS.map((q, idx) => (
                <div
                  key={q.id}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    idx < dormStep
                      ? 'bg-emerald-500'
                      : idx === dormStep
                      ? 'bg-sky-500'
                      : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
              ))}
            </div>

            <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
              {currentQuestion.question[lang]}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {currentQuestion.options.map((opt) => {
                const picked = selectedOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectDormOption(currentQuestion.id, opt.id)}
                    aria-pressed={picked}
                    className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      picked
                        ? opt.isCorrect
                          ? 'bg-emerald-500/12 border-emerald-500/50 text-emerald-900 dark:text-emerald-200'
                          : 'bg-rose-500/12 border-rose-500/50 text-rose-900 dark:text-rose-200'
                        : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-400/50'
                    }`}
                  >
                    {opt.label[lang]}
                  </button>
                );
              })}
            </div>

            {selectedOption && (
              <div
                className={`rounded-xl p-3 text-xs border ${
                  selectedOption.isCorrect
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200'
                }`}
              >
                {selectedOption.feedback[lang]}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleDormNext}
                disabled={!selectedOptionId}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-sky-600 text-white hover:bg-sky-500 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {t.pulse.dormNextBtn}
              </button>
            </div>
          </div>
        ) : (
          <div
            data-testid="dorm-digital-pass"
            className="rounded-2xl p-5 bg-gradient-to-br from-emerald-500/12 via-sky-500/10 to-amber-500/10 border border-emerald-500/40 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-sm sm:text-base">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                <span>{t.pulse.dormPassTitle}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {t.pulse.dormPassSubtitle}
              </p>
              <div className="font-mono text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-wide">
                ID-TOKEN: AUES-SAFE-2026-8492
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-xs">
                <div className="text-slate-500 dark:text-slate-400">{t.pulse.dormStreakLabel}</div>
                <div className="font-mono font-bold text-amber-600 dark:text-amber-300 flex items-center gap-1 tabular-nums">
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{correctCount}/3</span>
                </div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-xs">
                <div className="text-slate-500 dark:text-slate-400">{t.pulse.dormBadgeLabel}</div>
                <div className="font-mono font-bold text-sky-700 dark:text-sky-300 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CYBER GUARDIAN</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDormReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.pulse.dormResetBtn}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Student Field-Testing Protocol Logger (Until Dec 4) */}
      <div className="bento-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t.pulse.fieldTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.pulse.fieldSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.pulse.fieldExportCsv}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.pulse.fieldPrintBtn}</span>
            </button>
          </div>
        </div>

        {/* Auto-Calculated Awareness Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl p-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.pulse.fieldAwarenessLabel}
            </div>
            <div
              data-testid="awareness-after-pct"
              className="text-xl font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5"
            >
              {awareness.totalTested ? `${awareness.afterPct}%` : '—'}
            </div>
          </div>
          <div className="rounded-xl p-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.pulse.fieldBeforeLabel}
            </div>
            <div className="text-xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {awareness.totalTested ? `${awareness.beforePct}% (${awareness.beforeCount}/${awareness.totalTested})` : '—'}
            </div>
          </div>
          <div className="rounded-xl p-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.pulse.fieldAfterLabel}
            </div>
            <div className="text-xl font-extrabold font-mono tabular-nums text-sky-600 dark:text-sky-400 mt-0.5">
              {awareness.afterCount}/{awareness.totalTested}
            </div>
          </div>
          <div className="rounded-xl p-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.pulse.fieldDeltaLabel}
            </div>
            <div className="text-xl font-extrabold font-mono tabular-nums text-amber-600 dark:text-amber-300 mt-0.5">
              +{awareness.deltaPct}%
            </div>
          </div>
        </div>

        {/* Add Field Test Form */}
        <form
          onSubmit={handleSubmitFieldTest}
          className="no-print rounded-xl p-4 bg-slate-50 dark:bg-[#070d1d] border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {t.pulse.fieldFormTitle}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="field-student-alias" className="sr-only">
                {t.pulse.fieldAliasPlaceholder}
              </label>
              <input
                id="field-student-alias"
                type="text"
                value={studentAlias}
                onChange={(e) => setStudentAlias(e.target.value)}
                placeholder={t.pulse.fieldAliasPlaceholder}
                className="w-full rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
              />
            </div>

            <div>
              <label htmlFor="field-faculty" className="sr-only">
                {t.pulse.fieldFacultyLabel}
              </label>
              <select
                id="field-faculty"
                value={facultyIndex}
                onChange={(e) => setFacultyIndex(Number(e.target.value))}
                className="w-full rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
              >
                {faculties.map((fac, index) => (
                  <option key={fac} value={index}>
                    {fac}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="field-case" className="sr-only">
                {t.pulse.fieldCaseLabel}
              </label>
              <select
                id="field-case"
                value={triggerCase}
                onChange={(e) => setTriggerCase(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
              >
                <option value="Kaspi Gold 50 000 ₸">Kaspi Gold 50 000 ₸</option>
                <option value="P2P USDT Bybit">P2P USDT Bybit</option>
                <option value="1414 + Деканат">{lang === 'kz' ? '1414 және деканат' : lang === 'ru' ? '1414 и деканат' : '1414 and dean’s office'}</option>
                <option value="IT Internship Control">{lang === 'kz' ? 'АТ-тағылымдама (бақылау)' : lang === 'ru' ? 'ИТ-стажировка (контроль)' : 'IT Internship (control)'}</option>
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.pulse.fieldAddBtn}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-700 dark:text-slate-300">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={recognizedBeforeAi}
                onChange={(e) => setRecognizedBeforeAi(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              <span>{t.pulse.fieldBeforeCheck}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={understoodAfterAi}
                onChange={(e) => setUnderstoodAfterAi(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t.pulse.fieldAfterCheck}</span>
            </label>
            {formError && <span className="text-rose-500 font-medium">{formError}</span>}
          </div>
        </form>

        {/* Field Testing Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3 font-semibold">{t.pulse.fieldColStudent}</th>
                <th className="py-2.5 px-3 font-semibold">{t.pulse.fieldColFaculty}</th>
                <th className="py-2.5 px-3 font-semibold">{t.pulse.fieldColCase}</th>
                <th className="py-2.5 px-3 font-semibold text-center">{t.pulse.fieldColBefore}</th>
                <th className="py-2.5 px-3 font-semibold text-center">{t.pulse.fieldColAfter}</th>
                <th className="py-2.5 px-3 font-semibold text-right">{t.pulse.fieldColTime}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {fieldTests.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors"
                >
                  <td className="py-2.5 px-3 font-mono font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                    {row.studentAlias}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.faculty}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {row.triggerCase}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-flex items-center gap-1 font-medium">
                      {row.recognizedBeforeAi ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                      )}
                      <span>{row.recognizedBeforeAi ? t.pulse.yes : t.pulse.no}</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-flex items-center gap-1 font-medium">
                      {row.understoodAfterAi ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                      )}
                      <span>{row.understoodAfterAi ? t.pulse.yes : t.pulse.no}</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {row.testedAt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
