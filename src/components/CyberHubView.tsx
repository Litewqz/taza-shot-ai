import { useState } from 'react';
import { BarChart3, Radar, UserCheck, Wallet } from 'lucide-react';
import { MODULE_TRANSLATIONS } from '../data/moduleTranslations';
import type {
  Language,
  RadarThreatMarker,
  ScanHistoryEntry,
  StudentProfile,
} from '../types';
import { AttackForecastWidget } from './hub/AttackForecastWidget';
import { LiveThreatRadar } from './hub/LiveThreatRadar';
import { ProtectedWalletWidget } from './hub/ProtectedWalletWidget';
import { StudentProfilePanel } from './hub/StudentProfilePanel';

type HubTab = 'profile' | 'wallet' | 'forecast' | 'radar';

interface CyberHubViewProps {
  lang: Language;
  profile: StudentProfile;
  onUpdateProfile: (next: StudentProfile) => void;
  history: ScanHistoryEntry[];
  onReinspect: (entry: ScanHistoryEntry) => void;
  onExportHistoryToEvidence: (entry: ScanHistoryEntry) => void;
  onClearHistory: () => void;
  onRequestWipeSession: () => void;
  onSubmitRadarMarkerToPulse: (marker: RadarThreatMarker) => void;
}

export function CyberHubView({
  lang,
  profile,
  onUpdateProfile,
  history,
  onReinspect,
  onExportHistoryToEvidence,
  onClearHistory,
  onRequestWipeSession,
  onSubmitRadarMarkerToPulse,
}: CyberHubViewProps) {
  const mt = MODULE_TRANSLATIONS[lang].cyberHub;
  const [activeTab, setActiveTab] = useState<HubTab>('profile');

  const tabs: { id: HubTab; label: string; icon: typeof UserCheck }[] = [
    { id: 'profile', label: mt.tabs.profile, icon: UserCheck },
    { id: 'wallet', label: mt.tabs.wallet, icon: Wallet },
    { id: 'forecast', label: mt.tabs.forecast, icon: BarChart3 },
    { id: 'radar', label: mt.tabs.radar, icon: Radar },
  ];

  return (
    <section aria-label={mt.title} className="space-y-5">
      <div className="bento-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {mt.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{mt.subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label={mt.title}
          className="flex flex-wrap gap-2"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-sky-400/20 hover:border-sky-400/50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'profile' && (
        <StudentProfilePanel
          lang={lang}
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          history={history}
          onReinspect={onReinspect}
          onExportHistoryToEvidence={onExportHistoryToEvidence}
          onClearHistory={onClearHistory}
          onRequestWipeSession={onRequestWipeSession}
        />
      )}

      {activeTab === 'wallet' && <ProtectedWalletWidget lang={lang} />}

      {activeTab === 'forecast' && <AttackForecastWidget lang={lang} />}

      {activeTab === 'radar' && (
        <LiveThreatRadar
          lang={lang}
          onSubmitRadarMarkerToPulse={onSubmitRadarMarkerToPulse}
        />
      )}
    </section>
  );
}
