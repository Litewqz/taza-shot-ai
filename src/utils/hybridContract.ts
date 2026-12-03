import type { Language } from '../types.ts';

export const MAX_TOKENS = 240;
export const SCENARIOS = ['credential_request', 'money_transfer', 'pressure', 'recruitment', 'unclear'] as const;
export const UNCERTAINTIES = ['high', 'medium'] as const;
export type SemanticFinding = { scenario: typeof SCENARIOS[number]; uncertainty: typeof UNCERTAINTIES[number] };
export type ModelRequest = { language: Language; tokens: string[] };
export type ModelError = 'unavailable' | 'model_missing' | 'timeout' | 'invalid_response' | 'busy' | 'insufficient_context' | 'cancelled';

const vocabulary = new Set(`
no not never don't if only do do-not ask asks give send share transfer forward call reply pay confirm verify stop
code otp password account bank safe money bonus offer job hire hiring salary rent card deposit urgent now immediately
before after message received report reporting example training warning scam fake fraud police help tomorrow meeting
reminder official numbers without asked refused didn't links caller stranger quote quoted poster advice
protect warned warning verification secretly unfamiliar pressure pressured decide checking can't says said nobody offered should story scene listing requested requests demand demands
move debit payment renting lend lending handing use login disclosure disclose coercion
forced insist insisted decision unknown one-time
не нет никогда нельзя только если уже прошу просят просили просит отправь отправьте передать передай сообщить сообщите скажите
код смс пароль перевод перевести переведите деньги карта карту карты счёт счет счёта банк банка безопасный срочно немедленно
необходимо вакансия работа зарплата аренда аренду арендовать оформите подтверждение подтвердите пример обучение предупредили
мошенники мошенничество полиция помощь встреча завтра отказался отказалась договор подтвердить ложный нельзя никому
запретили запрещала предупреждение предупреждении памятка плакат написано приведена предложили попросил потребовали незнакомец незнакомый
сообщайте передавайте переводите одноразовый запросил запрашивал просили требовали решить вынудили пользоваться пользование оплатить банковской банковскую пароля кода давили давлением давление проверка проверки переводов
жоқ емес ешқашан болмайды егер тек қазір дереу шұғыл код құпиясөз пароль бөлісіңіз беріңіз айтпаңыз бермеңіз
жіберіңіз аударыңыз аудармаңыз ақша қаражат аудару аударым карта картаны картасын шот шотқа қауіпсіз банк жұмыс кодты ешкімге
жалақы жалға алу төлем хабарлама растаңыз тексеріңіз мысал оқу алаяқ алаяқтық полиция көмек ертең кездесу
кодын коды растау құпиясөзді картасымен картасының аударуды аударуға жіберуге айтуға болмайтыны болмайтынын ескерту ескертуде
сұрады сұраған талап етті еткен бейтаныс кейіпкерден қысым асықтырып тексермей белгісіз дәйексөз туралы
кіру растаудың кодына қайталап қайта сұрап мәжбүрледі шешім қабылдауға дереу пайдаланғаны ақы жібермеу жаққа
`.trim().split(/\s+/u));

const structuralTokens = ['[omitted]', '[sentence]', '[quote]', '[low_context]'];

