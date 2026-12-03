import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  FileImage,
  Lock,
  MessageSquareWarning,
  Mic,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Square,
} from 'lucide-react';
import { STAGE_COPY } from '../data/stageCopy';
import { hybridUI } from '../data/hybridCopy';
import { parseSemanticFinding, prepareModelRequest, type SemanticFinding, type ModelError } from '../utils/hybridContract';
import { ScannerOcr } from './ScannerOcr';
import { AnalysisScope } from './AnalysisScope';
import { CONSEQUENCE_TIMELINE, DEMO_PRESETS, type DemoPreset } from '../data/domainData';
import type { Translations } from '../data/translations';
import type { ForensicResult, InputTab, Language, XRayMatch } from '../types';
import { buildLegalReportText, INPUT_LIMIT_EXCEEDED, MAX_ANALYSIS_INPUT_CHARS, scrubPii } from '../utils/forensicEngine';
import { RadialGauge } from './RadialGauge';

interface ThreatScannerViewProps {
  lang: Language;
  t: Translations;
  inputText: string;
  onChangeInputText: (val: string) => void;
  activeTab: InputTab;
  onChangeTab: (tab: InputTab) => void;
  isScanning: boolean;
  result: ForensicResult;
  analyzedText: string;
  onRunScan: (textToScan: string, sourceTab?: InputTab, source?: ForensicResult['source']) => void;
  onSendMarker: (result: ForensicResult, channel: InputTab) => void;
  markerSentForId: string | null;
  onSaveToEvidence: (result: ForensicResult, rawText: string) => void;
  evidenceSavedForId: string | null;
  onOpenSos: () => void;
}

const BASE_BARS = [
  18, 32, 48, 28, 65, 82, 44, 70, 92, 58, 35, 76, 88, 62, 41, 79, 95, 53, 38, 68, 84, 49, 31, 22,
];

