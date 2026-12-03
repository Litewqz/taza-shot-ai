import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Link2,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Siren,
} from 'lucide-react';
import { MODULE_TRANSLATIONS } from '../data/moduleTranslations';
import type {
  EvidenceRecord,
  Language,
  ScanHistoryEntry,
} from '../types';
import { analyzeBeforeYouClick } from '../utils/urlAndRiskEngine';
import { INPUT_LIMIT_EXCEEDED, MAX_ANALYSIS_INPUT_CHARS } from '../utils/forensicEngine';
import { AnalysisScope } from './AnalysisScope';
import { RadialGauge } from './RadialGauge';

interface BeforeYouClickViewProps {
  lang: Language;
  initialInput?: string;
  onSaveEvidence: (record: Omit<EvidenceRecord, 'id' | 'createdAt'>) => void;
  onLogHistory: (entry: Omit<ScanHistoryEntry, 'id' | 'timestamp'>) => void;
  onOpenSos: () => void;
}

export function BeforeYouClickView({
  lang,
  initialInput,
  onSaveEvidence,
  onLogHistory,
  onOpenSos,
}: BeforeYouClickViewProps) {
  const mt = MODULE_TRANSLATIONS[lang].beforeClick;
  const defaultInput = initialInput || mt.examples[0].value;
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

  const result = useMemo(() => ({ ...analyzeBeforeYouClick(analyzed.text, lang), source: analyzed.source }), [analyzed, lang]);
  const canSave = !analyzed.source && analyzed.text === input && result.coverage.analyzedChars > 0;

  const handleAnalyze = (value = input) => {
    if (!value.trim()) return;
    const source = value === initialInput ? 'history-preview' : mt.examples.some((example) => example.value === value) ? 'demo' : undefined;
    setAnalyzed({ text: value, source });
    setSavedId(null);
    if (source) return;
    const next = analyzeBeforeYouClick(value, lang);
    if (!next.coverage.analyzedChars) return;
    onLogHistory({
      module: 'before-click',
      category: next.category,
      score: next.score,
      verdict: next.verdict,
      preview: next.pii.sanitizedText.slice(0, 90),
      actionTaken: next.headline[lang],
    });
  };

  const handleExampleClick = (exampleVal: string) => {
    setInput(exampleVal);
    handleAnalyze(exampleVal);
  };

  const handleSaveToEvidence = () => {
    const urls = input.match(/https?:\/\/[^\s]+|(?:[a-z0-9-]+\.)+(?:kz|com|info|net|org|ru|xyz|top|click|ly|cc|gd)(?:\/[^\s]*)?/gi) ?? [];
    const contacts = input.match(/(?:\+?\d[\d\s()-]{8,16}\d|@[a-z0-9_]{4,})/gi) ?? [];
    onSaveEvidence({
      category: result.category,
      title: `Before You Click · ${result.headline[lang]}`,
      rawTranscript: input,
      suspiciousUrls: Array.from(new Set(urls)),
      contactsOrUsernames: Array.from(new Set(contacts)),
      aiObservations: {
        module: 'Before You Click',
        heuristicScore: result.score,
        verdict: result.verdict,
        indicators: result.indicators.map((ind) => `${ind.label[lang]} (${ind.evidence})`),
        disclaimer: result.disclaimer[lang],
      },
      completedActions: [],
    });
    setSavedId(result.id);
  };

  const isSaved = savedId === result.id;

  return (
    <section aria-label={mt.title} className="space-y-5">
      {/* Header + Preliminary Disclaimer */}
      <div className="bento-card rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="space-y-1 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-sky-700 dark:text-sky-300">
              <Link2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>BEFORE YOU CLICK · ZERO AUTO-FETCH</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {mt.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {mt.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSos}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Siren className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{mt.openSosBtn}</span>
          </button>
        </div>

        <div className="rounded-xl px-3.5 py-2.5 bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">{mt.warningBanner}</p>
          </div>
          <p className="leading-relaxed font-semibold pl-6.5">{mt.neverEnterWarning}</p>
          <p className="leading-relaxed text-[11px] text-amber-800 dark:text-amber-300 pl-6.5">
            {mt.localBoundaryNote}
          </p>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Input + Examples */}
        <div className="lg:col-span-5 bento-card rounded-2xl p-5 space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="before-click-input"
              className="block text-sm font-bold text-slate-900 dark:text-white"
            >
              {mt.inputLabel}
            </label>
            <textarea
              id="before-click-input"
              rows={5}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mt.inputPlaceholder}
              className="w-full rounded-xl p-3.5 text-sm leading-relaxed font-mono bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-sky-400/20 focus:outline-none focus:ring-2 focus:ring-sky-500/50 resize-y"
            />
            {input.length > MAX_ANALYSIS_INPUT_CHARS && (
              <p className="text-[11px] font-mono text-amber-700 dark:text-amber-300">
                {INPUT_LIMIT_EXCEEDED[lang]} ({input.length})
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleAnalyze()}
              disabled={input.trim().length === 0}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{mt.analyzeBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInput('');
                setSavedId(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{mt.clearBtn}</span>
            </button>
          </div>

          {/* Local PII Scrubbing Status */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-emerald-500/25 bg-emerald-500/8 text-xs text-emerald-800 dark:text-emerald-300">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                PII Masked: {result.pii.maskedCount}
              </span>
            </span>
            <span className="font-mono text-[11px] shrink-0">Local Browser Only</span>
          </div>

          {/* Educational Examples */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {mt.examplesLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {mt.examples.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handleExampleClick(ex.value)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-sky-400/20 bg-slate-50 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:border-sky-500/50 hover:bg-sky-500/10 transition-colors cursor-pointer text-left"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Structured Diagnostic Output */}
        <div className="lg:col-span-7 space-y-4">
          {/* Score + Verdict */}
          <div className="bento-card rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-5">
            <RadialGauge
              score={result.score}
              verdict={result.verdict}
              unavailable={result.coverage.limitExceeded}
              label={mt.resultScoreLabel}
            />
            <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs sm:text-sm font-bold ${
                  result.verdict === 'critical'
                    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35'
                    : result.verdict === 'warning'
                    ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35'
                    : 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border border-slate-500/30'
                }`}
              >
                {result.verdict === 'safe' ? (
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{result.headline[lang]}</span>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {result.summary[lang]}
              </p>
              <AnalysisScope result={result} lang={lang} />

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSaveToEvidence}
                  disabled={isSaved || !canSave}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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
            </div>
          </div>

          {/* Red Flags & Evidence */}
          <div className="bento-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {mt.redFlagsTitle}
            </h2>
            {result.indicators.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {mt.noRedFlags}
              </p>
            ) : (
              <div className="space-y-2.5">
                {result.indicators.map((ind) => (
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
                            {mt.categoryLabels[ind.indicatorCategory]}
                          </span>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded bg-slate-900/10 dark:bg-slate-950/80 font-mono text-[11px] text-slate-800 dark:text-sky-300 break-all">
                        {mt.evidenceLabel}: {ind.evidence}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {ind.explanation[lang]}
                    </p>
                    {ind.legitimateNote && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed italic">
                        {ind.legitimateNote[lang]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Confidence, False Positives & Safe Next Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bento-card rounded-2xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {mt.confidenceTitle}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {result.confidenceNote[lang]}
              </p>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {mt.falsePositivesTitle}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {result.falsePositiveNote[lang]}
                </p>
              </div>
            </div>

            <div className="bento-card rounded-2xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {mt.safeStepsTitle}
              </h3>
              <ul className="space-y-2">
                {result.recommendedActions[lang].map((step) => (
                  <li
                    key={step}
                    className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
