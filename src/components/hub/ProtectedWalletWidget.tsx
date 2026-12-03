import { STAGE_COPY } from '../../data/stageCopy';
import { useState } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';
import type { Language } from '../../types';
import {
  evaluateWalletSimulation,
  type WalletSimOutput,
} from '../../utils/urlAndRiskEngine';

interface ProtectedWalletWidgetProps {
  lang: Language;
}

export function ProtectedWalletWidget({ lang }: ProtectedWalletWidgetProps) {
  const mt = MODULE_TRANSLATIONS[lang].cyberHub.wallet;
  const grantBalance = 47135;
  const [savingsBalance, setSavingsBalance] = useState<number>(85000);
  const [scenario, setScenario] = useState<
    'grant_incoming' | 'normal_outgoing' | 'third_party_p2p'
  >('third_party_p2p');
  const [amount, setAmount] = useState<number>(180000);
  const [simResult, setSimResult] = useState<WalletSimOutput>(() =>
    evaluateWalletSimulation('third_party_p2p', 180000, lang)
  );

  const handleScenarioChange = (
    nextScenario: 'grant_incoming' | 'normal_outgoing' | 'third_party_p2p'
  ) => {
    setScenario(nextScenario);
    const defaultAmt =
      nextScenario === 'grant_incoming'
        ? 47135
        : nextScenario === 'normal_outgoing'
        ? 6500
        : 180000;
    setAmount(defaultAmt);
    setSimResult(evaluateWalletSimulation(nextScenario, defaultAmt, lang));
  };

  const handleRunSimulation = () => {
    setSimResult(evaluateWalletSimulation(scenario, Math.max(0, amount), lang));
  };

  return (
    <div className="space-y-5">
      {/* Explicit Simulation Banner */}
      <div className="rounded-xl px-4 py-3 bg-amber-500/12 border border-amber-500/40 text-xs font-mono font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
        <span>{STAGE_COPY[lang].wallet}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Balances & Controls */}
        <div className="lg:col-span-5 bento-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Wallet className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
            <span>{mt.title}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-sky-500/10 border border-sky-500/25">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {mt.grantLabel}
              </div>
              <div className="text-lg font-extrabold font-mono tabular-nums text-sky-700 dark:text-sky-300 mt-0.5">
                {grantBalance.toLocaleString()} ₸
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {mt.savingsLabel}
              </div>
              <div className="text-lg font-extrabold font-mono tabular-nums text-emerald-700 dark:text-emerald-300 mt-0.5">
                {savingsBalance.toLocaleString()} ₸
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="wallet-savings-input"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              {mt.adjustSavingsLabel}
            </label>
            <input
              id="wallet-savings-input"
              type="number"
              min={0}
              step={1000}
              value={savingsBalance}
              onChange={(e) => setSavingsBalance(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-xl px-3 py-2 text-xs sm:text-sm font-mono bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-white border border-slate-200 dark:border-sky-400/20"
            />
          </div>

          <div className="space-y-2 pt-1 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {mt.scenarioLabel}
            </div>
            {(
              ['grant_incoming', 'normal_outgoing', 'third_party_p2p'] as const
            ).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => handleScenarioChange(sc)}
                aria-pressed={scenario === sc}
                className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  scenario === sc
                    ? sc === 'third_party_p2p'
                      ? 'bg-rose-500/12 border-rose-500/50 text-rose-800 dark:text-rose-200'
                      : 'bg-sky-500/12 border-sky-500/50 text-sky-800 dark:text-sky-200'
                    : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {mt.scenarios[sc]}
              </button>
            ))}
          </div>

          <div className="flex items-end gap-2.5">
            <div className="flex-1 space-y-1">
              <label
                htmlFor="wallet-sim-amount"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                {mt.amountLabel}
              </label>
              <input
                id="wallet-sim-amount"
                type="number"
                min={0}
                step={500}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl px-3 py-2 text-xs sm:text-sm font-mono bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-white border border-slate-200 dark:border-sky-400/20"
              />
            </div>
            <button
              type="button"
              onClick={handleRunSimulation}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {mt.runSimBtn}
            </button>
          </div>
        </div>

        {/* Simulation Outcome */}
        <div className="lg:col-span-7 bento-card rounded-2xl p-5 space-y-4">
          <div
            data-testid="wallet-sim-status"
            className={`p-4 rounded-xl border flex items-start gap-3 ${
              simResult.status === 'frozen_sim'
                ? 'bg-rose-500/12 border-rose-500/45 text-rose-900 dark:text-rose-200'
                : 'bg-emerald-500/12 border-emerald-500/45 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            {simResult.status === 'frozen_sim' ? (
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold uppercase">
                {simResult.status === 'frozen_sim' ? mt.statusFrozenSim : mt.statusSafe}
              </div>
              <div className="text-sm sm:text-base font-extrabold">
                {simResult.title[lang]}
              </div>
            </div>
          </div>

          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            {simResult.indicators[lang].map((ind) => (
              <li key={ind} className="leading-relaxed">
                • {ind}
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                {mt.civilNoteLabel}
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {simResult.civilCodeNote[lang]}
              </p>
            </div>
            <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                {mt.freezeSimLabel}
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {simResult.freezeSimulationNote[lang]}
              </p>
            </div>
          </div>

          <div className="rounded-xl p-3.5 bg-emerald-500/8 border border-emerald-500/25 space-y-1">
            <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              {mt.alternativeLabel}
            </div>
            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
              {simResult.protectedAlternative[lang]}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
