import { STAGE_COPY } from '../data/stageCopy';
import type { Language, ThreatAnalysisResult } from '../types';
import { INPUT_LIMIT_EXCEEDED, NO_EXTERNAL_FACTS } from '../utils/forensicEngine';

export function AnalysisScope({ result, lang }: { result: ThreatAnalysisResult; lang: Language }) {
  const scope = STAGE_COPY[lang];

  return (
    <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
      {result.source && (
        <p className="font-semibold text-amber-800 dark:text-amber-300">
          {result.source === 'demo' ? scope.demoResult : scope.historyPreview}
        </p>
      )}
      {result.coverage.limitExceeded ? (
        <p role="alert">{INPUT_LIMIT_EXCEEDED[lang]}</p>
      ) : (
        <><p>{scope.indexNote}</p><p>{NO_EXTERNAL_FACTS[lang]}</p></>
      )}
    </div>
  );
}
