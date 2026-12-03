import { readFile } from 'node:fs/promises';

const input = JSON.parse(await readFile(process.argv[2] ?? new URL('./detection-results.json', import.meta.url), 'utf8'));
const counts = (rows, key) => {
  const knownPositive = row => !['none', 'unclear'].includes(row.expected);
  return {
    missed: rows.filter(row => knownPositive(row) && !row[key]).length,
    falseWarnings: rows.filter(row => row.expected === 'none' && row[key]).length,
    warningsOnUnclear: rows.filter(row => row.expected === 'unclear' && row[key]).length,
    noWarning: rows.filter(row => !row[key]).length,
  };
};
const percentiles = values => {
  const sorted = [...values].sort((a, b) => a - b);
  if (!sorted.length) return null;
  const at = p => Number(sorted[Math.ceil(sorted.length * p) - 1].toFixed(2));
  return { count: sorted.length, median: at(0.5), p95: at(0.95), max: at(1) };
};
const byLanguage = Object.fromEntries(['kz', 'ru', 'en', 'all'].map(language => {
  const rows = input.rows.filter(row => language === 'all' || row.language === language);
  return [language, {
    heuristic: counts(rows, 'heuristicWarning'),
    hybrid: counts(rows, 'hybridWarning'),
    skippedModel: rows.filter(row => !row.projection).length,
    highUncertainty: rows.filter(row => row.finding?.uncertainty === 'high').length,
    exactModelWarningOnPositive: rows.filter(row => row.modelWarning && row.finding?.scenario === row.expected).length,
  }];
}));
console.log(JSON.stringify({
  byLanguage, errors: input.rows.filter(row => row.error).map(row => ({ id: row.id, error: row.error })),
  heuristicMs: percentiles(input.rows.map(row => row.heuristicMs)),
  modelRouteMs: percentiles(input.rows.flatMap(row => row.modelMs === null ? [] : [row.modelMs])),
}, null, 2));
