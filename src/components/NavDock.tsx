import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Archive,
  BriefcaseBusiness,
  Gamepad2,
  GitFork,
  Link2,
  Menu,
  Radar,
  Scale,
  ShieldAlert,
  Siren,
  X,
} from 'lucide-react';
import type { ViewId } from '../types';
import type { Translations } from '../data/translations';

interface NavDockProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  t: Translations;
  sessionScans: number;
  evidenceCount: number;
}

export function NavDock({
  activeView,
  onSelectView,
  t,
  sessionScans,
  evidenceCount,
}: NavDockProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDrawerOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [drawerOpen]);

  const items: {
    id: ViewId;
    label: string;
    shortLabel: string;
    icon: typeof ShieldAlert;
    badge?: string;
    isSos?: boolean;
  }[] = [
    {
      id: 'scanner',
      label: t.nav.scanner,
      shortLabel: t.nav.scannerShort,
      icon: ShieldAlert,
    },
    {
      id: 'before-click',
      label: t.nav.beforeClick,
      shortLabel: t.nav.beforeClickShort,
      icon: Link2,
    },
    {
      id: 'emergency',
      label: t.nav.emergency,
      shortLabel: t.nav.emergencyShort,
      icon: Siren,
      isSos: true,
    },
    {
      id: 'job-truth',
      label: t.nav.jobTruth,
      shortLabel: t.nav.jobTruthShort,
      icon: BriefcaseBusiness,
    },
    {
      id: 'simulator',
      label: t.nav.simulator,
      shortLabel: t.nav.simulatorShort,
      icon: Gamepad2,
    },
    {
      id: 'evidence',
      label: t.nav.evidence,
      shortLabel: t.nav.evidenceShort,
      icon: Archive,
      badge: evidenceCount > 0 ? String(evidenceCount) : undefined,
    },
    {
      id: 'cyber-hub',
      label: t.nav.cyberHub,
      shortLabel: t.nav.cyberHubShort,
      icon: Radar,
    },
    {
      id: 'pulse',
      label: t.nav.pulse,
      shortLabel: t.nav.pulseShort,
      icon: Activity,
      badge: String(sessionScans),
    },
    {
      id: 'trace',
      label: t.nav.trace,
      shortLabel: t.nav.traceShort,
      icon: GitFork,
    },
    {
      id: 'legal',
      label: t.nav.legal,
      shortLabel: t.nav.legalShort,
      icon: Scale,
    },
  ];

  const primaryMobileIds: ViewId[] = [
    'scanner',
    'before-click',
    'emergency',
    'cyber-hub',
  ];
  const mobilePrimaryItems = items.filter((i) => primaryMobileIds.includes(i.id));
  const mobileDrawerItems = items.filter((i) => !primaryMobileIds.includes(i.id));

  const handleSelect = (id: ViewId) => {
    onSelectView(id);
    setDrawerOpen(false);
  };

  return (
    <>
      {/* Desktop Slim Vertical Icon Dock */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex flex-col w-24 shrink-0 border-r border-slate-200/80 dark:border-sky-400/15 bg-white/70 dark:bg-[#070d1d]/80 backdrop-blur-xl py-3 px-2 gap-1.5 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto"
      >
        <nav className="flex flex-col gap-1.5 w-full">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                title={item.label}
                className={`group relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl text-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-500 ${
                  active
                    ? item.isSos
                      ? 'bg-rose-500/20 text-rose-700 dark:text-rose-200 border border-rose-500/50'
                      : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/40 shadow-[0_0_20px_rgba(14,165,233,0.18)]'
                    : item.isSos
                    ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 border border-rose-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <div className="relative">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {item.badge && (
                    <span className="absolute -top-1.5 -right-2.5 px-1 min-w-[16px] h-4 rounded-full bg-sky-600 text-white text-[9px] font-mono font-bold flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-semibold leading-tight tracking-tight whitespace-nowrap max-w-full truncate">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Drawer Sheet for Remaining Modules */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-x-0 bottom-14 z-40 px-3 pb-2">
          <div className="rounded-2xl border border-slate-200 dark:border-sky-400/25 bg-white/95 dark:bg-[#091124]/98 backdrop-blur-xl p-3 shadow-2xl grid grid-cols-3 gap-2">
            {mobileDrawerItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-1 p-2.5 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 border-sky-500/45 text-sky-700 dark:text-sky-300'
                      : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-full">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Bottom Glass Tab Bar (height <= 56px, 4 core views + More drawer toggle) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 border-t border-slate-200 dark:border-sky-400/20 bg-white/92 dark:bg-[#050914]/94 backdrop-blur-xl px-1.5 py-1 grid grid-cols-5 gap-1"
      >
        {mobilePrimaryItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? item.isSos
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                    : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                  : item.isSos
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className="truncate max-w-full">{item.shortLabel}</span>
            </button>
          );
        })}

        <button
          ref={toggleBtnRef}
          type="button"
          onClick={() => setDrawerOpen((o) => !o)}
          aria-expanded={drawerOpen}
          aria-label="More modules"
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            drawerOpen || mobileDrawerItems.some((m) => m.id === activeView)
              ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {drawerOpen ? (
            <X className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Menu className="w-4 h-4" aria-hidden="true" />
          )}
          <span className="truncate max-w-full">
            {mobileDrawerItems.some((m) => m.id === activeView)
              ? items.find((i) => i.id === activeView)?.shortLabel
              : '6+'}
          </span>
        </button>
      </nav>
    </>
  );
}
