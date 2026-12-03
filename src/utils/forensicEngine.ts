import type {
  AwarenessMetrics,
  ConfidenceLevel,
  FieldTestEntry,
  ForensicResult,
  Language,
  PiiScrubResult,
  RiskIndicator,
  ThreatCategory,
  VerdictLevel,
  XRayMatch,
  XRaySegment,
} from '../types.ts';
import { STAGE_COPY } from '../data/stageCopy.ts';

const MASK_LABELS: Record<Language, { iin: string; card: string; phone: string }> = {
  kz: {
    iin: '[ЖСН ЖАСЫРЫЛДЫ]',
    card: '[КАРТА ЖАСЫРЫЛДЫ]',
    phone: '[ТЕЛ ЖАСЫРЫЛДЫ]',
  },
  ru: {
    iin: '[ИИН СКРЫТ]',
    card: '[КАРТА СКРЫТА]',
    phone: '[ТЕЛ СКРЫТ]',
  },
  en: {
    iin: '[IIN MASKED]',
    card: '[CARD MASKED]',
    phone: '[PHONE MASKED]',
  },
};

export const PRELIMINARY_DISCLAIMER: Record<Language, string> = {
  kz: 'TAZA SHOT алдын ала эвристикалық тәуекел талдауын ұсынады. Ол веб-сайттың, телефон нөмірінің немесе хабарламаның қауіпсіз екеніне кепілдік бере алмайды.',
  ru: 'TAZA SHOT предоставляет предварительный эвристический анализ риска. Он не гарантирует безопасность веб-сайта, номера телефона или сообщения и не является юридическим заключением.',
  en: 'TAZA SHOT provides preliminary risk analysis. It cannot guarantee that a website, phone number, or message is safe.',
};

/**
 * Scrubs sensitive Kazakhstan PII (16-digit bank cards, KZ phone numbers, 12-digit IINs)
 * locally in memory before forensic pattern scanning.
 */
export function scrubPii(rawText: string, lang: Language = 'ru'): PiiScrubResult {
  const labels = MASK_LABELS[lang];
  let iinCount = 0;
  let cardCount = 0;
  let phoneCount = 0;
  let text = rawText;

  // 1. 16-digit card numbers (with optional spaces or hyphens)
  const cardRegex = /\b(?:\d{4}[-\s]?){3}\d{4}\b/g;
  text = text.replace(cardRegex, () => {
    cardCount += 1;
    return labels.card;
  });

  // 2. Kazakhstan phone numbers (+7 7XX..., 8 7XX..., +7(7XX)...)
  const phoneRegex = /(?:\+7|8)[\s(-]*7\d{2}[\s)-]*\d{3}[-\s]?\d{2}[-\s]?\d{2}\b/g;
  text = text.replace(phoneRegex, () => {
    phoneCount += 1;
    return labels.phone;
  });

  // 3. 12-digit Kazakhstan IIN
  const iinRegex = /\b\d{12}\b/g;
  text = text.replace(iinRegex, () => {
    iinCount += 1;
    return labels.iin;
  });

  return {
    sanitizedText: text,
    maskedCount: iinCount + cardCount + phoneCount,
    iinCount,
    cardCount,
    phoneCount,
  };
}

export const MAX_ANALYSIS_INPUT_CHARS = 16_000;

export const INSUFFICIENT_DATA: Record<Language, string> = {
  kz: 'Бағалауға дерек жеткіліксіз',
  ru: 'Недостаточно данных для оценки',
  en: 'Insufficient data to assess risk',
};

export const INPUT_LIMIT_EXCEEDED: Record<Language, string> = {
  kz: 'Мәтін 16 000 UTF-16 бірлігінен асады. Тексеру жүргізілмеді. Мәтінді бөліктерге бөліп, әрқайсын тексеріңіз.',
  ru: 'В тексте больше 16 000 единиц UTF-16. Проверка не выполнялась. Разделите текст и проверьте каждую часть.',
  en: 'The text exceeds 16,000 UTF-16 code units. No scan ran. Split the text and check each part.',
};

export const NO_EXTERNAL_FACTS: Record<Language, string> = {
  kz: 'Сыртқы растау жүргізілген жоқ. Сәйкестіктер тек енгізілген материалға қатысты.',
  ru: 'Внешняя проверка не выполнялась. Совпадения относятся только к введённому материалу.',
  en: 'No external verification was performed. Matches refer to the supplied material only.',
};

interface TriggerRule {
  id: string;
  pattern: RegExp;
  weight: number;
  category: ThreatCategory;
  severity: 'critical' | 'warning' | 'safe';
  indicatorCategory: NonNullable<RiskIndicator['indicatorCategory']>;
  legalCode: string;
  legalRefId: string;
  title: Record<Language, string>;
  explanation: Record<Language, string>;
  legitimateNote: Record<Language, string>;
}

