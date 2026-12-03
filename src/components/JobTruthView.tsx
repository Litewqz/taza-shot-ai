import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  BriefcaseBusiness,
  CheckCircle2,
  HelpCircle,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { MODULE_TRANSLATIONS } from '../data/moduleTranslations';
import type { EvidenceRecord, Language, ScanHistoryEntry } from '../types';
import { analyzeJobTruth } from '../utils/urlAndRiskEngine';
import { INPUT_LIMIT_EXCEEDED, MAX_ANALYSIS_INPUT_CHARS } from '../utils/forensicEngine';
import { AnalysisScope } from './AnalysisScope';
import { RadialGauge } from './RadialGauge';

interface JobTruthViewProps {
  lang: Language;
  initialInput?: string;
  onSaveEvidence: (record: Omit<EvidenceRecord, 'id' | 'createdAt'>) => void;
  onLogHistory: (entry: Omit<ScanHistoryEntry, 'id' | 'timestamp'>) => void;
}

export function JobTruthView({
  lang,
  initialInput,
  onSaveEvidence,
  onLogHistory,
}: JobTruthViewProps) {
  const mt = MODULE_TRANSLATIONS[lang].jobTruth;
  const defaultInput = initialInput || mt.samples[0].text;
  const [input, setInput] = useState(defaultInput);
  const [analyzed, setAnalyzed] = useState(() => ({
    text: defaultInput,
    source: initialInput ? 'history-preview' as const : 'demo' as const,
  }) as { text: string; source?: 'demo' | 'history-preview' });
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialInput) {
      setInput(initialInput);
      setAnalyzed({ text: initialInput, source: 'history-preview' });
      setSavedId(null);
    }
  }, [initialInput]);

  const comparison = useMemo(() => analyzeJobTruth(analyzed.text, lang), [analyzed.text, lang]);
  const analysis = { ...comparison.analysis, source: analyzed.source };
  const canSave = !analyzed.source && analyzed.text === input && analysis.coverage.analyzedChars > 0;

  const handleInspect = (value = input) => {
    if (!value.trim()) return;
    const source = value === initialInput ? 'history-preview' : mt.samples.some((sample) => sample.text === value) ? 'demo' : undefined;
    setAnalyzed({ text: value, source });
    setSavedId(null);
    if (source) return;
    const next = analyzeJobTruth(value, lang).analysis;
    if (!next.coverage.analyzedChars) return;
    onLogHistory({
      module: 'job-truth',
      category: next.category,
      score: next.score,
      verdict: next.verdict,
      preview: next.pii.sanitizedText.slice(0, 90),
      actionTaken: next.headline[lang],
    });
  };

  const handleSaveEvidence = () => {
    if (!canSave) return;
    const contacts = input.match(/(?:\+?\d[\d\s()-]{8,16}\d|@[a-z0-9_]{4,})/gi) ?? [];
    onSaveEvidence({
      category: comparison.analysis.category,
      title: `Job Truth · ${comparison.analysis.headline[lang]}`,
      rawTranscript: input,
      suspiciousUrls: [],
      contactsOrUsernames: Array.from(new Set(contacts)),
      aiObservations: {
        module: 'Job Truth',
        heuristicScore: comparison.analysis.score,
        verdict: comparison.analysis.verdict,
        indicators: comparison.analysis.indicators.map(
          (i) => `${i.label[lang]} (${i.evidence})`
        ),
        disclaimer: comparison.analysis.disclaimer[lang],
      },
      completedActions: [],
    });
    setSavedId(comparison.analysis.id);
  };

  const isSaved = savedId === comparison.analysis.id;

  return (
    <section aria-label={mt.title} className="space-y-5">
      <div className="bento-card rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-700 dark:text-amber-300">
          <BriefcaseBusiness className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>JOB TRUTH · KAZAKHSTAN STUDENT PROTECTION</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {mt.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
          {mt.subtitle}
        </p>
        <div className="rounded-xl px-3.5 py-2.5 bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-sky-400/20 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{mt.legalDisclaimer}</p>
        </div>
      </div>

      {/* Input & Samples */}
      <div className="bento-card rounded-2xl p-5 space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="job-truth-input"
            className="block text-sm font-bold text-slate-900 dark:text-white"
          >
            {mt.inputLabel}
          </label>
          <textarea
            id="job-truth-input"
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={mt.inputPlaceholder}
            className="w-full rounded-xl p-3.5 text-sm leading-relaxed bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-sky-400/20 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
          />
          {input.length > MAX_ANALYSIS_INPUT_CHARS && (
            <p className="text-[11px] font-mono text-amber-700 dark:text-amber-300">
              {INPUT_LIMIT_EXCEEDED[lang]} ({input.length})
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {mt.samplesLabel}
            </span>
            {mt.samples.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setInput(sample.text);
                  handleInspect(sample.text);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-sky-400/20 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-sky-500/50 transition-colors cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleInspect()}
            disabled={input.trim().length === 0}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{mt.analyzeBtn}</span>
          </button>
        </div>
      </div>

      {/* Verdict Summary + Two-Column Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 bento-card rounded-2xl p-5 flex flex-col items-center text-center gap-4">
          <RadialGauge
            score={analysis.score}
            verdict={analysis.verdict}
              unavailable={analysis.coverage.limitExceeded}
            label={MODULE_TRANSLATIONS[lang].beforeClick.resultScoreLabel}
          />
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold ${
              analysis.verdict === 'critical'
                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35'
                : analysis.verdict === 'warning'
                ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35'
                : 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border border-slate-500/30'
            }`}
          >
            {analysis.verdict === 'safe' ? (
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{analysis.headline[lang]}</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {analysis.summary[lang]}
          </p>
              <AnalysisScope result={analysis} lang={lang} />
          <button
            type="button"
            onClick={handleSaveEvidence}
            disabled={isSaved || !canSave}
            className={`w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              isSaved
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-sky-600 hover:bg-sky-500 text-white'
            }`}
          >
            {isSaved ? (
              <BookmarkCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <BookmarkPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{isSaved ? mt.savedEvidenceBtn : mt.saveEvidenceBtn}</span>
          </button>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bento-card rounded-2xl p-5 space-y-3 border border-amber-500/25">
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-amber-700 dark:text-amber-300">
                {mt.promisesTitle}
              </h2>
              <ul className="space-y-2.5">
                {comparison.promises[lang].map((item) => (
                  <li
                    key={item}
                    className="p-3 rounded-xl bg-amber-500/8 border border-amber-500/20 text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bento-card rounded-2xl p-5 space-y-3 border border-rose-500/25">
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-rose-700 dark:text-rose-300">
                {mt.realityTitle}
              </h2>
              <ul className="space-y-2.5">
                {comparison.realityChecks[lang].map((item) => (
                  <li
                    key={item}
                    className="p-3 rounded-xl bg-rose-500/8 border border-rose-500/20 text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bento-card rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
                <span>{mt.questionsTitle}</span>
              </h3>
              <ul className="space-y-2">
                {comparison.questionsToAsk[lang].map((q) => (
                  <li
                    key={q}
                    className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-2"
                  >
                    <span className="font-mono text-sky-500 font-bold">?</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bento-card rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                <span>{mt.verificationTitle}</span>
              </h3>
              <ul className="space-y-2">
                {comparison.safeVerificationSteps[lang].map((step) => (
                  <li
                    key={step}
                    className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {analysis.indicators.length > 0 && (
            <div className="bento-card rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {mt.indicatorsSectionTitle}
              </h3>
              <div className="space-y-2.5">
                {analysis.indicators.map((ind) => (
                  <div
                    key={ind.id}
                    className={`rounded-xl p-3.5 border space-y-1.5 ${
                      ind.severity === 'critical'
                        ? 'bg-rose-500/10 border-rose-500/30'
                        : ind.severity === 'warning'
                        ? 'bg-amber-500/10 border-amber-500/30'
                        : 'bg-emerald-500/10 border-emerald-500/30'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          {ind.label[lang]}
                        </span>
                        {ind.indicatorCategory && (
                          <span className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 font-mono text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                            {MODULE_TRANSLATIONS[lang].beforeClick.categoryLabels[ind.indicatorCategory]}
                          </span>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded bg-slate-900/10 dark:bg-slate-950 font-mono text-[11px] text-slate-800 dark:text-sky-300 break-all">
                        {ind.evidence}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {ind.explanation[lang]}
                    </p>
                    {ind.legitimateNote && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                        <span className="font-bold">{mt.legitimateNoteLabel}: </span>
                        {ind.legitimateNote[lang]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