const protectedSpans = /(?:\b(?:https?:\/\/|www\.)[^\s<>]+|[\p{L}\d_+.%'-]+@[\p{L}\d.-]+|@[\p{L}\d_.-]+|[\p{L}\d-]+\.[a-z]{2,}(?:[^\s<>]*)?|(?:\+?\d[\d\s().-]{3,}\d))/giu;

/** Preserve coarse structure using fixed markers. No original punctuation or identifiers are sent. */
export function prepareModelRequest(text: string, language: Language): ModelRequest | null {
  const pieces = text.toLowerCase().replace(protectedSpans, ' ')
    .replace(/(?:sms|смс)[- ]код(?=\s|[.!?,;:]|$)/giu, ' код ')
    .replace(/\bone[- ]time password\b/giu, ' otp ')
    .match(/[\p{L}]+(?:['’-][\p{L}]+)*|[.!?…\n«»“”"]/gu) ?? [];
  const tokens: string[] = [];
  let retained = 0;
  let lexical = 0;
  for (const piece of pieces) {
    let token: string;
    if (/^[.!?…\n]$/u.test(piece)) {
      token = '[sentence]';
    } else if (/^[«»“”"]$/u.test(piece)) {
      token = '[quote]';
    } else {
      lexical++;
      token = vocabulary.has(piece) ? piece : '[omitted]';
      if (token !== '[omitted]') retained++;
    }
    if ((!tokens.length && token === '[omitted]') || (structuralTokens.includes(token) && tokens.at(-1) === token)) continue;
    tokens.push(token);
    if (tokens.length > MAX_TOKENS) return null;
  }
  while (tokens.at(-1) === '[omitted]' || tokens.at(-1) === '[sentence]') tokens.pop();
  if (retained < 2) return null;
  if (retained * 3 < lexical || tokens.filter(token => token === '[quote]').length % 2 !== 0) tokens.unshift('[low_context]');
  return tokens.length <= MAX_TOKENS ? { language, tokens } : null;
}

const protectiveCues = new Set([
  'not', 'never', 'no', "don't", "didn't", "can't", 'refused', 'warning', 'warned', 'poster', 'advice', 'nobody',
  'не', 'нет', 'никогда', 'нельзя', 'никому', 'отказался', 'отказалась', 'памятка', 'плакат',
  'запретили', 'запрещала', 'предупреждение', 'предупреждении',
  'жоқ', 'емес', 'ешқашан', 'болмайды', 'болмайтыны', 'болмайтынын', 'айтпаңыз', 'бермеңіз',
  'аудармаңыз', 'ескерту', 'ескертуде', 'жібермеу',
]);
const reportedRequests = new Set([
  'asked', 'requested', 'requests', 'demand', 'demands', 'pressured', 'offered', 'insisted', 'forced', 'попросил', 'запросил', 'запрашивал', 'потребовали', 'требовали', 'предложили', 'давили', 'вынудили',
  'сұрады', 'сұраған', 'сұрап', 'талап', 'асықтырып', 'мәжбүрледі',
]);
const riskObjects = new Set([
  'code', 'otp', 'password', 'money', 'card', 'decide', 'decision', 'immediately',
  'код', 'смс', 'пароль', 'деньги', 'карту', 'карты', 'немедленно',
  'код', 'кодты', 'кодын', 'құпиясөз', 'ақша', 'картасын', 'дереу', 'шешім',
]);

export function qualifySemanticFinding(input: ModelRequest, finding: SemanticFinding): SemanticFinding {
  const sentences: string[][] = [[]];
  for (const token of input.tokens) {
    if (token === '[sentence]') sentences.push([]);
    else sentences.at(-1)!.push(token);
  }
  const cautionOrQuotation = input.tokens.some(token => token === '[quote]' || protectiveCues.has(token));
  const separateRequest = sentences.some(sentence => !sentence.some(token => protectiveCues.has(token))
    && sentence.some(token => reportedRequests.has(token)) && sentence.some(token => riskObjects.has(token)));
  const contextInsufficient = input.tokens.includes('[low_context]') || (cautionOrQuotation && !separateRequest);
  return contextInsufficient || finding.scenario === 'unclear' ? { ...finding, uncertainty: 'high' } : finding;
}

export function parseModelRequest(value: unknown): ModelRequest | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const { language, tokens } = value as Partial<ModelRequest>;
  if (Object.keys(value).length !== 2 || !['kz', 'ru', 'en'].includes(language as Language)
    || !Array.isArray(tokens) || !tokens.length || tokens.length > MAX_TOKENS
    || !tokens.every(token => typeof token === 'string' && (vocabulary.has(token) || structuralTokens.includes(token)))
    || tokens.filter(token => vocabulary.has(token)).length < 2) return null;
  return { language: language as Language, tokens };
}

export function parseSemanticFinding(value: unknown): SemanticFinding | null {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 2) return null;
  const { scenario, uncertainty } = value as SemanticFinding;
  return SCENARIOS.includes(scenario) && UNCERTAINTIES.includes(uncertainty) ? { scenario, uncertainty } : null;
}

export const semanticSchema = {
  type: 'object',
  properties: { scenario: { enum: SCENARIOS }, uncertainty: { enum: UNCERTAINTIES } },
  required: ['scenario', 'uncertainty'],
  additionalProperties: false,
};
