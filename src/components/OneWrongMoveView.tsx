import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Gamepad2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { MODULE_TRANSLATIONS } from '../data/moduleTranslations';
import { SIMULATOR_SCENARIOS, type SimulatorChoice } from '../data/simulatorScenarios';
import type { Language } from '../types';
import { RadialGauge } from './RadialGauge';

interface OneWrongMoveViewProps {
  lang: Language;
  onUpdateReadinessScore: (score: number) => void;
}

export function OneWrongMoveView({
  lang,
  onUpdateReadinessScore,
}: OneWrongMoveViewProps) {
  const mt = MODULE_TRANSLATIONS[lang].simulator;
  const [stepIdx, setStepIdx] = useState(0);
  const [choicesByScenario, setChoicesByScenario] = useState<
    Record<string, SimulatorChoice>
  >({});
  const [finished, setFinished] = useState(false);

  const currentScenario = SIMULATOR_SCENARIOS[stepIdx];
  const selectedChoice = currentScenario
    ? choicesByScenario[currentScenario.id]
    : undefined;

  const totalScore = useMemo(
    () =>
      Object.values(choicesByScenario).reduce(
        (acc, c) => acc + c.points,
        0
      ),
    [choicesByScenario]
  );

  const handlePickChoice = (choice: SimulatorChoice) => {
    setChoicesByScenario((prev) => ({
      ...prev,
      [currentScenario.id]: choice,
    }));
  };

  const handleNext = () => {
    if (!selectedChoice) return;
    if (stepIdx < SIMULATOR_SCENARIOS.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      const finalScore = Object.values(choicesByScenario).reduce(
        (acc, c) => acc + c.points,
        0
      );
      setFinished(true);
      onUpdateReadinessScore(finalScore);
    }
  };

  const handleRestart = () => {
    setStepIdx(0);
    setChoicesByScenario({});
    setFinished(false);
  };

  const earnedBadges = useMemo(() => {
    const badges: string[] = [];
    if (choicesByScenario['sim-dorm-telegram']?.isOptimal) {
      badges.push(
        lang === 'kz'
          ? 'Kaspi Қалқаны'
          : lang === 'ru'
          ? 'Щит от аренды карт'
          : 'Card-Rental Defender'
      );
    }
    if (choicesByScenario['sim-fake-1414']?.isOptimal) {
      badges.push(
        lang === 'kz'
          ? '1414 Қорғаушысы'
          : lang === 'ru'
          ? 'Защитник от вишинга 1414'
          : '1414 Anti-Vishing Shield'
      );
    }
    if (choicesByScenario['sim-p2p-arbitrage']?.isOptimal) {
      badges.push(
        lang === 'kz'
          ? 'P2P Сарапшысы'
          : lang === 'ru'
          ? 'Анти-P2P транзит'
          : 'Anti-P2P Transit Spotter'
      );
    }
    if (choicesByScenario['sim-fake-internship']?.isOptimal) {
      badges.push(
        lang === 'kz'
          ? 'URL Детекторы'
          : lang === 'ru'
          ? 'Фильтр фишинг-доменов'
          : 'URL Phishing Spotter'
      );
    }
    return badges;
  }, [choicesByScenario, lang]);

  return (
    <section aria-label={mt.title} className="space-y-5">
      {/* Header */}
      <div className="bento-card rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-violet-700 dark:text-violet-300">
          <Gamepad2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>ONE WRONG MOVE · INTERACTIVE SIMULATOR</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {mt.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
          {mt.subtitle}
        </p>
        <div className="rounded-xl px-3.5 py-2.5 bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{mt.disclaimer}</p>
        </div>
        <div className="rounded-xl px-3.5 py-2.5 bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-sky-400/20 text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
          <div className="font-bold text-slate-900 dark:text-white">{mt.methodologyTitle}</div>
          <p className="leading-relaxed">{mt.methodologyText}</p>
        </div>
      </div>

      {/* Progress Strip */}
      <div className="flex items-center gap-2">
        {SIMULATOR_SCENARIOS.map((sc, idx) => {
          const done = Boolean(choicesByScenario[sc.id]);
          const active = !finished && stepIdx === idx;
          return (
            <div
              key={sc.id}
              className={`h-2 flex-1 rounded-full transition-colors ${
                finished || done
                  ? 'bg-emerald-500'
                  : active
                  ? 'bg-sky-500'
                  : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          );
        })}
      </div>

      {!finished && currentScenario ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Scenario Card & Choices */}
          <div className="lg:col-span-6 bento-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-semibold text-sky-600 dark:text-sky-400">
                {currentScenario.channelBadge}
              </span>
              <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                {mt.scoreLabel}: {totalScore}/100
              </span>
            </div>

            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {currentScenario.title[lang]}
            </h2>

            <p className="p-4 rounded-xl bg-slate-50 dark:bg-[#060b18] border border-slate-200 dark:border-sky-400/20 text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
              {currentScenario.prompt[lang]}
            </p>

            <div className="space-y-2.5">
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {mt.chooseLabel}
              </p>
              {currentScenario.choices.map((choice) => {
                const isSelected = selectedChoice?.id === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handlePickChoice(choice)}
                    aria-pressed={isSelected}
                    className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      isSelected
                        ? choice.isOptimal
                          ? 'bg-emerald-500/12 border-emerald-500/55 text-emerald-950 dark:text-emerald-100'
                          : 'bg-rose-500/12 border-rose-500/55 text-rose-950 dark:text-rose-100'
                        : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-sky-500/45'
                    }`}
                  >
                    {choice.label[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback & Consequence Panel */}
          <div className="lg:col-span-6 bento-card rounded-2xl p-5 space-y-4">
            {!selectedChoice ? (
              <div className="py-12 text-center space-y-2 text-slate-500 dark:text-slate-400">
                <ShieldAlert className="w-8 h-8 mx-auto text-sky-500/60" aria-hidden="true" />
                <p className="text-sm font-medium">{mt.chooseLabel}</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div
                  className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${
                    selectedChoice.isOptimal
                      ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-500/12 border-rose-500/40 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {selectedChoice.isOptimal ? (
                    <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="space-y-1">
                    <div className="text-xs font-mono font-bold uppercase">
                      {mt.consequenceTitle} (+{selectedChoice.points} pts)
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed">
                      {selectedChoice.consequence[lang]}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl p-3 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {mt.missedFlagsTitle}
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                      {selectedChoice.missedFlags[lang].map((f) => (
                        <li key={f}>• {f}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl p-3 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {mt.financialSimTitle}
                    </div>
                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                      {selectedChoice.financialRiskSim[lang]}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl p-3 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {mt.legalInfoTitle}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {selectedChoice.legalContext[lang]}
                  </p>
                </div>

                <div className="rounded-xl p-3 bg-emerald-500/8 border border-emerald-500/25 space-y-1">
                  <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    {mt.safeAltTitle}
                  </div>
                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                    {selectedChoice.safeAlternative[lang]}
                  </p>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {stepIdx < SIMULATOR_SCENARIOS.length - 1
                      ? mt.nextScenarioBtn
                      : mt.finishBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Completion Dashboard */
        <div
          data-testid="simulator-results"
          className="bento-card rounded-2xl p-6 space-y-5"
        >
          <div className="flex flex-col md:flex-row items-center gap-6">
            <RadialGauge
              score={totalScore}
              verdict={
                totalScore >= 75
                  ? 'safe'
                  : totalScore >= 40
                  ? 'warning'
                  : 'critical'
              }
              label={mt.scoreLabel}
            />
            <div className="flex-1 space-y-3 text-center md:text-left">
              <div className="text-xs font-mono font-bold text-sky-600 dark:text-sky-400">
                {mt.scoreLabel}: {totalScore} / 100
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {mt.disclaimer}
              </p>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{mt.restartBtn}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
                <span>{mt.badgesTitle}</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {earnedBadges.length === 0 ? (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    0/4 — {mt.restartBtn}
                  </span>
                ) : (
                  earnedBadges.map((b) => (
                    <span
                      key={b}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/12 border border-amber-500/35 text-xs font-bold text-amber-800 dark:text-amber-300"
                    >
                      <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{b}</span>
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                <span>{mt.recommendationsTitle}</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {SIMULATOR_SCENARIOS.map((sc) => {
                  const chosen = choicesByScenario[sc.id];
                  if (!chosen) return null;
                  return (
                    <li key={sc.id} className="leading-relaxed">
                      • {chosen.recommendation[lang]}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
