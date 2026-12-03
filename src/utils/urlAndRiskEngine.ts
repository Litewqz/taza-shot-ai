import type {
  Language,
  RiskIndicator,
  ThreatAnalysisResult,
  VerdictLevel,
} from '../types.ts';
import { analyzeThreat, INSUFFICIENT_DATA, PRELIMINARY_DISCLAIMER } from './forensicEngine.ts';

const SHORTENER_DOMAINS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'clck.ru',
  'cutt.ly',
  'is.gd',
  'rebrand.ly',
  'rb.gy',
  'goo.su',
  'vk.cc',
]);

const OFFICIAL_DOMAINS = new Set([
  'kaspi.kz',
  'halykbank.kz',
  'egov.kz',
  'eotinish.kz',
  'gov.kz',
  'adilet.zan.kz',
  'nationalbank.kz',
  'npck.kz',
  'fingramota.kz',
  'enbek.kz',
  'aues.edu.kz',
  'energo.university',
  'astanahub.com',
]);

const BRAND_TOKENS = [
  'kaspi',
  'halyk',
  'egov',
  '1414',
  'forte',
  'jusan',
  'bcc',
  'eotinish',
  'antifraud',
  'enbek',
  'astanahub',
];

const SUSPICIOUS_TLDS = [
  '.info',
  '.xyz',
  '.top',
  '.click',
  '.club',
  '.vip',
  '.online',
  '.site',
  '.icu',
  '.work',
];

