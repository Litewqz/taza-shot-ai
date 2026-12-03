import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileImage,
  Lock,
  Plus,
  Printer,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { MODULE_TRANSLATIONS } from '../data/moduleTranslations';
import type {
  EvidenceRecord,
  IncidentRecord,
  IncidentStatus,
  Language,
} from '../types';
import { STAGE_COPY } from '../data/stageCopy';
import { scrubPii } from '../utils/forensicEngine';
import {
  compressLocalScreenshotFile,
  exportVerifiedEvidenceBundleJson,
  inspectSensitiveDataInEvidence,
} from '../utils/storageManager';

interface DigitalEvidenceViewProps {
  lang: Language;
  records: EvidenceRecord[];
  incidents: IncidentRecord[];
  onAddEvidence: (record: Omit<EvidenceRecord, 'id' | 'createdAt'>) => void;
  onDeleteEvidence: (id: string) => void;
  onDeleteAllEvidence: () => void;
  onUpdateIncidentStatus: (incidentId: string, status: IncidentStatus) => void;
}

const INCIDENT_STATUS_ORDER: IncidentStatus[] = [
  'NEW',
  'REVIEWING',
  'ACTION_REQUIRED',
  'USER_ACTION_COMPLETED',
  'CLOSED',
];

export function DigitalEvidenceView({
  lang,
  records,
  incidents,
  onAddEvidence,
  onDeleteEvidence,
  onDeleteAllEvidence,
  onUpdateIncidentStatus,
}: DigitalEvidenceViewProps) {
  const mt = MODULE_TRANSLATIONS[lang].evidence;
  const [title, setTitle] = useState('');
  const [rawTranscript, setRawTranscript] = useState('');
  const [extraUrlOrContact, setExtraUrlOrContact] = useState('');
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string | undefined>(undefined);
  const [screenshotName, setScreenshotName] = useState<string | undefined>(undefined);
  const [screenshotError, setScreenshotError] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [maskExport, setMaskExport] = useState<boolean>(true);
  const [exportHashes, setExportHashes] = useState<{
    coreSha256: string;
    fileSha256: string;
    masked: boolean;
  } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const bundleSensitivity = useMemo(
    () => inspectSensitiveDataInEvidence(records),
    [records]
  );

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotError(null);
    const compressed = await compressLocalScreenshotFile(file);
    if (!compressed.ok) {
      setScreenshotError(compressed.error);
      setScreenshotDataUrl(undefined);
      setScreenshotName(undefined);
      if (fileRef.current) fileRef.current.value = '';
      return;
    }
    setScreenshotDataUrl(compressed.dataUrl);
    setScreenshotName(file.name);
  };

  const handleAddManual = (e: FormEvent) => {
    e.preventDefault();
    if (!rawTranscript.trim() && !title.trim()) return;
    const cleanedExtra = extraUrlOrContact.trim();
    const isUrl = /^https?:\/\//i.test(cleanedExtra) || (!cleanedExtra.includes('@') && cleanedExtra.includes('.'));

    onAddEvidence({
      category: 'SUSPICIOUS',
      title: title.trim() || mt.addManualTitle,
      rawTranscript: rawTranscript.trim() || cleanedExtra,
      suspiciousUrls: cleanedExtra && isUrl ? [cleanedExtra] : [],
      contactsOrUsernames: cleanedExtra && !isUrl ? [cleanedExtra] : [],
      screenshotDataUrl,
      screenshotName,
      aiObservations: null,
      completedActions: [],
    });

    setTitle('');
    setRawTranscript('');
    setExtraUrlOrContact('');
    setScreenshotDataUrl(undefined);
    setScreenshotName(undefined);
    setScreenshotError(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleExportJson = async () => {
    if (!maskExport && !window.confirm(STAGE_COPY[lang].rawExport)) return;
    const { json, coreSha256, fileSha256 } = await exportVerifiedEvidenceBundleJson(
      records,
      { maskSensitivePii: maskExport, incidents }
    );
    setExportHashes({ coreSha256, fileSha256, masked: maskExport });

    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taza-shot-evidence-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section aria-label={mt.title} className="space-y-5">
      {/* Header + Actions */}
      <div className="bento-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-sky-700 dark:text-sky-300">
              <Archive className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{{ kz: 'ДӘЛЕЛДЕМЕЛЕР · ЖЕРГІЛІКТІ СЕССИЯ', ru: 'ДОКАЗАТЕЛЬСТВА · ЛОКАЛЬНАЯ СЕССИЯ', en: 'DIGITAL EVIDENCE · LOCAL SESSION' }[lang]}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {mt.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {mt.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
            <button
              type="button"
              onClick={handleExportJson}
              disabled={records.length === 0 && incidents.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-500 disabled:opacity-45 text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{mt.exportJsonBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={records.length === 0 && incidents.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{mt.printBtn}</span>
            </button>
            {records.length > 0 && (
              <button
                type="button"
                onClick={onDeleteAllEvidence}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600/15 text-rose-700 dark:text-rose-300 border border-rose-500/35 hover:bg-rose-600/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{mt.deleteAllBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Export Privacy Controls + Sensitivity Alert */}
        <div className="no-print pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={maskExport}
                onChange={(e) => setMaskExport(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 text-sky-600 focus:ring-sky-500"
              />
              <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
              <span>{mt.maskExportLabel}</span>
            </label>

            {bundleSensitivity.containsSensitivePii && (
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-amber-500/12 border border-amber-500/35 text-amber-800 dark:text-amber-300">
                PII Detected: IIN {bundleSensitivity.iinCount} · Card {bundleSensitivity.cardCount} · Tel {bundleSensitivity.phoneCount}
              </span>
            )}
          </div>

          {maskExport && <p className="text-xs text-slate-600 dark:text-slate-300">{STAGE_COPY[lang].maskedExport}</p>}
          {!maskExport && (
            <div className="rounded-xl px-3.5 py-2.5 bg-rose-500/10 border border-rose-500/35 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{STAGE_COPY[lang].rawExport}</span>
            </div>
          )}

          {exportHashes && (
            <div
              data-testid="evidence-sha256-card"
              className="rounded-xl p-3.5 bg-emerald-500/8 border border-emerald-500/30 space-y-1.5 text-xs"
            >
              <div className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{mt.sha256BadgeTitle}</span>
              </div>
              <div className="font-mono text-[11px] text-slate-700 dark:text-slate-200 break-all">
                <span className="font-bold">{mt.sha256CoreLabel}: </span>
                {exportHashes.coreSha256}
              </div>
              <div className="font-mono text-[11px] text-slate-700 dark:text-slate-200 break-all">
                <span className="font-bold">{mt.sha256FileLabel}: </span>
                {exportHashes.fileSha256}
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {mt.sha256LimitationNote}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add Manual Evidence Form */}
      <form
        onSubmit={handleAddManual}
        className="no-print bento-card rounded-2xl p-5 space-y-3"
      >
        <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
          {mt.addManualTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={mt.manualTitlePlaceholder}
            aria-label={mt.manualTitlePlaceholder}
            className="rounded-xl px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-white border border-slate-200 dark:border-sky-400/20 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
          />
          <input
            type="text"
            value={extraUrlOrContact}
            onChange={(e) => setExtraUrlOrContact(e.target.value)}
            placeholder={mt.manualUrlPlaceholder}
            aria-label={mt.manualUrlPlaceholder}
            className="rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-white border border-slate-200 dark:border-sky-400/20 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
          />
        </div>
        <textarea
          rows={3}
          value={rawTranscript}
          onChange={(e) => setRawTranscript(e.target.value)}
          placeholder={mt.manualTextPlaceholder}
          aria-label={mt.manualTextPlaceholder}
          className="w-full rounded-xl p-3.5 text-xs sm:text-sm bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-white border border-slate-200 dark:border-sky-400/20 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
        />

        {screenshotError && (
          <div className="rounded-xl px-3.5 py-2 bg-rose-500/10 border border-rose-500/35 text-xs text-rose-700 dark:text-rose-300">
            {screenshotError}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-sky-400/20 bg-slate-50 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer hover:border-sky-500/50">
            <FileImage className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
            <span>{screenshotName ? screenshotName : mt.uploadScreenshotLabel}</span>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          <button
            type="submit"
            disabled={!rawTranscript.trim() && !title.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{mt.addManualBtn}</span>
          </button>
        </div>
      </form>

      {/* Unified Incident Records Tracker */}
      <div
        data-testid="incident-tracker-panel"
        className="bento-card rounded-2xl p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
            <span>{mt.incidentsTitle}</span>
          </h2>
          <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
            {incidents.length}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          {mt.incidentStatusNote}
        </p>

        {incidents.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 italic py-2">
            {mt.incidentsEmpty}
          </p>
        ) : (
          <div className="space-y-2.5">
            {incidents.map((inc) => {
              const maskedNotes = inc.notes
                ? scrubPii(inc.notes, lang).sanitizedText
                : '';
              return (
                <div
                  key={inc.id}
                  className="rounded-xl p-3.5 bg-slate-50 dark:bg-[#060b18] border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        <span className="font-bold text-sky-600 dark:text-sky-400">
                          {inc.id}
                        </span>
                        <span>·</span>
                        <span>{(inc.sourceModule ?? 'emergency').toUpperCase()}</span>
                        <span>·</span>
                        <span className="tabular-nums">
                          {(inc.updatedAt ?? inc.createdAt).replace('T', ' ').slice(0, 19)} UTC
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {inc.title[lang]}
                      </div>
                    </div>

                    <label className="no-print flex items-center gap-2 text-xs shrink-0">
                      <span className="text-slate-500 dark:text-slate-400 font-semibold">
                        {mt.incidentStatusLabel}:
                      </span>
                      <select
                        value={inc.status}
                        onChange={(e) =>
                          onUpdateIncidentStatus(inc.id, e.target.value as IncidentStatus)
                        }
                        aria-label={`${mt.incidentStatusLabel} ${inc.id}`}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-mono font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-sky-400/30 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
                      >
                        {INCIDENT_STATUS_ORDER.map((st) => (
                          <option key={st} value={st}>
                            {mt.incidentStatuses[st]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {inc.linkedEvidenceIds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                      <span className="text-slate-500 dark:text-slate-400">
                        {mt.incidentLinkedEvidenceLabel}:
                      </span>
                      {inc.linkedEvidenceIds.map((evId) => (
                        <span
                          key={evId}
                          className="px-2 py-0.5 rounded bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/25"
                        >
                          {evId}
                        </span>
                      ))}
                    </div>
                  )}

                  {maskedNotes && (
                    <p className="text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words">
                      {maskedNotes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Evidence Records List */}
      {records.length === 0 ? (
        <div className="bento-card rounded-2xl p-10 text-center space-y-2">
          <Archive className="w-8 h-8 mx-auto text-slate-400" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {mt.emptyTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {mt.emptyDesc}
          </p>
        </div>
      ) : (
        <div data-testid="evidence-records-list" className="space-y-4">
          {records.map((rec) => {
            const piiInfo = scrubPii(rec.rawTranscript, lang);
            const hasSensitive =
              piiInfo.maskedCount > 0 ||
              /(?:\bcvv\b|\bcvc\b|парол[ьи]|password|pin[-\s]?код|\b1414\b)/i.test(
                rec.rawTranscript
              );
            const isRevealed = Boolean(revealedIds[rec.id]);
            const displayedTranscript =
              hasSensitive && !isRevealed ? piiInfo.sanitizedText : rec.rawTranscript;

            return (
              <article
                key={rec.id}
                className="bento-card rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      <span className="font-bold text-sky-600 dark:text-sky-400">
                        {rec.id}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                        {rec.createdAt.replace('T', ' ').slice(0, 19)} UTC
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/12 text-amber-700 dark:text-amber-300 font-semibold">
                        {rec.category}
                      </span>
                      {hasSensitive && (
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            isRevealed
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {isRevealed ? mt.rawUnmaskedBadge : STAGE_COPY[lang].preview}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {rec.title}
                    </h3>
                  </div>

                  <div className="no-print flex items-center gap-2">
                    {hasSensitive && (
                      <button
                        type="button"
                        onClick={() => toggleReveal(rec.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-sky-400/25 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        {isRevealed ? (
                          <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>{isRevealed ? mt.hideRawBtn : mt.showRawBtn}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDeleteEvidence(rec.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{mt.deleteBtn}</span>
                    </button>
                  </div>
                </div>

                {hasSensitive && (
                  <div className="rounded-xl px-3 py-2 bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-900 dark:text-amber-200 flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                    <span>{mt.piiDetectedWarning}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* STRICT SECTION 1: RAW USER EVIDENCE */}
                  <div className="lg:col-span-7 rounded-xl p-4 bg-slate-50 dark:bg-[#060b18] border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      {mt.rawSectionTitle}
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                        {mt.transcriptLabel}
                      </div>
                      <p className="text-xs sm:text-sm font-mono text-slate-900 dark:text-slate-100 whitespace-pre-wrap break-words leading-relaxed">
                        {displayedTranscript}
                      </p>
                    </div>

                    {rec.suspiciousUrls.length > 0 && (
                      <div>
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                          {mt.urlsLabel}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {rec.suspiciousUrls.map((u) => (
                            <span
                              key={u}
                              className="px-2 py-0.5 rounded bg-rose-500/12 border border-rose-500/30 font-mono text-xs text-rose-700 dark:text-rose-300 break-all"
                            >
                              {u}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {rec.contactsOrUsernames.length > 0 && (
                      <div>
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                          {mt.contactsLabel}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {rec.contactsOrUsernames.map((c) => (
                            <span
                              key={c}
                              className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-xs text-slate-800 dark:text-slate-200"
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {rec.completedActions.length > 0 && (
                      <div>
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                          {mt.actionsLabel}
                        </div>
                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                          {rec.completedActions.map((act) => (
                            <li key={act}>✓ {act}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {rec.screenshotDataUrl && (
                      <div className="pt-1">
                        <img
                          src={rec.screenshotDataUrl}
                          alt={rec.screenshotName || 'Local evidence screenshot preview'}
                          className="max-h-44 rounded-lg border border-slate-200 dark:border-slate-700 object-contain"
                        />
                      </div>
                    )}
                  </div>

                  {/* STRICT SECTION 2: AI / HEURISTIC OBSERVATIONS */}
                  <div className="lg:col-span-5 rounded-xl p-4 bg-amber-500/6 border border-amber-500/25 space-y-2.5">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                      {mt.aiSectionTitle}
                    </div>
                    <p className="text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-1.5 leading-relaxed">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{mt.aiDisclaimer}</span>
                    </p>
                    {rec.aiObservations ? (
                      <div className="space-y-2 pt-1 text-xs">
                        <div className="font-mono font-bold text-slate-900 dark:text-white">
                          {rec.aiObservations.module} · Index {rec.aiObservations.heuristicScore}/100 ({rec.aiObservations.verdict})
                        </div>
                        <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                          {rec.aiObservations.indicators.map((ind) => (
                            <li key={ind}>• {ind}</li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400 italic pt-2">
                        —
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
