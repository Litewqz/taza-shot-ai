import type { VerdictLevel } from '../types';

interface RadialGaugeProps {
  score: number;
  verdict: VerdictLevel;
  label: string;
  unavailable?: boolean;
}

export function RadialGauge({ score, verdict, label, unavailable }: RadialGaugeProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const clamped = unavailable ? 0 : Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    verdict === 'critical'
      ? '#EF4444'
      : verdict === 'warning'
      ? '#F59E0B'
      : '#64748B';

  const glowFilter =
    verdict === 'critical'
      ? 'drop-shadow(0 0 10px rgba(239, 68, 68, 0.55))'
      : verdict === 'warning'
      ? 'drop-shadow(0 0 10px rgba(245, 158, 11, 0.5))'
      : 'none';

  return (
    <div className="relative flex items-center justify-center w-32 h-32 shrink-0">
      <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            filter: glowFilter,
            transition: 'stroke-dashoffset 500ms cubic-bezier(0.16, 1, 0.3, 1), stroke 250ms ease',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white"
          data-testid="risk-score-value"
        >
          {unavailable ? '—' : `${clamped}/100`}
        </span>
        <span className="text-[9px] font-medium text-slate-500 dark:text-slate-400 leading-[1.15] max-w-[88px] px-1 line-clamp-2">
          {label}
        </span>
      </div>
    </div>
  );
}