const UNICODE_CONTROL_REGEX = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/;
const UNSAFE_SCHEME_REGEX = /(?:^|[\s<>"'])(javascript|data|vbscript|file|ftp):[^\s<>"']*/gi;

function hasMixedLatinAndCyrillicOrGreek(text: string): boolean {
  const hasLatin = /[a-zA-Z]/.test(text);
  const hasCyrillicOrGreek = /[\u0400-\u04FF\u0370-\u03FF]/.test(text);
  return hasLatin && hasCyrillicOrGreek;
}

function extractUrls(text: string): string[] {
  const regex =
    /(?:https?:\/\/|www\.)[^\s<>"']+|(?:[\p{L}0-9-]+\.)+(?:kz|com|info|net|org|ru|xyz|top|click|online|site|icu|ly|cc|gd)(?:\/[^\s<>"']*)?/giu;
  const matches = text.match(regex) ?? [];
  return Array.from(new Set(matches.map((u) => u.trim())));
}

function extractPhones(text: string): string[] {
  const regex = /(?:\+?\d[\d\s()-]{8,16}\d)/g;
  const matches = text.match(regex) ?? [];
  return Array.from(new Set(matches.map((p) => p.trim())));
}

function isOfficialDomain(hostname: string): boolean {
  const clean = hostname.toLowerCase().replace(/^www\./, '');
  if (OFFICIAL_DOMAINS.has(clean)) return true;
  for (const dom of OFFICIAL_DOMAINS) {
    if (clean.endsWith(`.${dom}`)) return true;
  }
  return false;
}

export function analyzeBeforeYouClick(
  rawInput: string,
  lang: Language = 'ru'
): ThreatAnalysisResult {
  const baseTextResult = analyzeThreat(rawInput, lang);
  if (baseTextResult.coverage.limitExceeded) return { ...baseTextResult, module: 'before-click' };
  const trimmed = rawInput.trim();
  const unsafeSchemeMatches = Array.from(trimmed.matchAll(UNSAFE_SCHEME_REGEX)).map((m) =>
    m[0].trim()
  );
  const urls = extractUrls(trimmed);
  const textWithoutUrls = urls.reduce((acc, u) => acc.split(u).join(' '), trimmed);
  const phones = extractPhones(textWithoutUrls);

  const indicators: RiskIndicator[] = [...baseTextResult.indicators];
  let score = baseTextResult.score > 15 ? baseTextResult.score : 8;
  let hasUrlRisk = false;
  let hasPhoneNote = false;
  let hasKnownDomain = false;

  // Check zero-width / bidirectional Unicode control characters
  if (UNICODE_CONTROL_REGEX.test(trimmed)) {
    hasUrlRisk = true;
    score = Math.max(score + 38, 74);
    indicators.push({
      id: 'url-unicode-control',
      severity: 'critical',
      indicatorCategory: 'observable_technical',
      evidence: 'U+200B / Bidi RLO',
      label: {
        kz: 'Жасырын Unicode басқару немесе Bidi RLO таңбалары анықталды',
        ru: 'Обнаружены скрытые символы управления Unicode или Bidi RLO',
        en: 'Hidden Zero-Width or Bidirectional Unicode Controls Detected',
      },
      explanation: {
        kz: 'Көрінбейтін таңбалар мен бағытты ауыстыру кодтары (мысалы, U+202E) доменді немесе файл кеңейтімін бүркемелеу үшін қолданылады.',
        ru: 'Невидимые пробелы и символы переключения направления текста (Bidi RLO) часто используются для визуальной подмены ссылок и имен файлов.',
        en: 'Invisible zero-width characters or bidirectional overrides can visually spoof domains, file extensions, or bypass simple keyword checks.',
      },
      legalRefId: 'cc-190',
    });
  }

  // Check dangerous / non-web URI schemes BEFORE https:// normalization
  for (const schemeMatch of unsafeSchemeMatches) {
    const scheme = schemeMatch.split(':')[0].toLowerCase();
    hasUrlRisk = true;
    if (scheme === 'ftp') {
      score += 24;
      indicators.push({
        id: `url-scheme-${scheme}-${indicators.length}`,
        severity: 'warning',
        indicatorCategory: 'observable_technical',
        evidence: `${scheme}:`,
        label: {
          kz: 'Шифрланбаған FTP хаттамасы',
          ru: 'Незашифрованный протокол FTP',
          en: 'Unencrypted FTP URI Scheme',
        },
        explanation: {
          kz: 'FTP деректерді шифрлаусыз жібереді және ресми банк немесе eGov авторизациясында қолданылмайды.',
          ru: 'Протокол FTP не обеспечивает шифрование трафика и не применяется банками или госпорталами РК.',
          en: 'FTP transfers data unencrypted and is never used by banks or Kazakhstan government portals.',
        },
      });
    } else {
      score = Math.max(score, 88);
      indicators.push({
        id: `url-unsafe-scheme-${scheme}-${indicators.length}`,
        severity: 'critical',
        indicatorCategory: 'observable_technical',
        evidence: `${scheme}:...`,
        label: {
          kz: `Қауіпті URI схемасы (${scheme}:)`,
          ru: `Опасная URI-схема (${scheme}:)`,
          en: `Dangerous URI Scheme (${scheme}:)`,
        },
        explanation: {
          kz: 'javascript:, data:, vbscript: немесе file: сілтемелері зиянды сценарийді іске қосуы немесе жергілікті файлдарға бағыттауы мүмкін. Оларды ешқашан ашпаңыз.',
          ru: 'Схемы javascript:, data:, vbscript: или file: могут выполнять код в браузере или маскировать локальные полезные нагрузки. Никогда не переходите по ним.',
          en: 'URI schemes such as javascript:, data:, vbscript:, or file: can execute script payloads or obfuscate phishing targets. Never open them.',
        },
        legalRefId: 'cc-205-206',
      });
    }
  }

  for (const rawUrl of urls) {
    const cleanedRawUrl = rawUrl.replace(UNICODE_CONTROL_REGEX, '');
    const normalized = /^https?:\/\//i.test(cleanedRawUrl)
      ? cleanedRawUrl
      : `https://${cleanedRawUrl}`;
    let parsed: URL | null = null;
    try {
      parsed = new URL(normalized);
    } catch {
      parsed = null;
    }

    if (!parsed) {
      hasUrlRisk = true;
      score = Math.max(score, 62);
      indicators.push({
        id: `url-malformed-${indicators.length}`,
        severity: 'warning',
        indicatorCategory: 'observable_technical',
        evidence: cleanedRawUrl,
        label: {
          kz: 'Стандартты емес немесе бұрмаланған URL құрылымы',
          ru: 'Нестандартная или искаженная структура URL',
          en: 'Malformed or Unusual URL Structure',
        },
        explanation: {
          kz: 'Сілтеме стандартты URL форматына сәйкес келмейді. Қолмен ресми сайтты ашыңыз.',
          ru: 'Адрес не соответствует стандартному формату URL, что может маскировать редирект или ошибку.',
          en: 'The link does not conform to standard URL structure and may obscure a redirect.',
        },
      });
      continue;
    }

    const host = parsed.hostname.toLowerCase();

    // 1. Check HTTP unencrypted
    if (/^http:\/\//i.test(cleanedRawUrl)) {
      hasUrlRisk = true;
      score += 18;
      indicators.push({
        id: `url-http-${host}`,
        severity: 'warning',
        indicatorCategory: 'observable_technical',
        evidence: cleanedRawUrl,
        label: {
          kz: 'Қорғалмаған HTTP протоколы (HTTPS жоқ)',
          ru: 'Незащищенный протокол HTTP (отсутствует шифрование HTTPS)',
          en: 'Unencrypted HTTP Transport (No HTTPS)',
        },
        explanation: {
          kz: 'Ресми банктер мен мемлекеттік порталдар (Kaspi, eGov) HTTP қолданбайды. Деректерді енгізбеңіз.',
          ru: 'Официальные банки и госсервисы (Kaspi, Halyk, eGov) не используют незашифрованный HTTP для входа и платежей.',
          en: 'Official banks and government portals never use unencrypted HTTP for login or payment pages.',
        },
        legitimateNote: {
          kz: 'Кейбір ескі анықтамалық сайттар немесе ішкі оқу беттері HTTP қолдануы мүмкін, бірақ оларда ешқашан пароль немесе карта енгізбеңіз.',
          ru: 'Старые статические архивы и внутренние учебные стенды иногда используют HTTP — просто не вводите там пароли и данные карт.',
          en: 'Legacy static documentation pages may still serve HTTP; simply never enter passwords or payment details on them.',
        },
      });
    }

    // 2. Punycode / IDN homograph check (check both raw hostname segment and punycode conversion)
    const rawHostSegment = cleanedRawUrl
      .replace(/^https?:\/\//i, '')
      .split('/')[0]
      .split('?')[0]
      .split('#')[0];
    const hasHomoglyph =
      host.includes('xn--') ||
      /[^\x00-\x7F]/.test(host) ||
      hasMixedLatinAndCyrillicOrGreek(rawHostSegment);

    if (hasHomoglyph) {
      hasUrlRisk = true;
      score = Math.max(score + 46, 76);
      indicators.push({
        id: `url-punycode-${host}`,
        severity: 'critical',
        indicatorCategory: 'observable_technical',
        evidence: rawHostSegment !== host ? `${rawHostSegment} (${host})` : host,
        label: {
          kz: 'Punycode / аралас әліпби гомоглиф тәуекелі (xn--)',
          ru: 'Риск Punycode / IDN-подмены кириллицей или гомоглифами',
          en: 'Punycode / Mixed-Script Homoglyph Spoofing Risk',
        },
        explanation: {
          kz: 'Домен атауында Punycode (xn--) немесе латын мен кириллица әріптерінің араласуы (мысалы, латын «a» орнына кирилл «а») анықталды. Бұл ресми доменді көзбояушылықпен қайталау тәсілі.',
          ru: 'Домен содержит Punycode (xn--) или смешение латиницы и кириллицы/греческих букв (например, кириллическая «а» вместо латинской «a»). Это типичный прием подделки сайтов.',
          en: 'Hostname contains Punycode (xn--) or mixed Latin + Cyrillic/Greek homoglyphs (e.g., Cyrillic "а" replacing Latin "a") to spoof trusted domains.',
        },
        legalRefId: 'cc-190',
      });
    }

    // 3. URL Shortener
    if (SHORTENER_DOMAINS.has(host.replace(/^www\./, ''))) {
      hasUrlRisk = true;
      score += 28;
      indicators.push({
        id: `url-shortener-${host}`,
        severity: 'warning',
        indicatorCategory: 'observable_technical',
        evidence: cleanedRawUrl,
        label: {
          kz: 'Қысқартылған сілтеме (соңғы мекенжай жасырылған)',
          ru: 'Сокращенная ссылка (конечный адрес скрыт)',
          en: 'Suspicious URL Shortener (Hidden Destination)',
        },
        explanation: {
          kz: 'Сілтеме қысқартқыштар қайда апаратынын басудан бұрын көруге мүмкік бермейді. Банк пен ЖОО ресми хабарламаларда қысқартылған сілтемелерді сирек қолданады.',
          ru: 'Сокращатель URL скрывает реальный целевой домен до перехода. Не открывайте короткие ссылки от незнакомцев.',
          en: 'URL shorteners conceal the actual target domain prior to clicking. Avoid opening shortened links from unverified senders.',
        },
        legitimateNote: {
          kz: 'Баяндама слайдтары мен QR-сілтемелерде қысқартқыштар кездеседі, бірақ қаржылық сұрауларда оларға сенбеңіз.',
          ru: 'Короткие ссылки иногда используют в презентациях, но при финансовых или авторизационных запросах проверяйте адрес вручную.',
          en: 'Shorteners occasionally appear on campus slides, yet you should never trust them for login or payment prompts.',
        },
      });
    }

    // 4. URL user-info (@ credential trick) or raw IP host
    if (parsed.username || parsed.password || /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || cleanedRawUrl.includes('@')) {
      hasUrlRisk = true;
      score += 42;
      indicators.push({
        id: `url-unusual-${host}`,
        severity: 'critical',
        indicatorCategory: 'observable_technical',
        evidence: cleanedRawUrl,
        label: {
          kz: 'Күмәнді URL құрылымы (IP-мекенжай немесе userinfo @ бүркемелеу)',
          ru: 'Опасная структура URL (прямой IP или подмена через userinfo @)',
          en: 'Deceptive URL Structure (Raw IP Host or userinfo @ Trick)',
        },
        explanation: {
          kz: 'URL ішінде «@» арқылы сенімді брендті алдына қою (мысалы, https://kaspi.kz@example.invalid) немесе тікелей IP қолдану — нақты хостты жасыратын фишинг әдісі.',
          ru: 'Конструкция вида user:pass@host (например, https://kaspi.kz@example.invalid) или прямой IP-адрес скрывает реальный сервер перехода после символа @.',
          en: 'User-info syntax like https://kaspi.kz@example.invalid or raw IP hosts misleads users because the browser actually connects to the domain after @.',
        },
      });
    }

    // 5. Unusual explicit non-standard port
    if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
      hasUrlRisk = true;
      score += 22;
      indicators.push({
        id: `url-custom-port-${parsed.port}`,
        severity: 'warning',
        indicatorCategory: 'observable_technical',
        evidence: `${host}:${parsed.port}`,
        label: {
          kz: `Стандартты емес желі порты (:${parsed.port})`,
          ru: `Нестандартный сетевой порт в URL (:${parsed.port})`,
          en: `Unusual Explicit Network Port (:${parsed.port})`,
        },
        explanation: {
          kz: 'Қазақстандық банктер мен мемлекеттік порталдар азаматтарға арналған сілтемелерде :8080 немесе :8443 сияқты порттарды көрсетпейді.',
          ru: 'Официальные банковские и госпорталы не рассылают ссылки с нестандартными портами вроде :8080 или :8443.',
          en: 'Legitimate banking and government services do not send citizen login links with explicit custom ports such as :8080.',
        },
      });
    }

    // 6. Percent-encoding obfuscation
    const encodedSeqs = cleanedRawUrl.match(/%[0-9a-fA-F]{2}/g) ?? [];
    let decodedSegment = `${parsed.pathname}${parsed.search}`;
    try {
      decodedSegment = decodeURIComponent(decodedSegment);
    } catch {
      // Malformed percent encoding is also suspicious
    }
    if (encodedSeqs.length >= 2) {
      hasUrlRisk = true;
      score += 22;
      indicators.push({
        id: `url-percent-encoding-${host}`,
        severity: 'warning',
        indicatorCategory: 'observable_technical',
        evidence: encodedSeqs.slice(0, 6).join(' '),
        label: {
          kz: 'URL мекенжайында %-кодтау арқылы бүркемелеу',
          ru: 'Обфускация URL через %-кодирование (%XX)',
          en: 'URL Percent-Encoding Obfuscation (%XX)',
        },
        explanation: {
          kz: 'Сілтемеде бірнеше %XX кодталған таңбалар бар — бұл сөздерді немесе фишинг бағытын жасыру үшін қолданылуы мүмкін.',
          ru: 'Множественные %XX-последовательности могут скрывать ключевые слова или редиректы от визуальной проверки.',
          en: 'Multiple percent-encoded sequences (%XX) can conceal phishing path tokens or redirect parameters from casual inspection.',
        },
      });
    }

    // 7. Lookalike / Typosquatting / Brand Impersonation in host OR path/query
    if (isOfficialDomain(host) && !hasHomoglyph) {
      hasKnownDomain = true;
      indicators.push({
        id: `url-official-${host}`,
        severity: 'safe',
        indicatorCategory: 'observable_technical',
        evidence: host,
        label: {
          kz: 'Танымал ресми домен үлгісіне сәйкес келеді',
          ru: 'Совпадает с известным официальным доменом',
          en: 'Matches Known Official Domain Pattern',
        },
        explanation: {
          kz: 'Домен атауы белгілі ресми тізімде бар, дегенмен сілтемедегі параметрлер мен парақша мазмұнын мұқият тексеріңіз.',
          ru: 'Домен входит в список известных официальных ресурсов РК, однако всегда проверяйте адресную строку в браузере вручную.',
          en: 'Hostname matches a known official Kazakhstan domain, though you should still verify the full URL manually.',
        },
      });
    } else {
      const matchedBrandsHost = BRAND_TOKENS.filter((b) => host.includes(b));
      const pathAndQueryLower = decodedSegment.toLowerCase();
      const matchedBrandsPath = BRAND_TOKENS.filter((b) => pathAndQueryLower.includes(b));
      const hasSuspiciousTld = SUSPICIOUS_TLDS.some((tld) => host.endsWith(tld));
      const lookalikeHit =
        matchedBrandsHost.length > 0 ||
        /kas[pi1l]{2}|ha[l1]yk|eg[0o]v/i.test(host);

      if (lookalikeHit) {
        hasUrlRisk = true;
        score += 46;
        indicators.push({
          id: `url-impersonation-${host}`,
          severity: 'critical',
          indicatorCategory: 'suspicious_heuristic',
          evidence: host,
          label: {
            kz: 'Брендке еліктеу / тайпосквоттинг тәуекелі (Kaspi / Halyk / eGov)',
            ru: 'Подозрение на подделку бренда / тайпосквоттинг (Kaspi / Halyk / eGov)',
            en: 'Brand Impersonation / Typosquatting Risk (Kaspi / Halyk / eGov)',
          },
          explanation: {
            kz: `«${host}» домені ресми мемлекеттік немесе банк домені емес, бірақ танымал сервис атауын қолданады.`,
            ru: `Домен «${host}» не является официальным доменом банка или eGov, но содержит схожее написание или ключевое слово (типичный паттерн имитации).`,
            en: `Domain "${host}" is not an official bank or government domain yet includes trusted brand keywords or lookalike spelling.`,
          },
          legalRefId: 'cc-190',
          legitimateNote: {
            kz: 'Егер бұл ресми серіктестік науқаны болса, оның сілтемесі банктің негізгі ресми сайтында жариялануы тиіс.',
            ru: 'Партнерские промо-страницы иногда упоминают банки, но реальный вход и оплата должны происходить только на основном домене банка.',
            en: 'Affiliate promos occasionally mention brand names, yet genuine logins and payments must always stay on the official domain.',
          },
        });
      } else if (matchedBrandsPath.length > 0) {
        hasUrlRisk = true;
        score += 32;
        indicators.push({
          id: `url-path-brand-${host}`,
          severity: 'warning',
          indicatorCategory: 'suspicious_heuristic',
          evidence: `${host}${parsed.pathname}`,
          label: {
            kz: 'Бөгде доменнің жолында/параметрінде банк немесе eGov атауы бар',
            ru: 'Название банка или eGov скрыто в пути (path/query) чужого домена',
            en: 'Trusted Brand Token Disguised Inside Third-Party URL Path',
          },
          explanation: {
            kz: `Негізгі домен (${host}) ресми емес, ал сілтеме жолында «${matchedBrandsPath.join(', ')}» сөздері қолданылған — бұл жалған кіру бетін бүркемелеуі мүмкін.`,
            ru: `Корневой домен (${host}) не принадлежит сервису, хотя в пути URL используется «${matchedBrandsPath.join(', ')}» — частый прием маскировки фишинга.`,
            en: `The root domain (${host}) is third-party, yet its path/query mimics "${matchedBrandsPath.join(', ')}" to appear official.`,
          },
          legalRefId: 'cc-190',
          legitimateNote: {
            kz: 'Кейбір төлем агрегаторлары серіктестерге арналған жолда банк атауын көрсетеді, бірақ банктің ресми сайтынан растауды талап етіңіз.',
            ru: 'Некоторые интеграционные шлюзы упоминают банк в пути URL, но авторизация должна вести только на официальный домен банка.',
            en: 'Some payment gateways mention bank names in callback paths, yet authentication must always redirect to the official bank domain.',
          },
        });
      } else if (hasSuspiciousTld) {
        hasUrlRisk = true;
        score += 24;
        indicators.push({
          id: `url-tld-${host}`,
          severity: 'warning',
          indicatorCategory: 'suspicious_heuristic',
          evidence: host,
          label: {
            kz: 'Қаржылық сервистерге тән емес домен аймағы',
            ru: 'Нетипичная доменная зона для финансовых и вузовских сервисов',
            en: 'Unusual Top-Level Domain for Financial/Gov Services',
          },
          explanation: {
            kz: 'Қазақстандық банктер мен ЖОО ресми ресурстары негізінен .kz аймағын қолданады.',
            ru: 'Официальные банки и госорганы РК используют преимущественно зону .kz.',
            en: 'Official Kazakhstan banks and institutions primarily operate on .kz domains.',
          },
        });
      }

      // 8. Excessive subdomain depth
      const labels = host.split('.');
      if (labels.length >= 4) {
        hasUrlRisk = true;
        score += 20;
        indicators.push({
          id: `url-subdomains-${host}`,
          severity: 'warning',
          indicatorCategory: 'observable_technical',
          evidence: host,
          label: {
            kz: 'Көп деңгейлі күмәнді қосалқы домен',
            ru: 'Подозрительная многоуровневая структура поддоменов',
            en: 'Suspicious Multi-Level Subdomain Chain',
          },
          explanation: {
            kz: 'Көп деңгейлі қосалқы домендер (мысалы, login.kaspi.kz.verify-site.com) негізгі доменді жасыру үшін жиі қолданылады.',
            ru: 'Длинные цепочки поддоменов часто используются, чтобы спрятать реальный конечный домен справа.',
            en: 'Deep subdomain chains can mislead readers about the true root domain on the right.',
          },
        });
      }
    }
  }

  // Phone analysis
  for (const phone of phones) {
    hasPhoneNote = true;
    const digits = phone.replace(/\D/g, '');
    const isKzFormat = digits.length === 11 && (digits.startsWith('77') || digits.startsWith('87'));
    const hasRepeating = /(\d)\1{4,}/.test(digits);

    if (!isKzFormat || hasRepeating) {
      score = Math.max(score, 48);
      indicators.push({
        id: `phone-pattern-${digits.slice(-4)}`,
        severity: 'warning',
        indicatorCategory: 'unverified_property',
        evidence: '[PHONE MASKED]',
        label: {
          kz: 'Нөмір форматының ауытқуы немесе жалған Caller ID тәуекелі',
          ru: 'Нестандартный формат номера / риск подмены Caller ID',
          en: 'Unusual Number Pattern / Caller ID Spoofing Risk',
        },
        explanation: {
          kz: 'Нөмір стандартты ҚР мобильді форматынан (+7 7XX) ерекшеленеді немесе қайталанатын сандар бар. Маңызды: тек нөмір форматы бойынша қоңырау шалушыны растау мүмкін емес — Caller ID қолдан жасалуы мүмкін.',
          ru: 'Номер отличается от стандартного мобильного формата РК (+7 7XX) или содержит аномальные повторы. Важно: по формату номера нельзя подтвердить личность звонящего — Caller ID может быть подменен (спуфинг).',
          en: 'Number diverges from standard KZ mobile format (+7 7XX) or shows repeating digits. Crucial: caller identity cannot be verified by phone format alone — caller ID can be spoofed.',
        },
      });
    } else {
      indicators.push({
        id: `phone-spoof-warning-${digits.slice(-4)}`,
        severity: 'warning',
        indicatorCategory: 'unverified_property',
        evidence: '[PHONE MASKED]',
        label: {
          kz: 'ҚР нөмір форматы дұрыс, бірақ Caller ID кепілдік бермейді',
          ru: 'Формат номера РК корректен, но Caller ID может быть подменен',
          en: 'KZ Number Format Valid — Caller ID Still Spoofable',
        },
        explanation: {
          kz: 'Нөмір +7 7XX форматына сәйкес келеді, алайда тек телефон нөмірі арқылы қоңырау шалушының шын тұлғасын тексеру мүмкін емес (IP-телефония арқылы алмастыру тәуекелі).',
          ru: 'Формат соответствует РК, однако подлинность звонящего невозможно проверить только по номеру телефона: Caller ID может быть подменен через SIP/VoIP.',
          en: 'Format matches KZ numbering, yet caller identity cannot be verified from phone formatting alone because caller ID can be spoofed.',
        },
      });
    }
  }

  // Explicit unverified property transparency badge whenever URLs were inspected locally
  if (urls.length > 0) {
    indicators.push({
      id: 'url-remote-unverified',
      severity: 'safe',
      indicatorCategory: 'unverified_property',
      evidence: 'Local offline check',
      label: {
        kz: 'Домен жасы, WHOIS, DNS және нақты TLS сертификаты жергілікті тексерілмейді',
        ru: 'Возраст домена, WHOIS, DNS и живой TLS-сертификат не проверяются локально',
        en: 'Domain Age, WHOIS Ownership, DNS & Live TLS Are Not Remotely Verified',
      },
      explanation: {
        kz: 'Құпиялылықты сақтау үшін TAZA SHOT сілтемелерді сыртқы серверлерге жібермейді және сайтты ашпайды.',
        ru: 'В целях приватности TAZA SHOT не отправляет URL на внешние серверы и не запрашивает содержимое целевых сайтов.',
        en: 'For privacy, TAZA SHOT never sends URLs over the network or fetches destination pages.',
      },
    });
  }

  const hasThreatSignals = hasUrlRisk || baseTextResult.score > 0 || score > 8;
  const finalScore = hasThreatSignals ? Math.min(98, score) : 0;
  const verdict: VerdictLevel =
    finalScore >= 70 ? 'critical' : hasThreatSignals ? 'warning' : 'insufficient_data';

  const confidence: 'high' | 'medium' | 'low' =
    hasUrlRisk || baseTextResult.score > 0
      ? 'high'
      : hasPhoneNote
      ? 'medium'
      : 'low';

  const summary: Record<Language, string> =
    verdict === 'critical'
      ? {
          kz: 'URL құрылымында, доменде немесе хабарламада жоғары фишинг / еліктеу белгілері анықталды. Сілтемені ашпаңыз және кодтарды бермеңіз.',
          ru: 'В структуре URL, домена или сообщения выявлены выраженные признаки фишинга или имитации бренда. Не переходите по ссылке и не передавайте коды.',
          en: 'Strong phishing or brand-impersonation indicators were detected in the URL, domain, or message. Do not click the link or share codes.',
        }
      : verdict === 'warning'
      ? {
          kz: 'Алдын ала тексеру күмәнді домен, қысқартылған сілтеме немесе Caller ID тәуекелін көрсетті. Ресми сайт пен нөмірді қолмен тексеріңіз.',
          ru: 'Предварительный анализ выявил тревожные признаки (имитация домена, HTTP, сокращатель или риск подмены Caller ID). Проверьте адрес или организацию вручную.',
          en: 'Preliminary inspection found suspicious signals (lookalike domain, unencrypted HTTP, shortener, or spoofable caller ID). Verify manually via official channels.',
        }
      : hasKnownDomain
      ? {
          kz: 'Домен белгілі ресми тізімге сәйкес келеді, дегенмен мекенжай жолын браузерде қолмен тексеру ұсынылады.',
          ru: 'Домен соответствует известному официальному ресурсу РК, однако всегда проверяйте полную ссылку и сертификат вручную.',
          en: 'Hostname matches a known official Kazakhstan domain, though you should always verify the full address manually.',
        }
      : baseTextResult.summary;

  const confidenceNote: Record<Language, string> =
    confidence === 'high'
      ? {
          kz: 'Сенімділік: Жоғары (URL, домен немесе мәтін бойынша бірнеше айқын эвристикалық белгі табылды). Бұл алдын ала индикатор, толық кепілдік емес.',
          ru: 'Уверенность: Высокая (обнаружены четкие эвристические признаки в URL, домене или тексте). Это предварительный индикатор, а не окончательная экспертиза.',
          en: 'Confidence: High (clear heuristic signals matched in the URL, domain, or message). This remains a preliminary risk indicator, not a guarantee.',
        }
      : confidence === 'medium'
      ? {
          kz: 'Сенімділік: Орташа (телефон нөмірі немесе жанама белгілер табылды; Caller ID қолдан жасалуы мүмкін).',
          ru: 'Уверенность: Средняя (анализ формата номера не подтверждает реального звонящего из-за риска подмены Caller ID).',
          en: 'Confidence: Medium (number formatting cannot authenticate the real caller due to caller-ID spoofing risks).',
        }
      : baseTextResult.confidenceNote;

  return {
    ...baseTextResult,
    module: 'before-click',
    score: finalScore,
    verdict,
    category: hasUrlRisk ? 'URL_PHISHING' : baseTextResult.category,
    indicators,
    confidence,
    confidenceNote,
    summary,
    headline: verdict === 'insufficient_data' ? INSUFFICIENT_DATA : {
      kz:
        verdict === 'critical'
          ? 'АШУҒА БОЛМАЙДЫ: ЖОҒАРЫ ТӘУЕКЕЛ ИНДИКАТОРЛАРЫ'
          : verdict === 'warning'
          ? 'САҚ БОЛЫҢЫЗ: ТЕКСЕРІЛМЕГЕН ЭЛЕМЕНТТЕР БАР'
          : 'АЛДЫН АЛА ТЕКСЕРУ: ТІКЕЛЕЙ ҚАУІП БЕЛГІСІ ЖОҚ',
      ru:
        verdict === 'critical'
          ? 'НЕ ПЕРЕХОДИТЕ: ВЫСОКИЕ ИНДИКАТОРЫ УГРОЗЫ'
          : verdict === 'warning'
          ? 'ОСТОРОЖНО: ВЫЯВЛЕНЫ ТРЕВОЖНЫЕ ПРИЗНАКИ'
          : 'ПРЕДВАРИТЕЛЬНАЯ ПРОВЕРКА: ЯВНЫХ ПРИЗНАКОВ УГРОЗ НЕТ',
      en:
        verdict === 'critical'
          ? 'DO NOT PROCEED: HIGH-RISK INDICATORS FOUND'
          : verdict === 'warning'
          ? 'CAUTION: UNVERIFIED OR SUSPICIOUS SIGNALS'
          : 'PRELIMINARY CHECK: NO OBVIOUS RED FLAGS FOUND',
    },
    islandTitle: verdict === 'insufficient_data' ? INSUFFICIENT_DATA : summary,
    disclaimer: PRELIMINARY_DISCLAIMER,
    recommendedActions: {
      kz: [
        'Сілтемені баспаңыз — ресми сайтты браузерге қолмен теріп ашыңыз.',
        'Қоңырау шалушының нөміріне сенбей, ресми байланыс орталығына қайта қоңырау шалыңыз.',
        'Күмәнді сілтемені немесе хатты «Цифрлық дәлелдемелерге» сақтаңыз.',
      ],
      ru: [
        'Не открывайте подозрительную ссылку — введите официальный адрес (kaspi.kz, egov.kz) в браузере вручную.',
        'Не доверяйте входящему Caller ID: сбросьте звонок и перезвоните по официальному номеру организации.',
        'При сомнениях сохраните скриншот и URL в «Цифровые доказательства».',
      ],
      en: [
        'Do not click suspicious links — type official addresses (kaspi.kz, egov.kz) manually.',
        'Never trust incoming Caller ID alone: hang up and call the organization’s official number.',
        'Preserve suspicious URLs or transcripts in Digital Evidence if needed.',
      ],
    },
  };
}

export interface JobTruthComparison {
  analysis: ThreatAnalysisResult;
  promises: Record<Language, string[]>;
  realityChecks: Record<Language, string[]>;
  questionsToAsk: Record<Language, string[]>;
  safeVerificationSteps: Record<Language, string[]>;
}

const JOB_TERMINOLOGY_PATTERNS: {
  id: string;
  regex: RegExp;
  promise: Record<Language, string>;
  reality: Record<Language, string>;
  legitimateNote: Record<Language, string>;
  severity: VerdictLevel;
  indicatorCategory: NonNullable<RiskIndicator['indicatorCategory']>;
}[] = [
  {
    id: 'job-kaspi-halyk-rent',
    regex: /(аренда\s+kaspi(?:\s*gold)?|аренда\s+halyk|аренда\s+карт|картаны\s+жалға|передача\s+лк|банк\s*кабинет|kaspi\s*gold.*(?:жалға|аренда))/gi,
    promise: {
      kz: '«Тек Kaspi Gold / Halyk Onlinebank картаңызды уақытша берсеңіз, күн сайын оңай табыс аласыз»',
      ru: '«Просто сдайте в аренду Kaspi Gold / Halyk Onlinebank или передайте ЛК — оплата каждый день»',
      en: '"Simply rent out your Kaspi Gold / Halyk Onlinebank card or account access for daily pay"',
    },
    reality: {
      kz: 'Бөгде адамға шотқа қолжетімділік беру ҚР ҚК 232-1-бабы және істің мән-жайына қарай ҚР АК 953-бабы бойынша тәуекел туғызуы мүмкін.',
      ru: 'Передача доступа к счёту третьему лицу может повлечь риски по ст. 232-1 УК РК и ст. 953 ГК РК в зависимости от обстоятельств.',
      en: 'Giving a third party access to your account may raise risks under Criminal Code Art. 232-1 and Civil Code Art. 953, depending on the facts.',
    },
    legitimateNote: {
      kz: 'Заңды жұмыста жалақыны алу үшін өз карта нөміріңізді (тек IBAN/реквизит) сұрауы мүмкін, бірақ картаны, PIN-ді немесе ЖҚ-ны беруді ешқашан сұрамайды.',
      ru: 'Официальный работодатель запрашивает только ваши реквизиты счета (IBAN) для перечисления зарплаты, никогда — передачу самой карты или пароля ЛК.',
      en: 'A legitimate employer only requests your IBAN/account details to pay your salary, never physical card custody or banking passwords.',
    },
    severity: 'critical',
    indicatorCategory: 'suspicious_heuristic',
  },
  {
    id: 'job-zaliv-obnal',
    regex: /(залив|обнал|при[её]м\s+платежей\s+за\s+процент|процент\s+от\s+переводов|таза\s*аударым)/gi,
    promise: {
      kz: '«Түскен аударымдарды қабылдап, әрі қарай жібергеніңіз үшін 5–15% пайыз аласыз»',
      ru: '«Приём платежей за процент / заливы / обнал — быстрая комиссия без вложений»',
      en: '"Accept incoming transfers and forward them for a percentage / cashout fee"',
    },
    reality: {
      kz: 'Мұндай аударымдар жәбірленушілерден алынған болуы мүмкін; ҚР АК 953-бабы бойынша қаражатты қайтару талабы карта иесіне қойылуы ықтимал.',
      ru: 'Переводы могут происходить от обманутых граждан; требование о возврате неосновательного обогащения (ст. 953 ГК РК) может быть предъявлено при наличии законных оснований.',
      en: 'Incoming transfers may stem from scammed victims; Civil Code Art. 953 a restitution claim may be possible if the legal conditions are met.',
    },
    legitimateNote: {
      kz: 'Сертификатталған кассир немесе бухгалтер рөлі заңды тұлғаның ресми терминалы мен кассасы арқылы рәсімделеді.',
      ru: 'Работа кассира или платежного оператора в белой компании ведется только через корпоративный счет и контрольно-кассовую технику, а не личную карту.',
      en: 'Legitimate cashier or payment operations run strictly through corporate accounts and fiscal registers, never private student cards.',
    },
    severity: 'critical',
    indicatorCategory: 'suspicious_heuristic',
  },
  {
    id: 'job-crypto-p2p',
    regex: /(крипто[-\s]?арбитраж|p2p[-\s]?связк|(?:usdt|bybit|binance)[^.!?\n]{0,60}(?:карт|процент|лк|день|связк|доход|аренда))/gi,
    promise: {
      kz: '«Тәуекелсіз крипто-арбитраж / P2P-байлам — дайын нұсқаулық береміз»',
      ru: '«Готовая P2P-связка / крипто-арбитраж без знаний и риска»',
      en: '"Turnkey P2P crypto arbitrage chain with zero risk or experience"',
    },
    reality: {
      kz: 'Куратор жіберген бөтен ақшаға крипто сатып алу — халықаралық транзит тізбегінің бөлігі болуы мүмкін.',
      ru: 'Покупка USDT за чужие переводы от неизвестных лиц может вовлечь вас в транзит и легализацию доходов (ст. 218 УК РК).',
      en: 'Buying USDT using transfers from unknown senders can entangle you in cross-border laundering transit.',
    },
    legitimateNote: {
      kz: 'Fintech немесе блокчейн әзірлеуші вакансиялары USDT/Bybit атауын өнім стекі ретінде атауы мүмкін, бірақ бөтен қаражатты айналдыруды талап етпейді.',
      ru: 'Легальные вакансии в финтехе или IT могут упоминать блокчейн, но никогда не требуют использовать вашу личную карту для обмена чужих переводов.',
      en: 'Lawful fintech/Web3 engineering roles may reference crypto concepts, but never require processing strangers’ transfers on your personal card.',
    },
    severity: 'critical',
    indicatorCategory: 'suspicious_heuristic',
  },
  {
    id: 'job-anon-tg',
    regex: /(@[a-z0-9_]{4,}|пиши\s+в\s+лс|telegram|тг|аноним|без\s+договора|без\s+ип|оплата\s+в\s+крипте)/gi,
    promise: {
      kz: '«Құжаттарсыз, сұхбатсыз, тек Telegram арқылы жылдам бастау»',
      ru: '«Быстрый старт в Telegram без договора и лишних формальностей»',
      en: '"Fast onboarding via anonymous Telegram chat with no paperwork"',
    },
    reality: {
      kz: 'БСН, ресми мекенжай және еңбек шартының болмауы даулы жағдайда студентті заңды қорғаныссыз қалдырады.',
      ru: 'Отсутствие БИН компании, официальных контактов и трудового договора лишает вас правовой защиты.',
      en: 'Absence of company registration (BIN), verified contacts, and a labor contract leaves you legally unprotected.',
    },
    legitimateNote: {
      kz: 'Көптеген заңды стартаптар мен рекрутерлер бастапқы байланыс үшін Telegram қолданады; тексеру үшін компанияның БСН-ін және корпоративтік доменін сұраңыз.',
      ru: 'Многие легальные IT-компании и HR-рекрутеры используют Telegram для первичного контакта, однако затем подтверждают вакансию по БИН и официальной почте.',
      en: 'Legitimate recruiters often initiate chats on Telegram; ask for their registered company BIN and official domain email before sharing documents.',
    },
    severity: 'warning',
    indicatorCategory: 'unverified_property',
  },
];

export function analyzeJobTruth(rawText: string, lang: Language = 'ru'): JobTruthComparison {
  const base = analyzeThreat(rawText, lang);
  const boundedText = base.pii.sanitizedText;
  const indicators: RiskIndicator[] = [...base.indicators];
  const promises: Record<Language, string[]> = { kz: [], ru: [], en: [] };
  const realityChecks: Record<Language, string[]> = { kz: [], ru: [], en: [] };
  let extraWeight = 0;

  for (const term of JOB_TERMINOLOGY_PATTERNS) {
    const match = boundedText.match(term.regex);
    if (match) {
      extraWeight += term.severity === 'critical' ? 28 : 16;
      promises.kz.push(term.promise.kz);
      promises.ru.push(term.promise.ru);
      promises.en.push(term.promise.en);
      realityChecks.kz.push(term.reality.kz);
      realityChecks.ru.push(term.reality.ru);
      realityChecks.en.push(term.reality.en);

      indicators.push({
        id: term.id,
        severity: term.severity,
        indicatorCategory: term.indicatorCategory,
        evidence: match[0],
        label: {
          kz: 'Қазақстандық вербовка терминологиясы анықталды',
          ru: 'Обнаружена характерная терминология рискованной вербовки в РК',
          en: 'Kazakhstan-Specific Mule Recruitment Terminology Detected',
        },
        explanation: term.reality,
        legitimateNote: term.legitimateNote,
      });
    }
  }

  if (promises.ru.length === 0 && !base.coverage.limitExceeded) {
    promises.kz.push('Жұмысқа тартудың белгілі сөз үлгілері табылмады.');
    promises.ru.push('Известные шаблоны вербовки в тексте не найдены.');
    promises.en.push('No known recruitment wording matched the text.');
    realityChecks.kz.push('Жұмыс берушінің БСН-ін және ресми еңбек шартын сұрау қажет.');
    realityChecks.ru.push('Подозрительная вакансия не означает автоматически преступление — проверьте БИН и трудовой договор.');
    realityChecks.en.push('Even ordinary listings require verifying employer BIN and a written contract; suspicious wording alone never proves criminality.');
  }

  const finalScore = extraWeight ? Math.min(98, Math.max(base.score, 22 + extraWeight)) : base.score;
  const verdict: VerdictLevel =
    finalScore >= 70 ? 'critical' : finalScore > 0 ? 'warning' : 'insufficient_data';

  return {
    analysis: {
      ...base,
      module: 'job-truth',
      category: verdict === 'insufficient_data' ? 'INSUFFICIENT_DATA' : 'JOB_RECRUITMENT',
      score: finalScore,
      verdict,
      indicators,
      headline: verdict === 'insufficient_data' ? INSUFFICIENT_DATA : {
        kz:
          verdict === 'critical'
            ? 'ЖҰМЫС ҰСЫНЫСЫНДА ЖОҒАРЫ ДРОППЕРЛІК ТӘУЕКЕЛДЕРІ БАР'
            : verdict === 'warning'
            ? 'ЖҰМЫС БЕРУШІНІ МІНДЕТТІ ТҮРДЕ ТЕКСЕРУ ҚАЖЕТ'
            : 'ЖҰМЫС ҰСЫНЫСЫНДА АЙҚЫН ҚАУІП БЕЛГІЛЕРІ ЖОҚ',
        ru:
          verdict === 'critical'
            ? 'ВЫСОКИЕ РИСКИ ФИНАНСОВОЙ СХЕМЫ В ВАКАНСИИ'
            : verdict === 'warning'
            ? 'ТРЕБУЕТСЯ ПРОВЕРКА РАБОТОДАТЕЛЯ И УСЛОВИЙ'
            : 'ЯВНЫХ ПРИЗНАКОВ НЕЛЕГАЛЬНОЙ СХЕМЫ НЕ НАЙДЕНО',
        en:
          verdict === 'critical'
            ? 'HIGH FINANCIAL-MULE RISK INDICATORS IN LISTING'
            : verdict === 'warning'
            ? 'EMPLOYER & CONTRACT VERIFICATION REQUIRED'
            : 'NO OBVIOUS MULE INDICATORS IN LISTING',
      },
      summary: base.coverage.limitExceeded ? base.summary : {
        kz: 'Ескерту: күмәнді хабарландыру автоматты түрде қылмыс болып саналмайды және ешкімді қылмыскер деп танымайды — бұл алдын алу тексерісі.',
        ru: 'Важно: выявление риск-маркеров не делает человека или компанию преступниками автоматически — это предварительная оценка для защиты студента.',
        en: 'Note: Flagging risk markers never classifies any person or company as criminal; this is a preliminary safeguard for students.',
      },
      disclaimer: PRELIMINARY_DISCLAIMER,
    },
    promises,
    realityChecks,
    questionsToAsk: {
      kz: [
        'Компанияның ресми атауы мен БСН (БИН) қандай?',
        'ҚР Еңбек кодексіне сәйкес ресми еңбек шарты жасала ма?',
        'Неліктен жалақыны бөтен карталар арқылы өткізу талап етіледі (ресми жұмыста бұлай болмайды)?',
      ],
      ru: [
        'Каково полное юридическое наименование и БИН компании в РК?',
        'Заключается ли письменный трудовой договор или договор ГПХ с официальными налогами?',
        'Почему требуется использовать мою личную карту для приёма/пересылки чужих средств?',
      ],
      en: [
        'What is the legal entity name and Kazakhstan BIN registration number?',
        'Will a written Labor Code contract or formal service agreement be signed?',
        'Why would a legitimate employer ever need a student’s personal bank card to route client transfers?',
      ],
    },
    safeVerificationSteps: {
      kz: [
        'eGov / stat.gov.kz арқылы компанияның БСН-ін тексеріңіз.',
        'enbek.kz немесе ресми корпоративтік домен арқылы вакансияның барын растаңыз.',
        'Банк паролін, CVV және 1414 кодын ешқашан бермеңіз.',
      ],
      ru: [
        'Проверьте БИН работодателя в открытых реестрах РК (kgd.gov.kz / stat.gov.kz).',
        'Сверьте вакансию на Enbek.kz или официальном домене компании.',
        'Ни при каких условиях не передавайте карту, пароль ЛК и коды 1414.',
      ],
      en: [
        'Verify the employer’s BIN in public RK business registries.',
        'Cross-check the role on Enbek.kz or the company’s official website.',
        'Never hand over your bank card, online-banking login, or 1414 SMS codes.',
      ],
    },
  };
}

export interface WalletSimOutput {
  status: 'safe' | 'warning' | 'frozen_sim';
  title: Record<Language, string>;
  indicators: Record<Language, string[]>;
  civilCodeNote: Record<Language, string>;
  freezeSimulationNote: Record<Language, string>;
  protectedAlternative: Record<Language, string>;
}

export function evaluateWalletSimulation(
  scenario: 'grant_incoming' | 'normal_outgoing' | 'third_party_p2p',
  amountKzt: number,
  lang: Language
): WalletSimOutput {
  if (scenario === 'third_party_p2p') {
    return {
      status: 'frozen_sim',
      title: {
        kz: `СИМУЛЯЦИЯ: ${amountKzt.toLocaleString()} ₸ күмәнді 3-ші тұлға P2P транзиті`,
        ru: `СИМУЛЯЦИЯ: Подозрительный транзитный перевод ${amountKzt.toLocaleString()} ₸ (P2P)`,
        en: `SIMULATION: High-Risk Third-Party P2P Transit (${amountKzt.toLocaleString()} ₸)`,
      },
      indicators: {
        kz: [
          'Белгісіз жіберушіден келген қаражатты шұғыл P2P арқылы аудару сұралды.',
          'Аударым сомасы әдеттегі студенттік стипендия профиліне сәйкес келмейді.',
        ],
        ru: [
          'Поступление средств от неизвестного третьего лица с последующим срочным выводом в P2P.',
          'Несоответствие профиля операции обычным расходам студента.',
        ],
        en: [
          'Incoming transfer from an unverified third party paired with urgent P2P forwarding.',
          'Transaction pattern deviates from normal student stipend usage.',
        ],
      },
      civilCodeNote: {
        kz: 'ҚР АК 953-бабы (білім беру түсіндірмесі): егер бұл ақша алданған жәбірленушіден түскен болса, жәбірленуші оны шот иесінен өндіріп алу туралы азаматтық талап қоюы мүмкін.',
        ru: 'ГК РК ст. 953 (учебная справка): если средства поступили от потерпевшего без законных оснований, к владельцу счета может быть предъявлен гражданский иск о возврате неосновательного обогащения.',
        en: 'Civil Code Art. 953 (educational note): if funds originated from a scammed victim without legal basis, the victim may claim restitution from the receiving account holder.',
      },
      freezeSimulationNote: {
        kz: 'Оқу симуляциясы: нақты өмірде күмәнді операция кезінде банк комплаенс-тексеру аясында картаны уақытша шектеуі мүмкін (TAZA SHOT нақты банк шоттарын бұғаттамайды).',
        ru: 'Учебная симуляция последствий: в реальности обслуживающий банк может ограничить счет при поступлении жалобы (TAZA SHOT AI не имеет доступа к банкам и не блокирует реальные счета).',
        en: 'Simulated consequence: in reality a bank may restrict an account upon fraud report (TAZA SHOT has no bank access and cannot freeze real accounts).',
      },
      protectedAlternative: {
        kz: 'Қауіпсіз балама: аударымнан бас тартыңыз немесе қате түскен ақшаны басқа нөмірге аудармай, банк қолдауы арқылы ресми қайтару жасаңыз.',
        ru: 'Защищённая альтернатива: откажитесь от транзита; при ошибочном поступлении оформите возврат строго через официальную поддержку банка.',
        en: 'Protected alternative: refuse forwarding; for mistaken deposits, request an official reversal exclusively through your bank’s support.',
      },
    };
  }

  return {
    status: 'safe',
    title: {
      kz: `СИМУЛЯЦИЯ: ${amountKzt.toLocaleString()} ₸ қалыпты оқу операциясы`,
      ru: `СИМУЛЯЦИЯ: Штатная учебная операция ${amountKzt.toLocaleString()} ₸`,
      en: `SIMULATION: Standard Educational Transaction (${amountKzt.toLocaleString()} ₸)`,
    },
    indicators: {
      kz: ['Операция белгілі көзден/қалыпты студенттік мақсатта орындалды.'],
      ru: ['Признаков транзита средств третьих лиц в рамках симуляции не выявлено.'],
      en: ['No third-party transit or mule markers detected in this simulated operation.'],
    },
    civilCodeNote: {
      kz: 'ҚР Ата Заңы (2026) 29-бабына сәйкес заңды стипендия мен жеке жинақ заңмен қорғалады.',
      ru: 'Согласно ст. 29 Конституции РК (2026), законно полученная стипендия и личные сбережения охраняются законом.',
      en: 'Under Constitution RK (2026) Art. 29, lawfully received stipends and savings are protected property.',
    },
    freezeSimulationNote: {
      kz: 'Шотқа шектеу тәуекелі байқалмады (оқу симуляциясы).',
      ru: 'Учебная симуляция: индикаторов ограничения счета нет.',
      en: 'Educational simulation: no account restriction indicators triggered.',
    },
    protectedAlternative: {
      kz: 'Карта лимиттерін және eGov «Стоп-кредит» күйін үнемі бақылауда ұстаңыз.',
      ru: 'Поддерживайте лимиты в банковском приложении и проверяйте статус 2FA.',
      en: 'Maintain in-app card limits and keep 2FA enabled on banking accounts.',
    },
  };
}
