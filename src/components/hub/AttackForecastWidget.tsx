import { STAGE_COPY } from '../../data/stageCopy';
import { useState } from 'react';
import { BarChart3, Info } from 'lucide-react';
import { FORECAST_DATASETS } from '../../data/domainData';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';
import type { Language } from '../../types';

interface AttackForecastWidgetProps {
  lang: Language;
}

export function AttackForecastWidget({ lang }: AttackForecastWidgetProps) {
  const mt = MODULE_TRANSLATIONS[lang].cyberHub.forecast;
  const [activeId, setActiveId] = useState<string | null>(null);

  const width = 640;
  const height = 220;
  const padX = 36;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  return (
    <div className="space-y-5">
      <div className="bento-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
              <span>{mt.title}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {STAGE_COPY[lang].forecast}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-300 font-bold">
              {mt.provenanceDemo}
            </span>
          </div>
        </div>

        {/* SVG Multi-Series Educational Wave Chart */}
        <div className="rounded-xl p-4 bg-slate-950 border border-sky-400/20 overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full min-w-[460px] h-52"
            role="img"
            aria-label={mt.title}
          >
            {/* Horizontal grid lines */}
            {[20, 40, 60, 80].map((val) => {
              const y = padY + innerH - (val / 90) * innerH;
              return (
                <g key={val}>
                  <line
                    x1={padX}
                    y1={y}
                    x2={width - padX}
                    y2={y}
                    stroke="rgba(148,163,184,0.16)"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padX - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Day Labels */}
            {mt.days.map((day, idx) => {
              const x = padX + (idx / (mt.days.length - 1)) * innerW;
              return (
                <text
                  key={day}
                  x={x}
                  y={height - 4}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {day}
                </text>
              );
            })}

            {/* Series Lines */}
            {FORECAST_DATASETS.map((ds) => {
              const dimmed = activeId !== null && activeId !== ds.id;
              const points = ds.series
                .map((val, idx) => {
                  const x = padX + (idx / (ds.series.length - 1)) * innerW;
                  const y = padY + innerH - (val / 90) * innerH;
                  return `${x},${y}`;
                })
                .join(' ');

              return (
                <g key={ds.id} style={{ opacity: dimmed ? 0.2 : 1 }}>
                  <polyline
                    fill="none"
                    stroke={ds.color}
                    strokeWidth={activeId === ds.id ? '3.5' : '2.25'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                  />
                  {ds.series.map((val, idx) => {
                    const x = padX + (idx / (ds.series.length - 1)) * innerW;
                    const y = padY + innerH - (val / 90) * innerH;
                    return (
                      <circle
                        key={`${ds.id}-${idx}`}
                        cx={x}
                        cy={y}
                        r={activeId === ds.id ? 4 : 2.8}
                        fill={ds.color}
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Interactive Legend */}
        <div className="flex flex-wrap gap-2">
          {FORECAST_DATASETS.map((ds) => {
            const active = activeId === ds.id;
            return (
              <button
                key={ds.id}
                type="button"
                onClick={() => setActiveId((prev) => (prev === ds.id ? null : ds.id))}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-500/15 border-sky-500/50 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: ds.color }}
                />
                <span>{ds.label[lang]}</span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  {ds.provenance}
                </span>
              </button>
            );
          })}
        </div>

        {/* Methodology & Limitations */}
        <div className="rounded-xl p-4 bg-slate-50 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5 text-xs">
          <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <div className="font-bold text-slate-900 dark:text-white">
              {mt.methodologyTitle}
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {mt.methodologyText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
