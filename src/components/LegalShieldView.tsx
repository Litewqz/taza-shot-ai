import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  PhoneCall,
  Scale,
} from 'lucide-react';
import {
  LEGAL_DISCLAIMER,
  LEGAL_REFERENCES,
  OFFICIAL_CONTACTS,
} from '../data/legalReferences';
import type { Translations } from '../data/translations';
import type { Language } from '../types';

type LegalFilter = 'all' | 'constitution' | 'criminal' | 'civil' | 'hotlines';

interface LegalShieldViewProps {
  lang: Language;
  t: Translations;
}

export function LegalShieldView({ lang, t }: LegalShieldViewProps) {
  const [filter, setFilter] = useState<LegalFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleArticles =
    filter === 'hotlines'
      ? []
      : filter === 'all'
      ? LEGAL_REFERENCES
      : LEGAL_REFERENCES.filter((a) => a.category === filter);

  const showHotlines = filter === 'all' || filter === 'hotlines';

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section aria-label={t.nav.legal} className="space-y-5">
      <div className="space-y-2">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t.legal.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t.legal.subtitle}</p>
        <div className="rounded-xl px-3.5 py-2.5 bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{LEGAL_DISCLAIMER[lang]}</p>
        </div>
      </div>

      {/* Filter Controls */}
      <div
        role="group"
        aria-label={t.legal.title}
        className="flex flex-wrap items-center gap-2"
      >
        {(
          [
            { id: 'all', label: t.legal.filters.all },
            { id: 'constitution', label: t.legal.filters.constitution },
            { id: 'criminal', label: t.legal.filters.criminal },
            { id: 'civil', label: t.legal.filters.civil },
            { id: 'hotlines', label: t.legal.filters.hotlines },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              aria-pressed={active}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-amber-500/40'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Verified Legal Articles Matrix */}
      {visibleArticles.length > 0 && (
        <div
          data-testid="legal-articles-grid"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {visibleArticles.map((article) => (
            <article
              key={article.id}
              className="bento-card rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="font-bold text-amber-700 dark:text-amber-300">
                    {article.codeTag}
                  </span>
                  <Scale className="w-4 h-4 text-amber-500/80 shrink-0" aria-hidden="true" />
                </div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {article.officialTitle[lang]}
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {article.plainExplanation[lang]}
                </p>
                <div className="pt-1 space-y-1 text-xs">
                  <p className="text-sky-700 dark:text-sky-300 leading-relaxed">
                    <span className="font-bold">{t.legal.conditionsLabel}: </span>
                    {article.applicableConditions[lang]}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                    <span className="font-bold">{t.legal.limitationsLabel}: </span>
                    {article.limitations[lang]}
                  </p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-sky-500 underline truncate"
                >
                  <span className="truncate">{article.sourceName}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
                <span className="shrink-0 tabular-nums">
                  {article.revisionUnconfirmed ? { kz: 'Редакцияны нақтылау қажет', ru: 'Редакция требует уточнения', en: 'Current wording needs confirmation' }[lang] : t.legal.verifiedLabel} · {article.verificationDate}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Verified Official RK Channels */}
      {showHotlines && (
        <div className="bento-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t.legal.hotlinesTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.legal.hotlinesSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {OFFICIAL_CONTACTS.map((contact) => {
              const isCopied = copiedId === contact.id;
              const copyPayload = `${contact.contactPrimary} · ${contact.contactSecondary}`;
              return (
                <div
                  key={contact.id}
                  className="rounded-xl p-4 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-sky-400/20 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                      <PhoneCall className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
                      <span>{contact.organizationName[lang]}</span>
                    </div>
                    <div className="font-mono text-sm font-bold text-sky-700 dark:text-sky-300">
                      {contact.contactPrimary} · {contact.contactSecondary}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {contact.purpose[lang]}
                    </p>
                    <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                      {contact.scopeNote[lang]}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      <a
                        href={contact.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-sky-500 underline"
                      >
                        <span>{contact.officialSource}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                      <span>{contact.verificationDate}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(contact.id, copyPayload)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors cursor-pointer"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{isCopied ? t.legal.copiedBtn : t.legal.copyBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
