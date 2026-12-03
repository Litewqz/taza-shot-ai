import { STAGE_COPY } from '../../data/stageCopy';
import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Radar,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { RADAR_INITIAL_MARKERS } from '../../data/domainData';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';
import type { Language, RadarThreatMarker } from '../../types';

interface LiveThreatRadarProps {
  lang: Language;
  onSubmitRadarMarkerToPulse: (marker: RadarThreatMarker) => void;
}

export function LiveThreatRadar({
  lang,
  onSubmitRadarMarkerToPulse,
}: LiveThreatRadarProps) {
  const mt = MODULE_TRANSLATIONS[lang].cyberHub.radar;
  const [scope, setScope] = useState<'campus' | 'national'>('campus');
  const [selectedId, setSelectedId] = useState<string>(RADAR_INITIAL_MARKERS[0].id);
  const [submittedIds, setSubmittedIds] = useState<string[]>([]);

  const visibleMarkers = useMemo(
    () => RADAR_INITIAL_MARKERS.filter((m) => m.scope === scope),
    [scope]
  );

  const selectedMarker =
    RADAR_INITIAL_MARKERS.find((m) => m.id === selectedId) ?? visibleMarkers[0];

  const handleScopeChange = (nextScope: 'campus' | 'national') => {
    setScope(nextScope);
    const first = RADAR_INITIAL_MARKERS.find((m) => m.scope === nextScope);
    if (first) setSelectedId(first.id);
  };

  const handleSubmitPulse = (marker: RadarThreatMarker) => {
    onSubmitRadarMarkerToPulse(marker);
    setSubmittedIds((prev) =>
      prev.includes(marker.id) ? prev : [...prev, marker.id]
    );
  };

  const isSubmitted = selectedMarker ? submittedIds.includes(selectedMarker.id) : false;

  return (
    <div className="space-y-5">
      {/* Privacy Banner */}
      <div className="rounded-xl px-4 py-3 bg-emerald-500/10 border border-emerald-500/35 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
        <Lock className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed font-medium">{STAGE_COPY[lang].radar}</p>
      </div>

      <div className="bento-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Radar className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
              <span>{mt.title}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {mt.subtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label={mt.title}
            className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-sky-400/20"
          >
            <button
              type="button"
              onClick={() => handleScopeChange('campus')}
              aria-pressed={scope === 'campus'}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                scope === 'campus'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {mt.scopeCampus}
            </button>
            <button
              type="button"
              onClick={() => handleScopeChange('national')}
              aria-pressed={scope === 'national'}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                scope === 'national'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {mt.scopeNational}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Animated Radar Surface */}
          <div className="lg:col-span-5 flex flex-col items-center gap-2">
            <div
              data-testid="threat-radar-canvas"
              className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-slate-950 border border-sky-400/35 overflow-hidden shadow-[0_0_40px_rgba(14,165,233,0.16)]"
            >
              {/* Concentric rings & crosshairs */}
              <div className="absolute inset-6 rounded-full border border-sky-400/20" />
              <div className="absolute inset-14 rounded-full border border-sky-400/20" />
              <div className="absolute inset-22 rounded-full border border-sky-400/25" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-sky-400/15" />
              <div className="absolute inset-x-0 top-1/2 h-px bg-sky-400/15" />

              {/* Pure CSS Rotating Sweep */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full animate-spin"
                style={{
                  animationDuration: '8s',
                  background:
                    'conic-gradient(from 0deg, rgba(14,165,233,0.28) 0deg, rgba(14,165,233,0) 65deg, rgba(14,165,233,0) 360deg)',
                }}
              />

              {/* Interactive Threat Markers */}
              {visibleMarkers.map((marker) => {
                const active = selectedMarker?.id === marker.id;
                const isVerified = marker.provenance === 'VERIFIED';
                return (
                  <button
                    key={marker.id}
                    type="button"
                    onClick={() => setSelectedId(marker.id)}
                    aria-label={marker.title[lang]}
                    aria-pressed={active}
                    style={{ left: `${marker.xPct}%`, top: `${marker.yPct}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
                      active ? 'scale-125 ring-2 ring-white z-20' : 'hover:scale-110 z-10'
                    } ${
                      isVerified
                        ? 'bg-emerald-500 text-slate-950 shadow-[0_0_14px_rgba(16,185,129,0.7)]'
                        : 'bg-rose-500 text-white shadow-[0_0_14px_rgba(239,68,68,0.7)]'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
              {mt.selectMarkerHint}
            </p>
          </div>

          {/* Selected Marker Card */}
          <div className="lg:col-span-7 space-y-4">
            {selectedMarker && (
              <div
                data-testid="radar-marker-card"
                className="rounded-2xl p-5 bg-slate-50 dark:bg-[#070d1d] border border-slate-200 dark:border-sky-400/25 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded font-mono text-[11px] font-bold ${
                      selectedMarker.provenance === 'VERIFIED'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                        : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35'
                    }`}
                  >
                    {selectedMarker.provenance}
                  </span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {mt.reportTimeLabel}: {selectedMarker.reportTime}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {selectedMarker.title[lang]}
                </h3>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {selectedMarker.description[lang]}
                </p>

                <div className="text-xs font-mono text-sky-700 dark:text-sky-300">
                  {mt.sourceLabel}: {selectedMarker.sourceLabel[lang]}
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {mt.indicatorsLabel}
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {selectedMarker.riskIndicators[lang].map((ind) => (
                      <li key={ind}>• {ind}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl p-3 bg-emerald-500/8 border border-emerald-500/25 text-xs">
                  <span className="font-bold text-emerald-700 dark:text-emerald-300">
                    {mt.actionLabel}:{' '}
                  </span>
                  <span className="text-slate-800 dark:text-slate-100">
                    {selectedMarker.recommendedAction[lang]}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => handleSubmitPulse(selectedMarker)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isSubmitted
                      ? 'bg-emerald-600 text-white cursor-default'
                      : 'bg-sky-600 hover:bg-sky-500 text-white'
                  }`}
                >
                  {isSubmitted ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {isSubmitted ? mt.submittedToPulseBtn : mt.submitToPulseBtn}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