export function ThreatScannerView({
  lang,
  t,
  inputText,
  onChangeInputText,
  activeTab,
  onChangeTab,
  isScanning,
  result,
  analyzedText,
  onRunScan,
  onSendMarker,
  markerSentForId,
  onSaveToEvidence,
  evidenceSavedForId,
  onOpenSos,
}: ThreatScannerViewProps) {
  const [selectedMatch, setSelectedMatch] = useState<XRayMatch | null>(null);
  const [activeTimelineIdx, setActiveTimelineIdx] = useState<number>(1);
  const [copyStatus, setCopyStatus] = useState<'copied' | 'failed' | null>(null);

  const copy = hybridUI[lang];
  const localAdapterEnabled = ['127.0.0.1', 'localhost'].includes(window.location.hostname)
    && document.querySelector('meta[name="taza-local-adapter"][content="enabled"]') !== null;
  const [availability, setAvailability] = useState<{ connected: boolean; modelAvailable: boolean } | null>(null);
  const [model, setModel] = useState<{ text: string; finding?: SemanticFinding; error?: ModelError } | null>(null);
  const modelRequest = useRef<{ controller: AbortController; text: string } | null>(null);
  const [modelPending, setModelPending] = useState(false);
  const visibleModel = model?.text === analyzedText ? model : null;

  useEffect(() => {
    if (!localAdapterEnabled) return;
    const controller = new AbortController();
    const refresh = async () => {
      try {
        const response = await fetch('/api/llm/status', { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(4_000)]) });
        const status = await response.json();
        if (!controller.signal.aborted) setAvailability({ connected: status.connected === true, modelAvailable: status.modelAvailable === true });
      } catch {
        if (!controller.signal.aborted) setAvailability({ connected: false, modelAvailable: false });
      }
    };
    void refresh();
    const interval = window.setInterval(refresh, 12_000);
    return () => { controller.abort(); clearInterval(interval); modelRequest.current?.controller.abort(); };
  }, [localAdapterEnabled]);

  const cancelModel = (showNotice = false) => {
    const pending = modelRequest.current;
    if (!pending) return;
    modelRequest.current = null;
    pending.controller.abort();
    setModelPending(false);
    if (showNotice) setModel({ text: pending.text, error: 'cancelled' });
  };

  const runHybrid = async (text: string, tab: InputTab, demo = false) => {
    if (modelRequest.current || isScanning) return;
    setModel(null);
    onRunScan(text, tab, demo ? 'demo' : undefined);
    if (!localAdapterEnabled || text.length > MAX_ANALYSIS_INPUT_CHARS) return;
    const projected = prepareModelRequest(text, lang);
    if (!projected) { setModel({ text, error: 'insufficient_context' }); return; }
    const controller = new AbortController();
    modelRequest.current = { controller, text };
    setModelPending(true);
    const timeout = AbortSignal.timeout(40_000);
    try {
      const response = await fetch('/api/llm/analyze', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projected), signal: AbortSignal.any([controller.signal, timeout]),
      });
      const payload = await response.json();
      const finding = parseSemanticFinding(payload.finding);
      const error: ModelError = ['unavailable', 'model_missing', 'timeout', 'invalid_response', 'busy'].includes(payload.error)
        ? payload.error : 'invalid_response';
      if (!controller.signal.aborted) setModel(finding ? { text, finding } : { text, error });
    } catch {
      if (!controller.signal.aborted) setModel({ text, error: timeout.aborted ? 'timeout' : 'unavailable' });
    } finally {
      if (modelRequest.current?.controller === controller) {
        modelRequest.current = null;
        setModelPending(false);
      }
    }
  };

  // Audio & Deepfake simulator state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioTick, setAudioTick] = useState(0);
  const [activeFlagsCount, setActiveFlagsCount] = useState(0);
  const audioTimerRef = useRef<number | null>(null);

  // Live PII Scrubbing preview on current text input
  const livePii = useMemo(() => scrubPii(inputText.length > MAX_ANALYSIS_INPUT_CHARS ? '' : inputText, lang), [inputText, lang]);

  useEffect(() => {
    setSelectedMatch(result.matches[0] ?? null);
  }, [result]);

  useEffect(() => {
    return () => {
      if (audioTimerRef.current) window.clearInterval(audioTimerRef.current);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);


  const stopAudioSimulation = () => {
    if (audioTimerRef.current) {
      window.clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
  };

  const startAudioSimulation = () => {
    stopAudioSimulation();
    setIsPlayingAudio(true);
    setActiveFlagsCount(1);
    setAudioTick(0);

    const script = t.scanner.audioCallScript;
    onChangeInputText(script);
    cancelModel();
    setModel(null);
    onRunScan(script, 'audio', 'demo');

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utterance = new SpeechSynthesisUtterance(script);
        utterance.lang = lang === 'kz' ? 'kk-KZ' : lang === 'ru' ? 'ru-RU' : 'en-US';
        const localVoice = window.speechSynthesis.getVoices().find((voice) =>
          voice.localService && voice.lang.startsWith(utterance.lang.slice(0, 2))
        );
        if (localVoice) utterance.voice = localVoice;
        utterance.rate = 1.03;
        utterance.pitch = 0.96;
        utterance.onend = () => {
          setIsPlayingAudio(false);
          if (audioTimerRef.current) {
            window.clearInterval(audioTimerRef.current);
            audioTimerRef.current = null;
          }
        };
        if (localVoice) window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback visual simulation continues even if TTS engine is muted/unavailable
      }
    }

    let step = 0;
    audioTimerRef.current = window.setInterval(() => {
      step += 1;
      setAudioTick(step);
      if (step >= 5 && step < 12) setActiveFlagsCount(2);
      if (step >= 12) setActiveFlagsCount(3);
      if (step >= 36) {
        stopAudioSimulation();
      }
    }, 180);
  };

  const handlePresetClick = (preset: DemoPreset) => {
    const text = preset.text[lang];
    onChangeInputText(text);
    if (preset.mode === 'audio') {
      onChangeTab('audio');
      cancelModel();
      setModel(null);
      onRunScan(text, 'audio', 'demo');
    } else {
      onChangeTab('text');
      void runHybrid(text, 'text', true);
    }
  };

  const handleCopyReport = async () => {
    const report = buildLegalReportText(result, lang);
    try {
      await navigator.clipboard.writeText(report);
    } catch {
      setCopyStatus('failed');
      return;
    }
    setCopyStatus('copied');
    window.setTimeout(() => setCopyStatus(null), 2000);
  };

  const activeTimeline = CONSEQUENCE_TIMELINE[activeTimelineIdx] ?? CONSEQUENCE_TIMELINE[0];
  const isMarkerSent = markerSentForId === result.id;
  const isEvidenceSaved = evidenceSavedForId === result.id;

  return (
    <section aria-label={t.nav.scanner} className="space-y-5">
      {/* Compact Hero Strip + 4 KPI Metrics */}
      <div className="bento-card rounded-2xl p-5 sm:p-6 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-sky-500/10 blur-3xl"
        />
        <div className="relative flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="max-w-3xl space-y-1.5">
            <h1 className="text-xl sm:text-2xl lg:text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
              {t.hero.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.hero.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 shrink-0 w-full xl:w-auto">
            {[
              { label: t.hero.kpiLatency, accent: 'text-sky-600 dark:text-sky-300 border-sky-500/25 bg-sky-500/8' },
              { label: t.hero.kpiCriminal, accent: 'text-amber-700 dark:text-amber-300 border-amber-500/30 bg-amber-500/8' },
              { label: t.hero.kpiCivil, accent: 'text-violet-700 dark:text-violet-300 border-violet-500/25 bg-violet-500/8' },
              { label: t.hero.kpiPrivacy, accent: 'text-emerald-700 dark:text-emerald-300 border-emerald-500/30 bg-emerald-500/8' },
            ].map((kpi) => (
              <div
                key={kpi.label}
                title={kpi.label}
                className={`min-w-0 px-2.5 py-2 rounded-xl border text-[11px] sm:text-xs font-mono font-semibold text-center leading-snug break-words flex items-center justify-center tabular-nums ${kpi.accent}`}
              >
                {kpi.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Bento Grid Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT BENTO CARD: Multi-Modal Forensic Console */}
        <div className="lg:col-span-5 bento-card rounded-2xl p-5 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t.scanner.consoleTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.scanner.consoleSubtitle}
            </p>
          </div>

          {/* 3 Input Tabs */}
          <div
            role="tablist"
            aria-label={t.scanner.consoleTitle}
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800"
          >
            {(
              [
                { id: 'text', label: t.scanner.tabs.text, icon: MessageSquareWarning },
                { id: 'screenshot', label: t.scanner.tabs.screenshot, icon: FileImage },
                { id: 'audio', label: t.scanner.tabs.audio, icon: Mic },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 px-1.5 sm:px-2.5 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-sky-500 ${
                    active
                      ? 'bg-white dark:bg-sky-500/20 text-sky-700 dark:text-sky-200 shadow-sm border border-slate-200/80 dark:border-sky-400/35'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="hidden min-[440px]:block w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Live PII Auto-Scrubber Bar */}
          <div
            data-testid="pii-scrubber-status"
            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
              livePii.maskedCount > 0
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                : 'bg-slate-100/80 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Lock className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span className="font-medium truncate">
                {livePii.maskedCount > 0
                  ? `${t.scanner.piiMaskedBadge} ${livePii.maskedCount}`
                  : t.scanner.piiSafeBadge}
              </span>
            </div>
            <span className="hidden sm:inline text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
              0 B PII
            </span>
          </div>

          {/* Never-Enter Sensitive Data Warning */}
          <div className="rounded-xl px-3 py-2 bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="leading-relaxed">{t.scanner.neverEnterWarning}</span>
          </div>

          {/* Tab Panel: TEXT */}
          {activeTab === 'text' && (
            <div className="space-y-3">
              <label htmlFor="threat-input" className="sr-only">
                {t.scanner.textareaLabel}
              </label>
              <textarea
                id="threat-input"
                rows={5}
                value={inputText}
                onChange={(e) => onChangeInputText(e.target.value)}
                placeholder={t.scanner.textareaPlaceholder}
                className="w-full rounded-xl p-3.5 text-sm leading-relaxed bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-sky-400/20 focus:outline-none focus:ring-2 focus:ring-sky-500/50 resize-y"
              />
              {inputText.length > MAX_ANALYSIS_INPUT_CHARS && (
                <p className="text-[11px] font-mono text-amber-700 dark:text-amber-300">
                  {INPUT_LIMIT_EXCEEDED[lang]} ({inputText.length})
                </p>
              )}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void runHybrid(inputText, 'text')}
                  disabled={isScanning || modelPending || inputText.trim().length === 0}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-500"
                >
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  <span>{isScanning ? t.scanner.analyzingBtn : t.scanner.analyzeBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeInputText('');
                    setSelectedMatch(null);
                  }}
                  aria-label={t.scanner.clearBtn}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{t.scanner.clearBtn}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'screenshot' && (
            <ScannerOcr lang={lang} text={inputText} onText={onChangeInputText} analyzing={isScanning || modelPending}
              limit={MAX_ANALYSIS_INPUT_CHARS} onAnalyze={demo => void runHybrid(inputText, 'screenshot', demo)} />
          )}
          {/* Tab Panel: AUDIO & DEEPFAKE */}
          {activeTab === 'audio' && (
            <div className="space-y-3.5 rounded-xl p-4 bg-slate-50 dark:bg-[#060b18] border border-slate-200 dark:border-sky-400/20">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {t.scanner.audioTitle}
                </h3>
                <span className="text-[11px] font-mono text-sky-600 dark:text-sky-400 tabular-nums">
                  {isPlayingAudio ? 'DEMO' : '—'}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300">{STAGE_COPY[lang].audio}</p>
              {/* 24-Bar Frequency Spectrum */}
              <div className="space-y-1.5">
                <div
                  className="h-20 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-800 px-3 py-2 flex items-end justify-between gap-1"
                  aria-label={t.scanner.audioSpectrumLabel}
                  data-testid="audio-spectrum"
                >
                  {BASE_BARS.map((baseHeight, idx) => {
                    const dynamicH = isPlayingAudio
                      ? Math.max(
                          14,
                          Math.min(
                            98,
                            Math.round(
                              baseHeight *
                                (0.55 + 0.55 * Math.abs(Math.sin((audioTick + idx * 0.7) * 0.85)))
                            )
                          )
                        )
                      : Math.round(baseHeight * 0.25);
                    const barColor =
                      idx > 14 && isPlayingAudio
                        ? 'bg-rose-500'
                        : isPlayingAudio
                        ? 'bg-sky-400'
                        : 'bg-slate-700';

                    return (
                      <div
                        key={idx}
                        style={{ height: `${dynamicH}%` }}
                        className={`flex-1 rounded-t-sm transition-all duration-150 ${barColor}`}
                      />
                    );
                  })}
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  <span>{t.scanner.audioSpectrumLabel}</span>
                </div>
              </div>

              {/* Play / Stop Button */}
              <button
                type="button"
                onClick={isPlayingAudio ? stopAudioSimulation : startAudioSimulation}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer ${
                  isPlayingAudio
                    ? 'bg-rose-600 hover:bg-rose-500'
                    : 'bg-violet-600 hover:bg-violet-500'
                }`}
              >
                {isPlayingAudio ? (
                  <>
                    <Square className="w-4 h-4" aria-hidden="true" />
                    <span>{t.scanner.audioStopBtn}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>{t.scanner.audioPlayBtn}</span>
                  </>
                )}
              </button>

              {/* Real-Time Red Flags */}
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {t.scanner.audioFlagsTitle}
                </p>
                <div className="space-y-1.5">
                  {t.scanner.audioFlags.map((flag, idx) => {
                    const lit = activeFlagsCount > idx || result.category === 'VISHING_DEEPFAKE';
                    return (
                      <div
                        key={flag}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
                          lit
                            ? 'bg-rose-500/12 border-rose-500/35 text-rose-700 dark:text-rose-300 font-medium'
                            : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <AlertTriangle
                          className={`w-3.5 h-3.5 shrink-0 ${
                            lit ? 'text-rose-500' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{flag}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 4 One-Click Jury Demo Presets */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t.scanner.presetsLabel}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_PRESETS.map((preset) => {
                const isSafe = preset.severity === 'safe';
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2.5 rounded-xl border text-left text-[11px] sm:text-xs font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-500 ${
                      isSafe
                        ? 'bg-emerald-500/8 border-emerald-500/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/15'
                        : 'bg-rose-500/8 border-rose-500/25 text-slate-800 dark:text-slate-100 hover:border-rose-500/50 hover:bg-rose-500/14'
                    }`}
                  >
                    <span className="truncate">{preset.label[lang]}</span>
                    <span
                      className={`font-mono text-[11px] px-1.5 py-0.5 rounded tabular-nums shrink-0 ${
                        isSafe
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {preset.riskBadge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT BENTO COLUMN: Verdict, X-Ray, 72h Consequence Timeline & Protocol */}
        <div className="lg:col-span-7 space-y-5">
          {/* Verdict + Radial Gauge Bento Card */}
          <div className="bento-card rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-5">
            <RadialGauge
              score={result.score}
              verdict={result.verdict}
              unavailable={result.coverage.limitExceeded}
              label={t.scanner.gaugeRiskLabel}
            />
            <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                <span>{t.scanner.gaugeTitle}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">ID {result.id}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{result.coverage.limitExceeded ? '—' : `${result.latencyMs.toFixed(1)} ms`}</span>
              </div>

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
              <div role="status" className="space-y-1 rounded-xl border border-sky-500/25 p-2.5 text-left text-xs">
                <p>{!localAdapterEnabled ? copy.staticMode : availability ? availability.connected ? copy.connected : copy.offline : 'Ollama…'}
                  {availability?.connected && (' · ' + (availability.modelAvailable ? copy.available : copy.missing))}</p>
                <p className="font-semibold">{modelPending ? copy.pending : visibleModel?.finding ? copy.hybrid : copy.rules}</p>
                {modelPending && <button type="button" onClick={() => cancelModel(true)} className="underline">{copy.cancelModel}</button>}
                {visibleModel?.finding && <p>{visibleModel.finding.uncertainty === 'high' ? copy.inconclusive : copy[visibleModel.finding.scenario]} {copy[visibleModel.finding.uncertainty]}</p>}
                {visibleModel?.error && <p>{visibleModel.error === 'unavailable' ? copy.offline
                  : visibleModel.error === 'model_missing' ? copy.missing : copy[visibleModel.error]}</p>}
                {localAdapterEnabled && <p className="text-slate-500 dark:text-slate-400">{copy.local}</p>}
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-mono text-amber-700 dark:text-amber-300">
                {result.legalArticles.map((art, i) => (
                  <span key={art} className="inline-flex items-center gap-2">
                    {i > 0 && <span className="text-slate-400" aria-hidden="true">·</span>}
                    <span>{art}</span>
                  </span>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-1 text-left text-[11px] text-slate-600 dark:text-slate-300">
                <p>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {t.scanner.confidenceHeader}:{' '}
                  </span>
                  {result.confidenceNote[lang]}
                </p>
                <p>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {t.scanner.falsePositiveHeader}:{' '}
                  </span>
                  {result.falsePositiveNote[lang]}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive X-Ray Highlighter Bento Card */}
          <div className="bento-card rounded-2xl p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t.scanner.xrayTitle}
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t.scanner.xrayHint}
              </span>
            </div>

            <div
              data-testid="xray-terminal"
              className="rounded-xl p-4 bg-slate-900 dark:bg-[#040812] border border-slate-800 dark:border-sky-400/20 text-sm text-slate-100 leading-7 font-mono"
            >
              {result.segments.map((seg, index) =>
                seg.match ? (
                  <button
                    key={`${seg.match.start}-${index}`}
                    type="button"
                    onClick={() => setSelectedMatch(seg.match ?? null)}
                    onMouseEnter={() => setSelectedMatch(seg.match ?? null)}
                    className={`inline px-1.5 py-0.5 mx-0.5 rounded-md font-semibold underline decoration-dotted underline-offset-4 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      seg.match.severity === 'critical'
                        ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50 hover:bg-rose-500/40'
                        : seg.match.severity === 'warning'
                        ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50 hover:bg-amber-500/40'
                        : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50 hover:bg-emerald-500/40'
                    }`}
                  >
                    {seg.text}
                  </button>
                ) : (
                  <span key={index} className="text-slate-200">
                    {seg.text}
                  </span>
                )
              )}
            </div>

            {selectedMatch ? (
              <div
                data-testid="xray-legal-tooltip"
                className="rounded-xl p-3.5 bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-amber-400/30 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {selectedMatch.title[lang]}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span className="font-mono font-semibold text-amber-700 dark:text-amber-300">
                      {selectedMatch.legalCode}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedMatch.explanation[lang]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMatch(null)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 py-1 rounded-lg cursor-pointer shrink-0"
                >
                  {t.scanner.xrayTooltipClose}
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.scanner.xrayEmpty}</p>
            )}
          </div>

          {/* Interactive 72-Hour Consequence Timeline Stepper */}
          <div className="bento-card rounded-2xl p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t.scanner.timelineTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.scanner.timelineSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CONSEQUENCE_TIMELINE.map((step, idx) => {
                const active = activeTimelineIdx === idx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveTimelineIdx(idx)}
                    aria-pressed={active}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-500 ${
                      active
                        ? 'bg-rose-500/12 border-rose-500/50 text-slate-900 dark:text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                      {step.hourLabel[lang]}
                    </div>
                    <div className="text-xs font-semibold mt-0.5 truncate">
                      {step.badge[lang]}
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              data-testid="timeline-detail-panel"
              className="rounded-xl p-4 bg-slate-50 dark:bg-[#070d1d] border border-slate-200 dark:border-rose-500/25 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {activeTimeline.title[lang]}
                </h3>
                <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                  {activeTimeline.impactMetric[lang]}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeTimeline.description[lang]}
              </p>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-1">
                {activeTimeline.legalRef}
              </div>
            </div>
          </div>

          {/* 3-Step Emergency Protocol + Action Buttons */}
          <div className="bento-card rounded-2xl p-5 space-y-4">
            {copyStatus === 'failed' && <p role="alert" className="text-xs text-rose-700 dark:text-rose-300">{STAGE_COPY[lang].copyFailed}</p>}
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {t.scanner.protocolTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {t.scanner.protocolSteps.map((step) => (
                <div
                  key={step.title}
                  className="rounded-xl p-3.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1"
                >
                  <div className="text-xs font-bold text-sky-700 dark:text-sky-300">
                    {step.title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onSendMarker(result, activeTab)}
                disabled={isScanning || isMarkerSent || Boolean(result.source) || !result.coverage.analyzedChars || result.verdict === 'insufficient_data'}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isMarkerSent
                    ? 'bg-emerald-600 text-white cursor-default'
                    : 'bg-sky-600 hover:bg-sky-500 text-white'
                }`}
              >
                {isMarkerSent ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isMarkerSent ? t.scanner.sentToPulseBtn : t.scanner.sendToPulseBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onSaveToEvidence(result, inputText)}
                disabled={isScanning || isEvidenceSaved || Boolean(result.source) || !result.coverage.analyzedChars || inputText !== analyzedText}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isEvidenceSaved
                    ? 'bg-emerald-600 text-white cursor-default'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                }`}
              >
                {isEvidenceSaved ? (
                  <BookmarkCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <BookmarkPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isEvidenceSaved ? t.scanner.savedToEvidenceBtn : t.scanner.saveToEvidenceBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyReport}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-sky-400/25 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copyStatus === 'copied' ? (
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{copyStatus === 'copied' ? t.scanner.copiedReportBtn : t.scanner.copyReportBtn}</span>
              </button>
            </div>
          </div>

          {/* Emergency SOS Quick Access Card */}
          <div className="rounded-2xl p-4 sm:p-5 border border-rose-500/40 bg-rose-500/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-300">
                <Siren className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.scanner.emergencyCardTitle}</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {t.scanner.emergencyCardDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenSos}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-rose-600 hover:bg-rose-500 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Siren className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.scanner.emergencyCardBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
