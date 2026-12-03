import { useState } from 'react';
import { ShieldAlert, ShieldCheck, Lock, Zap } from 'lucide-react';
import { STAGE_COPY } from '../data/stageCopy';
import type { ForensicResult, Language } from '../types';

interface DynamicIslandProps {
  lang: Language;
  isScanning: boolean;
  lastResult: ForensicResult | null;
  idleLabel: string;
  idleDesc: string;
}

export function DynamicIsland({
  lang,
  isScanning,
  lastResult,
  idleLabel,
  idleDesc,
}: DynamicIslandProps) {
  const [expanded, setExpanded] = useState(false);

  const isThreat = lastResult?.verdict === 'critical' || lastResult?.verdict === 'warning';
  const isSafe = lastResult !== null && lastResult.verdict === 'safe';

  return (
    <div className="relative flex justify-center">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-label={
          isScanning
            ? 'Scanning threat status'
            : lastResult
            ? lastResult.islandTitle[lang]
            : idleLabel
        }
        style={{ transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        className={`group relative flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-all duration-300 cursor-pointer whitespace-nowrap max-w-[340px] sm:max-w-[460px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
          expanded ? 'scale-[1.03]' : 'scale-100'
        } ${
          isScanning
            ? 'bg-sky-950/95 text-sky-100 border-sky-400/60 shadow-[0_0_24px_rgba(14,165,233,0.3)]'
            : isThreat
            ? 'bg-rose-950/95 text-rose-100 border-rose-400/60 shadow-[0_0_24px_rgba(239,68,68,0.3)]'
            : isSafe
            ? 'bg-emerald-950/95 text-emerald-100 border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
            : 'bg-slate-900/95 dark:bg-slate-950/90 text-slate-100 border-slate-700/80 dark:border-sky-400/25 shadow-md'
        }`}
      >
        {isScanning ? (
          <Zap className="w-3.5 h-3.5 text-sky-400 shrink-0 animate-pulse" aria-hidden="true" />
        ) : isThreat ? (
          <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" aria-hidden="true" />
        ) : isSafe ? (
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
        ) : (
          <span
            className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_8px_#10B981]"
            aria-hidden="true"
          />
        )}

        <span className="truncate font-mono text-[11px] sm:text-xs tracking-tight">
          {isScanning
            ? lang === 'kz'
              ? 'Жергілікті тексеру жүріп жатыр…'
              : lang === 'ru'
              ? 'Локальная проверка…'
              : 'Running local check…'
            : lastResult
            ? `${lastResult.source === 'demo' ? STAGE_COPY[lang].demoResult + ' · ' : lastResult.source === 'history-preview' ? STAGE_COPY[lang].historyPreview + ' · ' : ''}${lastResult.islandTitle[lang]}`
            : idleLabel}
        </span>

        {lastResult && !lastResult.coverage.limitExceeded && !isScanning && (
          <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white/15 tabular-nums shrink-0">
            {lastResult.score}/100
          </span>
        )}
      </button>

      {expanded && (
        <div
          role="region"
          aria-label="Dynamic Island Details"
          className="absolute top-full mt-2 z-50 w-72 sm:w-88 rounded-2xl p-3.5 text-xs bg-slate-950/95 text-slate-100 border border-sky-400/30 shadow-2xl backdrop-blur-xl transition-all duration-200"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5 font-semibold text-sky-300">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{STAGE_COPY[lang].localProcessing}</span>
            </div>
          </div>
          <p className="mt-2 text-slate-300 leading-relaxed">
            {lastResult ? lastResult.summary[lang] : idleDesc}
          </p>
          {lastResult && !lastResult.coverage.limitExceeded && (
            <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800/80">
              <span>ID: {lastResult.id}</span>
              <span>{lastResult.latencyMs.toFixed(1)} ms</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
