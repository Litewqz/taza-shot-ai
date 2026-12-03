import { Moon, Siren, Sun, Trash2 } from 'lucide-react';
import type { ForensicResult, Language } from '../types';
import type { Translations } from '../data/translations';
import { DynamicIsland } from './DynamicIsland';
import { ShieldLogo } from './ShieldLogo';

interface TopBarProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isScanning: boolean;
  lastResult: ForensicResult | null;
  t: Translations;
  onOpenSos: () => void;
  onRequestWipeSession: () => void;
}

const LANG_OPTIONS: { id: Language; label: string }[] = [
  { id: 'kz', label: 'ҚАЗ' },
  { id: 'ru', label: 'РУС' },
  { id: 'en', label: 'ENG' },
];

export function TopBar({
  lang,
  onChangeLang,
  isDark,
  onToggleTheme,
  isScanning,
  lastResult,
  t,
  onOpenSos,
  onRequestWipeSession,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-sky-400/15 bg-white/85 dark:bg-[#050914]/85 backdrop-blur-xl">
      <div className="max-w-[1440px] mx-auto px-2 min-[375px]:px-3 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-1.5 min-[375px]:gap-2 sm:gap-3">
        {/* Left: Brand Logo + ORTAQ 2026 Gold Badge */}
        <div className="flex items-center gap-1.5 min-[375px]:gap-2 sm:gap-3 min-w-0 shrink-0">
          <ShieldLogo className="w-6 h-6 min-[375px]:w-7 min-[375px]:h-7 sm:w-9 sm:h-9 shrink-0" />
          <div className="flex items-center gap-2">
            <span className="text-xs min-[375px]:text-sm sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              TAZA SHOT AI
            </span>
            <span className="hidden xl:inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold tracking-wide border border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 whitespace-nowrap shrink-0">
              {t.brand.badge}
            </span>
          </div>
        </div>

        {/* Center: Dynamic Island Live Status (Desktop) */}
        <div className="hidden md:flex flex-1 justify-center min-w-0">
          <DynamicIsland
            lang={lang}
            isScanning={isScanning}
            lastResult={lastResult}
            idleLabel={t.brand.zeroRetentionIdle}
            idleDesc={t.brand.zeroRetentionDesc}
          />
        </div>

        {/* Right: SOS Button + Language Switcher + Theme + Wipe */}
        <div className="flex items-center gap-1 min-[375px]:gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSos}
            aria-label={t.brand.sosButton}
            className="inline-flex items-center gap-1 min-[375px]:gap-1.5 px-2 min-[375px]:px-2.5 sm:px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[10px] min-[375px]:text-[11px] sm:text-xs font-extrabold tracking-wide shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-rose-400"
          >
            <Siren className="w-3 h-3 min-[375px]:w-3.5 min-[375px]:h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.brand.sosButton}</span>
            <span className="sm:hidden">SOS</span>
          </button>

          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center p-0.5 sm:p-1 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-sky-400/20"
          >
            {LANG_OPTIONS.map((opt) => {
              const active = lang === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeLang(opt.id)}
                  aria-pressed={active}
                  className={`px-1 min-[375px]:px-1.5 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-500 ${
                    active
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.brand.themeLight : t.brand.themeDark}
            title={isDark ? t.brand.themeLight : t.brand.themeDark}
            className="inline-flex items-center justify-center w-7 h-7 min-[375px]:w-8 min-[375px]:h-8 sm:w-9 sm:h-9 rounded-xl border border-slate-200 dark:border-sky-400/20 bg-slate-100 dark:bg-slate-900/90 text-slate-700 dark:text-sky-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-sky-500"
          >
            {isDark ? <Sun className="w-3.5 h-3.5 min-[375px]:w-4 min-[375px]:h-4" /> : <Moon className="w-3.5 h-3.5 min-[375px]:w-4 min-[375px]:h-4" />}
          </button>

          <button
            type="button"
            onClick={onRequestWipeSession}
            aria-label={t.brand.wipeSessionBtn}
            title={t.brand.wipeSessionBtn}
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-slate-200 dark:border-rose-400/25 bg-slate-100 dark:bg-slate-900/90 text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-rose-500"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
