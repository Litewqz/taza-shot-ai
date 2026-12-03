import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { analyzeThreat } from '../src/utils/forensicEngine.ts';
import { prepareModelRequest } from '../src/utils/hybridContract.ts';
import { createOllama, localModel } from '../server/ollama.ts';
import type { Language } from '../src/types.ts';

const holdout = process.argv.includes('--holdout');
const bytes = await readFile(new URL(holdout ? './detection-holdout.json' : './detection-corpus.json', import.meta.url));
const sha256 = createHash('sha256').update(bytes).digest('hex');
const frozen = holdout ? '7abd64486928e00f3ac3ee8a920c2d24373abd139d3650827ae8f0596455faaa'
  : '946064ee2cfcc41d9d32e2682eab111422ec4a8b5b1aa8124cb3bc8ccda6164f';
if (sha256 !== frozen) throw Error('Corpus changed after freezing');
const cases = JSON.parse(bytes.toString()) as { id: string; language: Language; group: string; text: string; expected: string }[];
const adapter = createOllama();
if (!(await adapter.status()).modelAvailable) throw Error('The existing local model must be running on 127.0.0.1:11435');

const started = new Date().toISOString();
const rows = [];
for (const row of cases) {
  let t = performance.now();
  const rules = analyzeThreat(row.text, row.language);
  const heuristicMs = performance.now() - t;
  const heuristicWarning = rules.verdict === 'critical' || rules.verdict === 'warning';
  const projection = prepareModelRequest(row.text, row.language);
  t = performance.now();
  const llm = projection ? await adapter.analyze(projection, new AbortController().signal) : null;
  const modelMs = projection ? performance.now() - t : null;
  const modelWarning = !!(llm?.finding && llm.finding.scenario !== 'unclear' && llm.finding.uncertainty === 'medium');
  rows.push({
    id: row.id, language: row.language, group: row.group, expected: row.expected,
    heuristicWarning, heuristicMs, matchedRuleIds: rules.indicators.map(item => item.id),
    projection, modelWarning, modelMs, finding: llm?.finding ?? null,
    error: llm?.error ?? null, hybridWarning: heuristicWarning || modelWarning,
  });
  if (rows.length % 10 === 0) console.log('Completed', rows.length, '/', cases.length);
}
const output = process.argv.slice(2).find(arg => arg !== '--holdout')
  ?? (holdout ? 'evaluation/detection-holdout-results.json' : 'evaluation/detection-stage5-existing-results.json');
await writeFile(output, JSON.stringify({ started, finished: new Date().toISOString(), model: localModel, sha256, rows }, null, 2) + '\n');
console.log(output);