const TRIGGER_RULES: TriggerRule[] = [
  {
    id: 'rule-card-rental',
    pattern:
      /(аренда\s+kaspi(?:\s+gold)?|аренда\s+карт[ыу]|сдай(?:те)?\s+карт[уы]|картаны\s+жалға|kaspi\s*gold\s*(?:жалға|в\s*аренду)|передача\s+лк|halyk\s+onlinebank\s*(?:жалға|аренда)|rent\s+kaspi(?:\s+gold)?|bank\s+card\s+rent|дроп|дроппер)/gi,
    weight: 48,
    category: 'CARD_MULE',
    severity: 'critical',
    indicatorCategory: 'suspicious_heuristic',
    legalCode: 'ҚР ҚК 232-1-бап / УК РК ст. 232-1',
    legalRefId: 'cc-232-1',
    title: {
      kz: 'Банк картасын немесе ЖҚ жалға алу белгісі',
      ru: 'Индикатор вербовки на аренду банковской карты / ЛК',
      en: 'Bank Card / Online-Banking Rental Indicator',
    },
    explanation: {
      kz: 'Kaspi/Halyk картасын немесе жеке кабинетке қолжетімділікті бөтен тұлғаларға беру жоғары тәуекелге ие. Нақты мән-жайларға байланысты ҚР ҚК 232-1-бабы және ҚР АК 953-бабы бойынша құқықтық салдар туындауы мүмкін.',
      ru: 'Передача карты Kaspi/Halyk или доступа к личному кабинету третьим лицам несет высокий риск вовлечения в незаконный транзит средств. Потенциальные правовые последствия по ст. 232-1 УК РК и ст. 953 ГК РК могут возникать в зависимости от фактов и обстоятельств.',
      en: 'Handing over a Kaspi/Halyk card or banking access carries severe money-mule risks. Potential legal implications under CC RK Art. 232-1 and Civil Code Art. 953 may arise depending on the facts and circumstances.',
    },
    legitimateNote: {
      kz: 'Ресми ЖОО дәрістері, алдын алу жаңалықтары немесе заңды HR жалақы картасы нұсқаулықтары бұл терминдерді ескерту ретінде атауы мүмкін.',
      ru: 'Профилактические статьи, разборы мошенничества или легальные инструкции HR об открытии собственной зарплатной карты иногда содержат похожие слова.',
      en: 'Scam-prevention articles or HR guides explaining how to open your own payroll card may mention these terms descriptively.',
    },
  },
  {
    id: 'rule-clean-transfers',
    pattern:
      /(заливы\s*чистые|белые\s*заливы|залив|грязные\s*деньги|таза\s*аударым|обнал|транзит\s*средств|при[её]м\s+платежей\s+за\s+процент|50\s*000\s*[₸тг]|clean\s*transfers|cashout)/gi,
    weight: 34,
    category: 'CARD_MULE',
    severity: 'critical',
    indicatorCategory: 'suspicious_heuristic',
    legalCode: 'ҚР АК 953-бап / ГК РК ст. 953',
    legalRefId: 'civil-953',
    title: {
      kz: '«Залив» / бөтен аударымдарды өткізу маркері',
      ru: 'Маркер транзита сторонних средств («заливы», «обнал»)',
      en: 'Third-Party Transfer Transit Marker ("Clean Transfers" / Cashout)',
    },
    explanation: {
      kz: 'Үшінші тұлғалардың аударымдарын пайыз үшін қабылдап қайта жіберу ҚР АК 953-бабы (негізсіз баю) аясында азаматтық-құқықтық талап қою тәуекелін тудыруы мүмкін.',
      ru: 'Прием и пересылка платежей третьих лиц за процент может повлечь риск гражданского иска о возврате неосновательного обогащения по ст. 953 ГК РК в зависимости от обстоятельств дела.',
      en: 'Receiving and forwarding third-party funds for a commission may trigger unjust enrichment restitution claims under Civil Code Art. 953 depending on the facts.',
    },
    legitimateNote: {
      kz: 'Заңды төлем агрегаторлары мен кассалар ресми заңды тұлға шартымен, БСН-мен және фискалды чекпен жұмыс істейді, жеке студент картасын қолданбайды.',
      ru: 'Законные платежные агрегаторы работают через официальный договор с ТОО/ИП и фискализацией, а не через личные карты студентов.',
      en: 'Licensed payment processors operate under formal corporate agreements and fiscal receipts, never via personal student bank cards.',
    },
  },
  {
    id: 'rule-p2p-usdt',
    pattern:
      /(p2p[-\s]?связк[аи]|крипто[-\s]?арбитраж|арбитраж\s*без\s*вложений|треугольник|p2p\s*arbitrage|crypto\s*launder|(?:usdt|bybit|binance)[^.!?\n]{0,60}(?:с\s*карты|за\s*процент|на\s*карту|дроп|транзит|связк|обнал|18\+)|(?:с\s*карты|за\s*процент|на\s*карту|дроп|транзит|обнал)[^.!?\n]{0,60}(?:usdt|bybit|binance))/gi,
    weight: 44,
    category: 'P2P_LAUNDERING',
    severity: 'critical',
    indicatorCategory: 'suspicious_heuristic',
    legalCode: 'ҚР ҚК 218-бап / УК РК ст. 218',
    legalRefId: 'cc-218',
    title: {
      kz: 'Күмәнді P2P крипто-транзит индикаторы',
      ru: 'Индикатор сомнительного P2P-транзита (USDT)',
      en: 'Suspicious P2P Crypto Transit Indicator (USDT)',
    },
    explanation: {
      kz: 'Белгісіз қаражатты немесе бөтен карта аударымдарын P2P арқылы USDT-ға айналдыру қаржылық транзит тізбегіне тән. Құқықтық салдар істің мән-жайына байланысты ҚР ҚК 218-бабы шеңберінде қаралуы мүмкін.',
      ru: 'Конвертация чужих переводов в USDT с использованием сторонних карт характерна для транзитных схем. Потенциальные правовые последствия по ст. 218 УК РК зависят от конкретных фактов и обстоятельств.',
      en: 'Converting third-party bank transfers into USDT via P2P chains is characteristic of laundering transit. Legal consequences under CC RK Art. 218 depend on specific facts.',
    },
    legitimateNote: {
      kz: 'Өз қаражатыңызбен лицензияланған алаңдарда оқу немесе заңды сауда жүргізу бөтен ақшаны транзиттеуден бөлек.',
      ru: 'Упоминание криптобирж в образовательных лекциях или при работе исключительно со своими законными средствами в правовом поле РК не является нарушением.',
      en: 'Educational lectures on crypto assets or lawful trading with one’s own funds on compliant platforms differ from third-party transit schemes.',
    },
  },
  {
    id: 'rule-crypto-mention',
    pattern: /\b(?:usdt|bybit|binance|криптоәмиян)\b/gi,
    weight: 10,
    category: 'SUSPICIOUS',
    severity: 'warning',
    indicatorCategory: 'unverified_property',
    legalCode: 'ҚР ҚК 218-бап контексті / Контекст АФМ РК',
    legalRefId: 'cc-218',
    title: {
      kz: 'Крипто-платформа немесе стейблкоин атауы (контекстке байланысты)',
      ru: 'Упоминание крипто-платформы или USDT (зависит от контекста)',
      en: 'Crypto Platform or Stablecoin Mention (Context-Dependent)',
    },
    explanation: {
      kz: 'Мәтінде USDT немесе криптобиржа аталған. Бұл өздігінен қауіпті дегенді білдірмейді, бірақ бөтен тұлғаның қаражатын аудару сұралса сақ болыңыз.',
      ru: 'В тексте упомянуты USDT или криптобиржа. Само по себе это не признак мошенничества — риск возникает при требовании переводить чужие средства.',
      en: 'Message mentions USDT or a crypto exchange. By itself this is benign; risk arises only if asked to convert or forward another person’s funds.',
    },
    legitimateNote: {
      kz: 'Оқу материалдары, блокчейн курстары және жаңалықтар осы терминдерді жиі қолданады.',
      ru: 'Учебные курсы по блокчейну, финтех-новости и аналитика регулярно упоминают данные термины.',
      en: 'University blockchain lectures, fintech news, and market commentary routinely reference these terms.',
    },
  },
  {
    id: 'rule-1414-vishing',
    pattern:
      /(1414|sms[-\s]?код|смс[-\s]?код|құпия\s*код|безопасный\s*счет|қауіпсіз\s*шот|служба\s*безопасности|қауіпсіздік\s*қызметі|деканат|антифрод|egov\s*код|verification\s*code|(?:one[- ]time|login)\s+(?:password|code)|\bOTP\b|код\p{L}{0,4}\s+растау|растау\s+код\p{L}{0,4}|кіру\s+код\p{L}{0,4}|кодты|одноразов\p{L}*\s+код\p{L}*|security\s*department)/giu,
    weight: 44,
    category: 'VISHING_DEEPFAKE',
    severity: 'critical',
    indicatorCategory: 'suspicious_heuristic',
    legalCode: 'ҚР ҚК 190-бап · 205–206-бап / УК РК ст. 190 · 205–206',
    legalRefId: 'cc-190',
    title: {
      kz: '1414 SMS-код сұрауы және жалған өкілдік маркері',
      ru: 'Запрос SMS-кода 1414 / признаки социальной инженерии (СБ, деканат)',
      en: '1414 SMS-Code Request & Impersonation Indicator',
    },
    explanation: {
      kz: 'Бір реттік кодты бөгде адамға айтпаңыз және «қауіпсіз шотқа» ақша аудармаңыз. Алдымен ұйымға ресми арна арқылы өзіңіз хабарласыңыз.',
      ru: 'Не сообщайте одноразовые коды собеседнику и не переводите деньги на «безопасный счёт». Свяжитесь с организацией самостоятельно по официальному каналу.',
      en: 'Keep one-time codes private and do not transfer money to a supposed “safe account”. Contact the organisation yourself using an official channel.',
    },
    legitimateNote: {
      kz: 'Шынайы деканат хабарландырулары мен ресми 1414 SMS хабарламалары кодты бөгде адамға айтуды немесе ақша аударуды талап етпейді.',
      ru: 'Реальные сообщения деканата или 1414 содержат одноразовый код только для самостоятельного ввода в официальном сервисе, но никогда не просят продиктовать его.',
      en: 'Genuine eGov 1414 alerts deliver a code for your own entry on official portals and never ask you to read it aloud.',
    },
  },
  {
    id: 'rule-deepfake-pressure',
    pattern:
      /(дипфейк|deepfake|синтез\s*голоса|неестественн|ии[-\s]?подмена|срочно\s*не\s*клади\s*трубку|не\s*клади\s*трубку|шұғыл\s*өшірмеңіз)/gi,
    weight: 30,
    category: 'VISHING_DEEPFAKE',
    severity: 'critical',
    indicatorCategory: 'suspicious_heuristic',
    legalCode: 'ҚР ҚК 190-бап / УК РК ст. 190',
    legalRefId: 'cc-190',
    title: {
      kz: 'Дауыстық алдау және шұғыл қысым индикаторы',
      ru: 'Признаки голосового дипфейка и давления («не кладите трубку»)',
      en: 'Voice Deepfake & Coercive Urgency Indicator',
    },
    explanation: {
      kz: 'Тұтқаны қоймауды талап ету және жасанды уақыт қысымы сыни тексеруді бұғаттауға бағытталған. Қоңырауды үзіп, ресми нөмір арқылы тексеріңіз.',
      ru: 'Запрет класть трубку и искусственная срочность применяются для подавления критической проверки. Сбросьте вызов и перезвоните по официальному номеру.',
      en: 'Demands not to hang up and artificial urgency are designed to block verification. End the call and verify via an official channel.',
    },
    legitimateNote: {
      kz: 'Дипфейк және киберқауіпсіздік туралы оқу жаттығуларында да осы терминдер кездеседі.',
      ru: 'Образовательные материалы по антифроду и кибербезопасности могут содержать эти термины как примеры угроз.',
      en: 'Cybersecurity training drills and anti-fraud advisories also reference deepfake terminology.',
    },
  },
  {
    id: 'rule-easy-income',
    pattern:
      /(легкий\s*заработок|без\s*опыта|оңай\s*табыс|тез\s*ақша|пассивный\s*доход|18\+|каждый\s*день\s*на\s*карту|easy\s*money|no\s*experience|daily\s*payout)/gi,
    weight: 26,
    category: 'SUSPICIOUS',
    severity: 'warning',
    indicatorCategory: 'suspicious_heuristic',
    legalCode: 'АФМ ҚР ескертуі / Профилактика АФМ РК',
    legalRefId: 'cc-217',
    title: {
      kz: 'Тәжірибесіз жоғары күнделікті табыс уәдесі',
      ru: 'Обещание высокого ежедневного дохода без опыта',
      en: 'Unrealistic Daily Payout Without Experience',
    },
    explanation: {
      kz: 'Кәсіби міндеттерсіз жоғары табыс уәдесі жастарды тарту кезінде жиі кездеседі. Бұл заңсыз екеніне автоматты дәлел емес, бірақ жұмыс берушіні мұқият тексеру қажет.',
      ru: 'Обещание крупных ежедневных выплат без квалификации требует осторожности. Это само по себе не доказывает преступный характер, но указывает на необходимость проверки работодателя.',
      en: 'Promises of high daily pay without qualifications warrant caution. While not proof of illegality on its own, it requires strict employer verification.',
    },
    legitimateNote: {
      kz: 'Кейбір заңды курьерлік, тағылымдама немесе промо-жұмыстар «тәжірибесіз» деген сөзді қолданады; олар еңбек шарты мен БСН арқылы ажыратылады.',
      ru: 'Легальные стажировки и подработки для студентов (доставка, колл-центры) также указывают «без опыта», но всегда оформляются официально с БИН работодателя.',
      en: 'Legitimate student jobs (internships, courier roles) also state "no experience", yet offer transparent BIN registration and written contracts.',
    },
  },
  {
    id: 'rule-official-contract',
    pattern:
      /(трудовой\s*договор|официальн(?:ое|ый)\s*оформление|еңбек\s*шарты|ресми\s*түрде|бюджет\s*жобасы|official\s*contract|labor\s*contract|enbek\.kz|hh\.kz)/gi,
    weight: -25,
    category: 'SAFE',
    severity: 'safe',
    indicatorCategory: 'observable_technical',
    legalCode: 'ҚР Еңбек кодексі · Ата Заң 29-бап',
    legalRefId: 'const-29',
    title: {
      kz: 'Ресми еңбек ресімдеуі туралы сілтеме',
      ru: 'Упоминание официального оформления по ТК РК',
      en: 'Reference to Official Labor Contract Onboarding',
    },
    explanation: {
      kz: 'Еңбек шарты мен ресми арналарды көрсету оң белгі, алайда шарттар мен жұмыс берушінің БСН-ін бөлек тексеру қажет.',
      ru: 'Упоминание трудового договора — позитивный маркер, однако все равно рекомендуется проверить БИН работодателя и не передавать личные банковские карты.',
      en: 'Mentioning a formal labor contract is a positive sign, though employer registration should still be independently verified.',
    },
    legitimateNote: {
      kz: 'Шарттың болуы құқықтық қорғанысты арттырады, бірақ ешқашан карта мен 1414 кодын сұрамауы тиіс.',
      ru: 'Наличие трудового договора соответствует норме права, но не отменяет проверки реквизитов работодателя.',
      en: 'Written contracts support lawful employment, though you should still avoid sharing personal bank cards or OTPs.',
    },
  },
];

