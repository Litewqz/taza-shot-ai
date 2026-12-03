import { useState } from 'react';
import { ArrowRight, ShieldAlert, ShieldCheck, UserCheck, Wallet } from 'lucide-react';
import { TRACE_MAP_NODES } from '../data/domainData';
import type { Translations } from '../data/translations';
import type { Language } from '../types';

interface TraceMapViewProps {
  lang: Language;
  t: Translations;
}

export function TraceMapView({ lang, t }: TraceMapViewProps) {
  const [activeNodeId, setActiveNodeId] = useState<string>('student-mule');
  const activeNode =
    TRACE_MAP_NODES.find((n) => n.id === activeNodeId) ?? TRACE_MAP_NODES[1];

  return (
    <section aria-label={t.nav.trace} className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t.trace.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t.trace.subtitle}</p>
      </div>

      {/* Interactive 4-Node Animated Flow */}
      <div className="bento-card rounded-2xl p-5 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-stretch">
          {TRACE_MAP_NODES.map((node, index) => {
            const active = node.id === activeNode.id;
            const isMuleNode = node.stepNumber === 2;
            const borderAccent = active
              ? isMuleNode
                ? 'border-rose-500 bg-rose-500/12 shadow-[0_0_24px_rgba(239,68,68,0.2)]'
                : 'border-sky-500 bg-sky-500/12 shadow-[0_0_24px_rgba(14,165,233,0.18)]'
              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/65 hover:border-sky-400/40';

            return (
              <div key={node.id} className="relative flex items-stretch gap-2">
                <button
                  type="button"
                  onClick={() => setActiveNodeId(node.id)}
                  aria-pressed={active}
                  className={`flex-1 rounded-2xl p-4 border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 focus-visible:outline-2 focus-visible:outline-sky-500 ${borderAccent}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                      0{node.stepNumber}
                    </span>
                    {isMuleNode && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                        {t.trace.breakChainBadge}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {node.title[lang]}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {node.shortDesc[lang]}
                    </p>
                  </div>
                </button>

                {index < TRACE_MAP_NODES.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden md:flex items-center justify-center text-sky-500/70 shrink-0"
                  >
                    <ArrowRight className="w-4 h-4 animate-pulse" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Node Inspector Bento Grid */}
      <div
        data-testid="trace-node-inspector"
        className="grid grid-cols-1 lg:grid-cols-3 gap-5"
      >
        <div className="bento-card rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-700 dark:text-amber-300">
            <Wallet className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.trace.recipientLabel}</span>
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
            {activeNode.recipient[lang]}
          </p>
        </div>

        <div className="bento-card rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.trace.liabilityLabel}</span>
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
            {activeNode.liability[lang]}
          </p>
        </div>

        <div className="bento-card rounded-2xl p-5 space-y-2.5 border-emerald-500/35">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.trace.shieldLabel}</span>
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
            {activeNode.shieldAction[lang]}
          </p>
          <div className="pt-1 flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
            <UserCheck className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
            <span>
              {t.trace.stepLabel} #{activeNode.stepNumber}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
