import assert from 'node:assert/strict';
import test from 'node:test';
import { prepareModelRequest, parseModelRequest, parseSemanticFinding, qualifySemanticFinding } from './hybridContract.ts';
import { createOllama, localModel } from '../../server/ollama.ts';

test('PII stays outside the model request while consent and negation words keep their order', () => {
  const input = 'Private Person, private@example.invalid, @privateuser, +7 799 123 45 67, https://site.invalid/secret?token=secret. Never share your code.';
  const request = prepareModelRequest(input, 'en');
  assert.deepEqual(request, { language: 'en', tokens: ['never', 'share', '[omitted]', 'code'] });
  assert.deepEqual(parseModelRequest(request), request);
  assert.equal(parseModelRequest({ ...request, raw: input }), null);
  assert.equal(parseModelRequest({ language: 'en', tokens: ['code', 'private@example.invalid'] }), null);
  assert.equal(prepareModelRequest('code '.repeat(241), 'en'), null);
});

test('the contract rejects extra model fields, invented recommendations and unknown labels', () => {
  assert.equal(parseSemanticFinding({ scenario: 'money_transfer', uncertainty: 'medium', company: 'Unknown' }), null);
  assert.equal(parseSemanticFinding({ scenario: 'guaranteed_safe', uncertainty: 'high' }), null);
  assert.deepEqual(parseSemanticFinding({ scenario: 'unclear', uncertainty: 'high' }), { scenario: 'unclear', uncertainty: 'high' });
});

const request = { language: 'ru', tokens: ['срочно', 'переведите', 'деньги'] } as const;
const input = { language: request.language, tokens: [...request.tokens] };
const installed = () => Response.json({ models: [{ name: localModel, size: 100 }] });
const signal = () => new AbortController().signal;

test('mock Ollama gets only projected tokens at fixed localhost endpoints without tools', async () => {
  const adapter = createOllama(async (url, options) => {
    if (String(url).endsWith('/tags')) return installed();
    assert.equal(url, 'http://127.0.0.1:11435/api/chat');
    assert.equal(options?.redirect, 'error');
    const body = JSON.parse(String(options?.body));
    assert.equal(body.model, localModel);
    assert.equal(body.tools, undefined);
    assert.deepEqual(JSON.parse(body.messages[1].content), input);
    return Response.json({ done: true, message: { content: '{"scenario":"money_transfer","uncertainty":"medium"}' } });
  });
  assert.deepEqual(await adapter.analyze(input, signal()), { finding: { scenario: 'money_transfer', uncertainty: 'medium' } });
});

test('mock Ollama reports unavailable, missing model, timeout and invalid response separately', async () => {
  const unavailable = createOllama(async () => { throw Error('offline'); });
  assert.deepEqual(await unavailable.analyze(input, signal()), { error: 'unavailable' });
  const missing = createOllama(async () => Response.json({ models: [{ name: localModel, size: 100, remote_model: 'cloud' }] }));
  assert.deepEqual(await missing.analyze(input, signal()), { error: 'model_missing' });
  const invalid = createOllama(async url => String(url).endsWith('/tags') ? installed()
    : Response.json({ done: true, message: { content: '{"scenario":"safe","uncertainty":"high"}' } }));
  assert.deepEqual(await invalid.analyze(input, signal()), { error: 'invalid_response' });
  const timeout = createOllama(async (url, options) => {
    if (String(url).endsWith('/tags')) return installed();
    return new Promise<Response>((_resolve, reject) => {
      const hold = setTimeout(() => reject(Error('test failed to abort')), 100);
      options?.signal?.addEventListener('abort', () => { clearTimeout(hold); reject(Error('aborted')); });
    });
  }, 5);
  assert.deepEqual(await timeout.analyze(input, signal()), { error: 'timeout' });
});

test('projection retains sentence boundaries, quoted caution and a later reported request', () => {
  const prepared = prepareModelRequest('Памятка: «не передавайте код». Позже незнакомец попросил сообщить код.', 'ru');
  assert.ok(prepared);
  assert.deepEqual(prepared.tokens, ['памятка', '[quote]', 'не', 'передавайте', 'код', '[quote]', '[sentence]', '[omitted]', 'незнакомец', 'попросил', 'сообщить', 'код']);
});

test('projection retains Kazakh inflections and refusal next to mixed-language tokens', () => {
  const prepared = prepareModelRequest('Растау кодын ешкімге айтпаңыз. Never share the code.', 'kz');
  assert.ok(prepared);
  assert.deepEqual(prepared.tokens, ['растау', 'кодын', 'ешкімге', 'айтпаңыз', '[sentence]', 'never', 'share', '[omitted]', 'code']);
});

test('insufficient projection forces high uncertainty even if the provider is confident', () => {
  assert.equal(prepareModelRequest('завтра', 'ru'), null);
  const prepared = prepareModelRequest('unmapped words fill a completely unexplained setting code reported nowhere', 'en');
  const thin = prepareModelRequest('unnamed material has unknown sequence symbols terms rapidly and code money', 'en');
  assert.equal(prepared, null);
  assert.ok(thin?.tokens.includes('[low_context]'));
  assert.equal(qualifySemanticFinding(thin!, { scenario: 'money_transfer', uncertainty: 'medium' }).uncertainty, 'high');
  assert.equal(qualifySemanticFinding({ language: 'en', tokens: ['meeting', 'tomorrow'] }, { scenario: 'unclear', uncertainty: 'medium' }).uncertainty, 'high');
});

test('advice and bare quotations cannot become a definite model warning', () => {
  const guessed = { scenario: 'credential_request', uncertainty: 'medium' } as const;
  for (const [text, lang] of [
    ['Please do not give the code to another person.', 'en'],
    ['Правило: «не сообщайте пароль».', 'ru'],
    ['Ескертуде кодты бермеңіз деп жазылған.', 'kz'],
    ['The fragment reads “share code”.', 'en'],
  ] as const) {
    const input = prepareModelRequest(text, lang);
    assert.ok(input);
    assert.equal(qualifySemanticFinding(input, guessed).uncertainty, 'high');
  }
  const separateReport = prepareModelRequest('Never share the code. A stranger asked for the code.', 'en');
  assert.ok(separateReport);
  assert.equal(qualifySemanticFinding(separateReport, guessed).uncertainty, 'medium');
});