function buildSegments(text: string, matches: XRayMatch[]): XRaySegment[] {
  if (matches.length === 0) {
    return [{ text }];
  }

  const sorted = [...matches].sort((a, b) => a.start - b.start || b.end - a.end);
  const nonOverlapping: XRayMatch[] = [];
  let cursor = 0;

  for (const m of sorted) {
    if (m.start >= cursor) {
      nonOverlapping.push(m);
      cursor = m.end;
    }
  }

  const segments: XRaySegment[] = [];
  let pos = 0;

  for (const m of nonOverlapping) {
    if (m.start > pos) {
      segments.push({ text: text.slice(pos, m.start) });
    }
    segments.push({
      text: text.slice(m.start, m.end),
      match: m,
    });
    pos = m.end;
  }

  if (pos < text.length) {
    segments.push({ text: text.slice(pos) });
  }

  return segments;
}

// Scope the existing credential rule to the sentence containing the cue.
// A neutral mention or a caution alone carries no weight.
const REQUEST_CUE = /(?:\b(?:ask(?:ed|s)?|request(?:ed|s)?|demand(?:ed|s)?|send|share|give|read out|tell|confirm|move|transfer)\b|попрос\p{L}*|просят|запрос\p{L}*|потреб\p{L}*|сообщ\p{L}*|переда\p{L}*|подтверд\p{L}*|продикту\p{L}*|введ\p{L}*|перевед\p{L}*|сұра\p{L}*|талап\s+ет\p{L}*|жібер\p{L}*|аудар\p{L}*|раста\p{L}*|айтыңыз|беріңіз)/iu;
const PROTECTIVE_CUE = /(?:\b(?:never|nobody)\b|\b(?:do not|don't|should not)\s+(?:give|send|share|disclose|transfer|tell|read out)\b|(?<!\p{L})(?:никогда|никому|нельзя)(?!\p{L})|(?<!\p{L})не\s+(?:сообщ|переда|подтверд|продикту|ввод|перевод|отправ)\p{L}*|предупрежден\p{L}*|памятк\p{L}*|ешкімге|болмай\p{L}*|айтпа\p{L}*|берме\p{L}*|жіберме\p{L}*|аударма\p{L}*|ескерт\p{L}*|жадынама)/iu;

export function analyzeThreat(rawText: string, lang: Language = 'ru'): ForensicResult {
  const startedAt = performance.now();
  const limitExceeded = rawText.length > MAX_ANALYSIS_INPUT_CHARS;
  const acceptedText = limitExceeded ? '' : rawText.trim();
  const pii = scrubPii(acceptedText, lang);
  const targetText = pii.sanitizedText;
  const coverage = {
    inputChars: rawText.length,
    analyzedChars: acceptedText.length,
    limitExceeded,
  };

  const clauses = Array.from(targetText.matchAll(/[^.!?;\n]+/gu), match => ({
    start: match.index, end: match.index + match[0].length, text: match[0],
  }));
  const matches: XRayMatch[] = [];
  const matchedRules: { rule: TriggerRule; phrase: string }[] = [];

  let riskScore = 0;
  let criticalWeight = 0;
  let contextualWeight = 0;
  let safeWeight = 0;
  const categoryScores: Record<ThreatCategory, number> = {
    CARD_MULE: 0,
    P2P_LAUNDERING: 0,
    VISHING_DEEPFAKE: 0,
    URL_PHISHING: 0,
    JOB_RECRUITMENT: 0,
    SUSPICIOUS: 0,
    SAFE: 0,
    INSUFFICIENT_DATA: 0,
  };

  for (const rule of TRIGGER_RULES) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let execMatch: RegExpExecArray | null;
    let matchedRuleOnce = false;

    let clauseIndex = 0;
    while ((execMatch = regex.exec(targetText)) !== null) {
      if (rule.id === 'rule-1414-vishing') {
        while (clauses[clauseIndex]?.end <= execMatch.index) clauseIndex++;
        const clause = clauses[clauseIndex];
        if (!clause || clause.start > execMatch.index || !REQUEST_CUE.test(clause.text) || PROTECTIVE_CUE.test(clause.text)) continue;
      }
      const phrase = execMatch[0];
      matches.push({
        start: execMatch.index,
        end: execMatch.index + phrase.length,
        phrase,
        severity: rule.severity,
        title: rule.title,
        explanation: rule.explanation,
        legalCode: rule.legalCode,
      });

      if (!matchedRuleOnce) {
        matchedRules.push({ rule, phrase });
        if (rule.weight > 15) {
          criticalWeight += rule.weight;
          categoryScores[rule.category] += rule.weight;
        } else if (rule.weight > 0) {
          contextualWeight += rule.weight;
          categoryScores[rule.category] += rule.weight;
        } else {
          safeWeight += Math.abs(rule.weight);
          categoryScores.SAFE += Math.abs(rule.weight);
        }
        matchedRuleOnce = true;
      } else if (rule.weight > 15) {
        criticalWeight += 8;
        categoryScores[rule.category] += 8;
      }
    }
  }

  if (criticalWeight > 0) {
    riskScore = Math.min(
      98,
      Math.max(38, 18 + criticalWeight + contextualWeight - Math.floor(safeWeight * 0.2))
    );
  } else if (contextualWeight > 0) {
    riskScore = Math.min(28, Math.max(8, 12 + contextualWeight - Math.floor(safeWeight * 0.4)));
  }

  let primaryCategory: ThreatCategory = 'INSUFFICIENT_DATA';
  if (criticalWeight > 0) {
    const ordered: ThreatCategory[] = ['CARD_MULE', 'VISHING_DEEPFAKE', 'P2P_LAUNDERING', 'SUSPICIOUS'];
    let bestScore = -1;
    for (const cat of ordered) {
      if (categoryScores[cat] > bestScore) {
        bestScore = categoryScores[cat];
        primaryCategory = cat;
      }
    }
  } else if (contextualWeight > 0) {
    primaryCategory = 'SUSPICIOUS';
  }

  const verdict: VerdictLevel =
    riskScore >= 70 ? 'critical' : riskScore > 0 ? 'warning' : 'insufficient_data';

  const confidence: ConfidenceLevel =
    matchedRules.filter((r) => r.rule.weight > 15).length >= 2
      ? 'high'
      : matchedRules.some((r) => r.rule.weight > 15)
      ? 'medium'
      : 'low';

  const legalSet = new Set<string>();
  for (const m of matches) {
    if (m.severity !== 'safe') {
      legalSet.add(m.legalCode);
    }
  }
  const segments = buildSegments(targetText, matches);
  const nonOverlappingMatches = segments.filter((s) => s.match).map((s) => s.match as XRayMatch);

  const indicators: RiskIndicator[] = matchedRules.map(({ rule, phrase }) => ({
    id: rule.id,
    label: rule.title,
    severity: rule.severity,
    evidence: phrase,
    explanation: rule.explanation,
    legalRefId: rule.legalRefId,
    indicatorCategory: rule.indicatorCategory,
    legitimateNote: rule.legitimateNote,
  }));

  const headlines: Record<ThreatCategory, Record<Language, string>> = {
    CARD_MULE: {
      kz: 'ДРОППЕРЛІК ТӘУЕКЕЛІНІҢ ЖОҒАРЫ ИНДИКАТОРЛАРЫ',
      ru: 'ВЫСОКИЕ ИНДИКАТОРЫ ВЕРБОВКИ В ДРОППЕРСТВО',
      en: 'HIGH-RISK MONEY-MULE INDICATORS DETECTED',
    },
    P2P_LAUNDERING: {
      kz: 'P2P КРИПТО-ТРАНЗИТ ТӘУЕКЕЛ ИНДИКАТОРЛАРЫ',
      ru: 'ИНДИКАТОРЫ СОМНИТЕЛЬНОГО P2P-ТРАНЗИТА',
      en: 'SUSPICIOUS P2P CRYPTO TRANSIT INDICATORS',
    },
    VISHING_DEEPFAKE: {
      kz: 'БІР РЕТТІК КОДТЫ СҰРАУ НЕМЕСЕ ҚЫСЫМ БЕЛГІЛЕРІ',
      ru: 'ПРИЗНАКИ ЗАПРОСА ОДНОРАЗОВОГО КОДА ИЛИ ДАВЛЕНИЯ',
      en: 'ONE-TIME CODE REQUEST OR PRESSURE INDICATORS',
    },
    URL_PHISHING: {
      kz: 'КҮМӘНДІ СІЛТЕМЕ ИНДИКАТОРЛАРЫ',
      ru: 'ИНДИКАТОРЫ ПОДОЗРИТЕЛЬНОЙ ССЫЛКИ',
      en: 'SUSPICIOUS URL INDICATORS',
    },
    JOB_RECRUITMENT: {
      kz: 'КҮМӘНДІ ЖҰМЫС ҰСЫНЫСЫ ИНДИКАТОРЛАРЫ',
      ru: 'ИНДИКАТОРЫ РИСКОВАННОЙ ВАКАНСИИ',
      en: 'RISKY RECRUITMENT INDICATORS',
    },
    SUSPICIOUS: {
      kz: 'КҮМӘНДІ ҚАРЖЫЛЫҚ ҰСЫНЫС ИНДИКАТОРЫ',
      ru: 'ПОДОЗРИТЕЛЬНЫЕ МАРКЕРЫ ДОХОДА',
      en: 'SUSPICIOUS RECRUITMENT MARKERS',
    },
    INSUFFICIENT_DATA: INSUFFICIENT_DATA,
    SAFE: {
      kz: 'ҚАУІП ИНДИКАТОРЛАРЫ ТАБЫЛМАДЫ',
      ru: 'ЯВНЫХ ИНДИКАТОРОВ УГРОЗ НЕ ОБНАРУЖЕНО',
      en: 'NO KNOWN THREAT INDICATORS DETECTED',
    },
  };

  const summaries: Record<ThreatCategory, Record<Language, string>> = {
    CARD_MULE: {
      kz: 'Мәтінде карта жалдау немесе бөтен аударымдарды өткізу маркерлері анықталды. Нақты мән-жайларға байланысты ҚР ҚК 232-1-бабы және ҚР АК 953-бабы бойынша құқықтық тәуекелдер туындауы мүмкін.',
      ru: 'Выявлены текстовые индикаторы аренды карты или транзита переводов. Потенциальные правовые последствия по ст. 232-1 УК РК и ст. 953 ГК РК могут возникать в зависимости от фактов и обстоятельств.',
      en: 'Textual indicators of card rental or third-party transfer transit were flagged. Potential legal implications under CC RK Art. 232-1 and Civil Code Art. 953 may arise depending on the facts and circumstances.',
    },
    P2P_LAUNDERING: {
      kz: 'Бөтен қаражатты P2P арқылы USDT-ға айналдыру белгілері бар. Құқықтық тәуекелдер нақты мән-жайларға байланысты туындауы мүмкін.',
      ru: 'Обнаружены индикаторы транзита чужих переводов через P2P (USDT). Такой сценарий может нести риски по ст. 218 УК РК и ст. 953 ГК РК в зависимости от обстоятельств.',
      en: 'Indicators of routing third-party transfers through P2P USDT were found. Potential legal risks under CC RK Art. 218 and Civil Code Art. 953 depend on the facts.',
    },
    VISHING_DEEPFAKE: {
      kz: 'Бір реттік кодты сұрау, аударым не қысым белгілері анықталды. Қоңырауды үзіп, ресми арна арқылы тексеріңіз.',
      ru: 'Обнаружены признаки запроса одноразового кода, перевода или давления. Прекратите контакт и проверьте информацию по официальному каналу.',
      en: 'The text contains indicators of a one-time code request, a transfer request or pressure. End contact and verify through an official channel.',
    },
    URL_PHISHING: {
      kz: 'Сілтемеде фишинг немесе домен ұқсастығының белгілері бар. Бұл бастапқы эвристикалық бағалау — ресми сайтты қолмен ашыңыз.',
      ru: 'В ссылке выявлены эвристические признаки подмены домена или фишинга. Не переходите и проверьте адрес через официальный ресурс.',
      en: 'Heuristic indicators of domain lookalike or phishing were found in the URL. Do not open; navigate to official sites manually.',
    },
    JOB_RECRUITMENT: {
      kz: 'Жұмыс ұсынысында қаржылық және құқықтық тәуекел маркерлері бар.',
      ru: 'В описании вакансии выявлены маркеры финансовых и правовых рисков.',
      en: 'Financial and legal risk markers were detected in this job listing.',
    },
    SUSPICIOUS: {
      kz: 'Оңай табыс уәдесі мұқият тексеруді талап етеді. Жеке банк деректерін бермеңіз.',
      ru: 'Обещание легкого дохода требует проверки работодателя. Не передавайте банковские реквизиты или SMS-коды без официального договора.',
      en: 'Easy-income promises warrant verification. Never share bank credentials or OTP codes without an official contract.',
    },
    INSUFFICIENT_DATA: NO_EXTERNAL_FACTS,
    SAFE: {
      kz: 'Белгілі дропперлік немесе фишинг маркерлері табылмады. Дегенмен бұл абсолютті қауіпсіздік кепілі емес — сақтық шараларын сақтаңыз.',
      ru: 'Известных маркеров дропперства или фишинга не найдено. Это предварительная оценка и не гарантирует полную безопасность — проверяйте контрагента.',
      en: 'No known money-mule or phishing indicators were matched. This preliminary check cannot guarantee complete safety — always verify counterparties.',
    },
  };

  const confidenceNote: Record<Language, string> = {
    kz:
      confidence === 'high'
        ? 'Сенімділік: Жоғары (бірнеше эвристикалық сәйкестік). Бұл ықтималдық емес, үлгілік тәуекел индикаторы.'
        : confidence === 'medium'
        ? 'Сенімділік: Орташа (бір эвристикалық маркер). Контекстті қолмен тексеріңіз.'
        : 'Сенімділік: Төмен (тікелей маркерлер аз). Эвристикалық тексеру барлық алдау түрлерін қамтымауы мүмкін.',
    ru:
      confidence === 'high'
        ? 'Уверенность: Высокая (совпадение нескольких индикаторов). Оценка является эвристическим индексом, а не статистической вероятностью преступления.'
        : confidence === 'medium'
        ? 'Уверенность: Средняя (обнаружен один индикатор). Требуется проверка контекста.'
        : 'Уверенность: Низкая (явных шаблонов мало). Отсутствие совпадений не гарантирует безопасность.',
    en:
      confidence === 'high'
        ? 'Confidence: High (multiple heuristic pattern matches). Score is a transparent heuristic index, not a statistical probability of crime.'
        : confidence === 'medium'
        ? 'Confidence: Medium (single heuristic indicator). Verify surrounding context manually.'
        : 'Confidence: Low (few explicit patterns). Absence of matches does not guarantee safety.',
  };

  const falsePositiveNote: Record<Language, string> = {
    kz: 'Ықтимал жалған дабыл: ресми крипто-білім беру мақалалары, заңды HR жалақы картасы туралы нұсқаулықтар немесе университеттік киберқауіпсіздік мысалдары осы сөздерді қамтуы мүмкін.',
    ru: 'Возможные ложные срабатывания: учебные материалы по кибербезопасности, обсуждения легальной зарплатной карты Kaspi/Halyk в HR или новости о мошенничестве могут содержать схожие термины.',
    en: 'Possible false positives: cybersecurity educational materials, legitimate HR payroll-card instructions, or news articles discussing scams may contain similar keywords.',
  };

  const recommendedActions: Record<Language, string[]> =
    verdict === 'insufficient_data'
      ? {
          kz: [
            'Жұмыс берушінің БСН және ресми сайтын тексеріңіз.',
            'Жеке картаны, ЖСН-ді және 1414 кодын ешқашан бөліспеңіз.',
          ],
          ru: [
            'Проверьте БИН организации и официальный домен работодателя.',
            'Никогда не передавайте карту, CVV или коды 1414 даже по официальным вакансиям.',
          ],
          en: [
            'Verify the organization’s registration ID and official domain.',
            'Never share your bank card, CVV, or 1414 codes even for formal offers.',
          ],
        }
      : {
          kz: [
            'Байланысты тоқтатып, ешқандай ақша аудармаңыз және 1414 кодын айтпаңыз.',
            'Деректерді бөлісіп қойсаңыз — «Мен басып қойдым (SOS)» бөліміне өтіңіз.',
            'Скриншот пен мәтінді «Цифрлық дәлелдемелер» қоймасына сақтаңыз.',
          ],
          ru: [
            'Прекратите диалог, не переводите средства и не сообщайте коды 1414.',
            'Если вы уже передали данные или перевели деньги — откройте режим «Я уже нажал (SOS)».',
            'Сохраните исходную переписку в «Цифровые доказательства» для фиксации.',
          ],
          en: [
            'Stop replying, do not transfer funds, and never share 1414 codes.',
            'If you already shared data or transferred funds, open "I Already Clicked (SOS)".',
            'Save the raw transcript and screenshots to Digital Evidence.',
          ],
        };

  const islandTitles: Record<ThreatCategory, Record<Language, string>> = {
    CARD_MULE: {
      kz: '⚡ Kaspi дроп-индикаторы анықталды',
      ru: '⚡ Индикатор схемы аренды Kaspi',
      en: '⚡ Card-Mule Indicator Flagged',
    },
    P2P_LAUNDERING: {
      kz: '⚡ P2P крипто-транзит индикаторы',
      ru: '⚡ Индикатор P2P-транзита USDT',
      en: '⚡ P2P Transit Indicator Flagged',
    },
    VISHING_DEEPFAKE: {
      kz: '⚡ Дипфейк / 1414 фишинг индикаторы',
      ru: '⚡ Индикатор вишинга / кода 1414',
      en: '⚡ Vishing / 1414 Indicator Flagged',
    },
    URL_PHISHING: {
      kz: '⚡ Сілтеме фишинг индикаторы',
      ru: '⚡ Индикатор фишинговой ссылки',
      en: '⚡ Phishing URL Indicator Flagged',
    },
    JOB_RECRUITMENT: {
      kz: '⚠ Күмәнді вакансия маркері',
      ru: '⚠ Риск-маркеры вакансии',
      en: '⚠ Job Offer Risk Markers',
    },
    SUSPICIOUS: {
      kz: '⚠ Күмәнді хабарлама анықталды',
      ru: '⚠ Выявлен риск-маркер вербовки',
      en: '⚠ Suspicious Offer Flagged',
    },
    INSUFFICIENT_DATA: INSUFFICIENT_DATA,
    SAFE: {
      kz: '✓ Маркерлер жоқ · Алдын ала таза',
      ru: '✓ Маркеров угроз не найдено',
      en: '✓ No Indicators · Preliminary Clear',
    },
  };

  const islandSubtitles: Record<ThreatCategory, Record<Language, string>> = {
    CARD_MULE: {
      kz: 'ҚР ҚК 232-1-бап · Эвристикалық талдау',
      ru: 'УК РК ст. 232-1 · Эвристика',
      en: 'CC RK Art. 232-1 · Heuristic',
    },
    P2P_LAUNDERING: {
      kz: 'ҚР ҚК 218-бап · Тәуекел индексі',
      ru: 'УК РК ст. 218 · Индекс риска',
      en: 'CC RK Art. 218 · Risk Index',
    },
    VISHING_DEEPFAKE: {
      kz: 'ҚР ҚК 190-бап · 1414 Қорғау',
      ru: 'УК РК ст. 190 · Защита 1414',
      en: 'CC RK Art. 190 · 1414 Shield',
    },
    URL_PHISHING: {
      kz: 'URL тексеру · Алдын ала талдау',
      ru: 'URL-анализ · Предварительно',
      en: 'URL Check · Preliminary',
    },
    JOB_RECRUITMENT: {
      kz: 'Жұмыс тексеру · Ата Заң 29-бап',
      ru: 'Проверка вакансии · ГК 953',
      en: 'Job Check · Civil Code 953',
    },
    SUSPICIOUS: {
      kz: 'Ата Заң (2026) 21-бап · Жергілікті',
      ru: 'Ата Заң (2026) ст. 21 · Локально',
      en: 'Constitution (2026) Art. 21 · Local',
    },
    INSUFFICIENT_DATA: { kz: 'Жергілікті эвристика', ru: 'Локальная эвристика', en: 'Local heuristics' },
    SAFE: {
      kz: 'Ата Заң (2026) 21-бап · Жергілікті',
      ru: 'Ата Заң (2026) ст. 21 · Локально',
      en: 'Constitution (2026) Art. 21 · Local',
    },
  };

  const idHash = Math.abs(
    Array.from(targetText).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
  )
    .toString(16)
    .toUpperCase()
    .slice(0, 6);

  return {
    id: `TS-${idHash || '000000'}`,
    module: 'scanner',
    score: riskScore,
    verdict,
    category: primaryCategory,
    coverage,
    confidence,
    confidenceNote,
    falsePositiveNote,
    headline: headlines[primaryCategory],
    summary: limitExceeded ? INPUT_LIMIT_EXCEEDED : summaries[primaryCategory],
    indicators,
    recommendedActions,
    legalArticles: Array.from(legalSet),
    pii,
    segments,
    matches: nonOverlappingMatches,
    latencyMs: performance.now() - startedAt,
    islandTitle: islandTitles[primaryCategory],
    islandSubtitle: islandSubtitles[primaryCategory],
    disclaimer: PRELIMINARY_DISCLAIMER,
  };
}

export function calculateAwarenessMetrics(entries: FieldTestEntry[]): AwarenessMetrics {
  const totalTested = entries.length;
  if (totalTested === 0) {
    return {
      totalTested: 0,
      beforeCount: 0,
      afterCount: 0,
      beforePct: 0,
      afterPct: 0,
      deltaPct: 0,
    };
  }

  const beforeCount = entries.filter((e) => e.recognizedBeforeAi).length;
  const afterCount = entries.filter((e) => e.understoodAfterAi).length;
  const beforePct = Math.round((beforeCount / totalTested) * 100);
  const afterPct = Math.round((afterCount / totalTested) * 100);

  return {
    totalTested,
    beforeCount,
    afterCount,
    beforePct,
    afterPct,
    deltaPct: afterPct - beforePct,
  };
}

function escapeCsvCell(value: string): string {
  const text = /^[\s]*[=+\-@]|^[\t\r\n]/u.test(value) ? "'" + value : value;
  const normalized = text.replace(/"/g, '""');
  return `"${normalized}"`;
}

export function formatFieldTestsCsv(entries: FieldTestEntry[], lang: Language): string {
  const headers: Record<Language, string[]> = {
    kz: ['ID', 'Студент коды', 'АЭжБУ факультеті', 'Триггер-кейс', 'AI дейін таныды', 'AI кейін түсінді', 'Уақыты'],
    ru: ['ID', 'Код студента', 'Факультет АЭжБУ', 'Триггер-кейс', 'Распознал ДО AI', 'Понял ПОСЛЕ AI', 'Дата'],
    en: ['ID', 'Student Alias', 'AUES Faculty', 'Trigger Case', 'Recognized Before AI', 'Understood After AI', 'Timestamp'],
  };

  const yesNo: Record<Language, { yes: string; no: string }> = {
    kz: { yes: 'Иә', no: 'Жоқ' },
    ru: { yes: 'Да', no: 'Нет' },
    en: { yes: 'Yes', no: 'No' },
  };

  const rows = entries.map((entry) =>
    [
      entry.id,
      entry.studentAlias,
      entry.faculty,
      entry.triggerCase,
      entry.recognizedBeforeAi ? yesNo[lang].yes : yesNo[lang].no,
      entry.understoodAfterAi ? yesNo[lang].yes : yesNo[lang].no,
      entry.testedAt,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return `\uFEFF${headers[lang].map(escapeCsvCell).join(',')}\n${rows.join('\n')}`;
}

export function buildLegalReportText(result: ForensicResult, lang: Language): string {
  const titleMap: Record<Language, string> = {
    kz: 'TAZA SHOT AI — АЛДЫН АЛА ҚҰҚЫҚТЫҚ ЖӘНЕ ЭВРИСТИКАЛЫҚ ЕСЕП (ORTAQ 2026)',
    ru: 'TAZA SHOT AI — ПРЕДВАРИТЕЛЬНЫЙ ЭВРИСТИЧЕСКИЙ ОТЧЕТ (ORTAQ 2026)',
    en: 'TAZA SHOT AI — PRELIMINARY HEURISTIC REPORT (ORTAQ 2026)',
  };

  const lines = [
    titleMap[lang],
    ...(result.source ? [result.source === 'demo' ? STAGE_COPY[lang].demoResult : STAGE_COPY[lang].historyPreview] : []),
    `ID: ${result.id} · Heuristic Risk Index: ${result.coverage.limitExceeded ? '—' : result.score + '/100'}`,
    `${result.headline[lang]}`,
    `${result.summary[lang]}`,
    STAGE_COPY[lang].indexNote,
    NO_EXTERNAL_FACTS[lang],
    `Norms: ${result.legalArticles.join(' | ')}`,
    `PII Masked Locally: ${result.pii.maskedCount}`,
    `Indicators (${result.matches.length}): ${result.matches.map((m) => `"${m.phrase}" [${m.legalCode}]`).join('; ')}`,
    `Disclaimer: ${result.disclaimer[lang]}`,
  ];

  return lines.join('\n');
}
