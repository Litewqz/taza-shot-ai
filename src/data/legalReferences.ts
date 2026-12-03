import type { LegalReference, OfficialContact } from '../types.ts';

export const LEGAL_VERIFICATION_DATE = '2026-12-03';

export const LEGAL_DISCLAIMER: Record<'kz' | 'ru' | 'en', string> = {
  kz: 'Білім беру ақпараты: бұл материалдар тек құқықтық сауаттылық пен алдын алу мақсатында берілген және жеке заңгерлік кеңес болып табылмайды. Нақты құқықтық салдар істің мән-жайына байланысты туындауы мүмкін.',
  ru: 'Образовательная информация: материалы носят просветительский характер и не являются юридической консультацией. Потенциальные правовые последствия могут возникать в зависимости от конкретных фактов и обстоятельств дела.',
  en: 'Educational Information: This reference is for cyber-prevention and legal literacy only and does not constitute legal advice. Potential legal implications may arise depending on the specific facts and circumstances.',
};

export const LEGAL_REFERENCES: LegalReference[] = [
  {
    id: 'const-21',
    category: 'constitution',
    articleNumber: '21',
    codeTag: 'Ата Заң (2026) · 21-бап',
    officialTitle: {
      kz: 'ҚР Конституциясы (01.07.2026 ж. күшіне енген) — 21-бап',
      ru: 'Конституция РК (в силе с 01.07.2026 г.) — Статья 21',
      en: 'Constitution of RK (in force July 1, 2026) — Article 21',
    },
    plainExplanation: {
      kz: 'Жеке өмірге қол сұғылмаушылық, жеке және отбасылық құпия, дербес деректерді цифрлық технологияларды қоса алғанда заңсыз жинаудан, өңдеуден, сақтаудан және пайдаланудан қорғау құқығына заңмен кепілдік беріледі. Банк операциялары, жеке салымдар, хат алмасу мен телефон сөйлесулерінің құпиясы заңмен қорғалады.',
      ru: 'Право на неприкосновенность частной жизни, личную и семейную тайну, защиту персональных данных от их незаконного сбора, обработки, хранения и использования (в т.ч. с применением цифровых технологий) гарантируется законом. Тайна банковских операций, вкладов, переписки и телефонных переговоров охраняется законом.',
      en: 'Guarantees inviolability of private life, personal and family secrets, and protection of personal data against unlawful collection, processing, storage, and use (including digital technologies), alongside statutory secrecy of banking operations, deposits, correspondence, and calls.',
    },
    applicableConditions: {
      kz: "Жеке өмірге, дербес деректерге, хат алмасуға және банк операцияларының құпиясына қолданылады.",
      ru: "Охватывает частную жизнь, персональные данные, тайну переписки и банковских операций.",
      en: "Covers privacy, personal data, confidentiality of correspondence and banking transactions.",
    },
    limitations: {
      kz: 'Заңда тікелей көзделген жағдайларда (мысалы, сот санкциясымен жедел-тергеу әрекеттері кезінде) шектелуі мүмкін.',
      ru: 'Не является абсолютным иммунитетом: допускаются законные ограничения в случаях и порядке, прямо установленных законом.',
      en: 'Subject to narrow statutory exceptions expressly established by law (e.g., authorized investigative procedures).',
    },
    sourceUrl: "https://www.akorda.kz/ru/konstituciya-respubliki-kazahstan-3053339",
    sourceName: "Akorda — Конституция РК",
    verificationDate: LEGAL_VERIFICATION_DATE,
  },
  {
    id: 'const-29',
    category: 'constitution',
    articleNumber: '29',
    codeTag: 'Ата Заң (2026) · 29-бап',
    officialTitle: {
      kz: 'ҚР Конституциясы (01.07.2026 ж. күшіне енген) — 29-бап',
      ru: 'Конституция РК (в силе с 01.07.2026 г.) — Статья 29',
      en: 'Constitution of RK (in force July 1, 2026) — Article 29',
    },
    plainExplanation: {
      kz: 'ҚР азаматтары заңды түрде алынған кез келген мүлікке жеке меншік құқығына ие. Сот шешімінсіз ешкімді өз мүлкінен айыруға болмайды. Сондай-ақ заңды кәсіпкерлік еркіндігі кепілдендіріледі және жосықсыз бәсекеге тыйым салынады.',
      ru: 'Граждане РК имеют право частной собственности на любое законно приобретенное имущество. Никто не может быть лишен своего имущества иначе как по решению суда. Гарантируется свобода законного предпринимательства и запрещается недобросовестная конкуренция.',
      en: 'Citizens hold private property rights to any lawfully acquired property; no one may be deprived of property except by court decision. Lawful entrepreneurship is guaranteed and unfair competition is prohibited.',
    },
    applicableConditions: {
      kz: "Азаматтардың заңды түрде алған мүлкіне жеке меншік құқығын қорғайды.",
      ru: "Защищает право граждан на частную собственность на законно приобретённое имущество.",
      en: "Protects citizens’ private ownership of lawfully acquired property.",
    },
    limitations: {
      kz: "Аталған қағида банктің уақытша шектеуінің негізін немесе нақты даудың нәтижесін анықтамайды.",
      ru: "Из этой нормы нельзя вывести основание временного ограничения банком или результат конкретного спора.",
      en: "This principle does not determine the grounds for a temporary bank restriction or the outcome of a dispute.",
    },
    sourceUrl: "https://www.akorda.kz/ru/konstituciya-respubliki-kazahstan-3053339",
    sourceName: "Akorda — Конституция РК",
    verificationDate: LEGAL_VERIFICATION_DATE,
  },
  {
    id: 'const-36',
    category: 'constitution',
    articleNumber: '36',
    codeTag: 'Ата Заң (2026) · 36-бап',
    officialTitle: {
      kz: 'ҚР Конституциясы (01.07.2026 ж. күшіне енген) — 36-бап',
      ru: 'Конституция РК (в силе с 01.07.2026 г.) — Статья 36',
      en: 'Constitution of RK (in force July 1, 2026) — Article 36',
    },
    plainExplanation: {
      kz: 'Әрбір адам ҚР Конституциясы мен заңнамасын сақтауға, басқа тұлғалардың құқықтарын, бостандықтарын, ар-намысы мен қадір-қасиетін, сондай-ақ мемлекеттік рәміздерді құрметтеуге міндетті.',
      ru: 'Каждый человек обязан соблюдать Конституцию и законодательство Республики Казахстан, уважать права, свободы, честь и достоинство других лиц, а также государственные символы РК.',
      en: 'Every person is obliged to observe the Constitution and laws of the Republic of Kazakhstan, respect the rights, freedoms, honor, and dignity of others, and respect state symbols.',
    },
    applicableConditions: {
      kz: "Конституция мен заңнаманы сақтау және өзге адамдардың құқықтарын құрметтеу жөніндегі жалпы міндет.",
      ru: "Устанавливает общую обязанность соблюдать Конституцию и законы и уважать права других.",
      en: "Sets a general duty to observe the Constitution and laws and respect other people’s rights.",
    },
    limitations: {
      kz: "Нақты жауапкершілік қолданылатын заңға және істің мән-жайына байланысты.",
      ru: "Конкретная ответственность зависит от применимого закона и обстоятельств дела.",
      en: "Specific liability depends on the applicable law and facts.",
    },
    sourceUrl: "https://www.akorda.kz/ru/konstituciya-respubliki-kazahstan-3053339",
    sourceName: "Akorda — Конституция РК",
    verificationDate: LEGAL_VERIFICATION_DATE,
  },
  {
    id: 'cc-190',
    category: 'criminal',
    articleNumber: '190',
    codeTag: 'ҚР ҚК · 190-бап',
    officialTitle: {
      kz: 'ҚР Қылмыстық кодексі — 190-бап (Алаяқтық)',
      ru: 'Уголовный кодекс РК — Статья 190 (Мошенничество)',
      en: 'Criminal Code of RK — Article 190 (Fraud)',
    },
    plainExplanation: {
      kz: 'Алдау немесе сенімді теріс пайдалану жолымен бөтеннің мүлкін жымқыру немесе бөтеннің мүлкіне құқықты иемдену, оның ішінде ақпараттық жүйелерді пайдалану арқылы жасалған интернет-алаяқтық.',
      ru: 'Хищение чужого имущества или приобретение права на чужое имущество путем обмана или злоупотребления доверием, включая совершение с использованием информационных систем (интернет-мошенничество).',
      en: 'Theft of property or acquisition of property rights via deception or abuse of trust, including offenses committed through information systems (online fraud).',
    },
    applicableConditions: {
      kz: 'Істің мән-жайына қарай, ақпараттық жүйе арқылы алдауға жәрдемдескен жағдайда 190-бап бойынша тексеру жүргізілуі мүмкін.',
      ru: 'Потенциальные правовые последствия могут возникать при содействии обману или получении похищенных средств через информационные системы, в зависимости от установленного умысла и фактов.',
      en: 'Potential legal implications may arise if facilitating online deception or receiving deceived victims’ funds, depending on established intent and facts.',
    },
    limitations: {
      kz: 'Кінә тек сотпен және дәлелденген ниет/мән-жай негізінде анықталады.',
      ru: 'Квалификация требует доказательства состава правонарушения и умысла следствием и судом.',
      en: 'Requires formal investigation and proof of elements and intent by law enforcement and courts.',
    },
    sourceUrl: "https://www.gov.kz/org/abay-semey-chagan/documents/details/853583",
    sourceName: "gov.kz — текст УК РК",
    revisionUnconfirmed: true,
    verificationDate: LEGAL_VERIFICATION_DATE,
  },
  {
    id: 'cc-205-206',
    category: 'criminal',
    articleNumber: '205–206',
    codeTag: 'ҚР ҚК · 205–206-бап',
    officialTitle: {
      kz: 'ҚР Қылмыстық кодексі — 205, 206-баптар (Ақпаратқа заңсыз қол жеткізу және модификация)',
      ru: 'Уголовный кодекс РК — Статьи 205–206 (Неправомерный доступ и модификация информации)',
      en: 'Criminal Code of RK — Articles 205–206 (Unauthorized Access & Information Interference)',
    },
    plainExplanation: {
      kz: "205-бап қорғалатын ақпаратқа немесе тиісті жүйеге құқыққа қайшы қол жеткізуге, 206-бап ақпаратты құқыққа қайшы жоюға немесе өзгертуге қатысты.",
      ru: "Ст. 205 касается неправомерного доступа к информации, системе или сети. Ст. 206 касается неправомерного уничтожения или модификации информации.",
      en: "Article 205 concerns unlawful access to information, a system or a network. Article 206 concerns unlawful destruction or modification of information.",
    },
    applicableConditions: {
      kz: '1414 кодтары, ЭЦҚ немесе қашықтан басқару қосымшалары арқылы бөтен аккаунтқа заңсыз кірген жағдайларда маңызды.',
      ru: 'Применяется при несанкционированном проникновении в банковские/eGov аккаунты (в т.ч. через перехваченные коды 1414 или программы удаленного доступа) при наличии существенного вреда.',
      en: 'Relevant when accounts (banking/eGov) are compromised via harvested 1414 codes or remote-access malware resulting in substantial harm.',
    },
    limitations: {
      kz: "Қолдану үшін әрекеттің заңда көрсетілген белгілері мен салдары анықталуы керек.",
      ru: "Для применения конкретной части должны быть установлены предусмотренные законом признаки и последствия.",
      en: "The elements and consequences required by the relevant provision must be established.",
    },
    sourceUrl: "https://www.gov.kz/org/abay-semey-chagan/documents/details/853583",
    sourceName: "gov.kz — текст УК РК",
    revisionUnconfirmed: true,
    verificationDate: LEGAL_VERIFICATION_DATE,
  },
  {
    id: 'cc-217',
    category: 'criminal',
    articleNumber: '217',
    codeTag: 'ҚР ҚК · 217-бап',
    officialTitle: {
      kz: 'ҚР Қылмыстық кодексі — 217-бап (Қаржы пирамидасын құру және басқару)',
      ru: 'Уголовный кодекс РК — Статья 217 (Создание и руководство финансовой пирамидой)',
      en: 'Criminal Code of RK — Article 217 (Financial Pyramid Schemes)',
    },
    plainExplanation: {
      kz: "217-бап қаржы пирамидасын құру мен оған басшылық етуге қатысты. Жарнамаға 217-1-бапта бөлек норма бар.",
      ru: "Ст. 217 относится к созданию и руководству финансовой пирамидой. Для рекламы предусмотрена отдельная ст. 217-1.",
      en: "Article 217 concerns creating or directing a financial pyramid. Article 217-1 addresses advertising separately.",
    },
    applicableConditions: {
      kz: '«Тәуекелсіз пассивті табыс», «күнделікті жоғары пайыз» сияқты жалған инвестициялық жобаларға қатысты.',
      ru: 'Потенциально применимо к псевдо-инвестиционным «арбитражным» и депозитным чатам с обещанием гарантированной ежедневной доходности.',
      en: 'Relevant to pseudo-investment or "arbitrage pool" chats promising guaranteed daily returns.',
    },
    limitations: {
      kz: "Уәде етілген табыс өздігінен пирамиданың дәлелі емес.",
      ru: "Само по себе обещание дохода не устанавливает наличие пирамиды.",
      en: "A promised return alone does not establish that a pyramid exists.",
    },
    sourceUrl: "https://www.gov.kz/situations/236/682?lang=ru",
    sourceName: "gov.kz — создание и реклама финансовых пирамид",
    verificationDate: LEGAL_VERIFICATION_DATE,
  },
  {
    id: 'cc-218',
    category: 'criminal',
    articleNumber: '218',
    codeTag: 'ҚР ҚК · 218-бап',
    officialTitle: {
      kz: 'ҚР Қылмыстық кодексі — 218-бап (Қылмыстық жолмен алынған ақшаны заңдастыру)',
      ru: 'Уголовный кодекс РК — Статья 218 (Легализация / отмывание преступных доходов)',
      en: 'Criminal Code of RK — Article 218 (Legalization of Criminal Proceeds)',
    },
    plainExplanation: {
      kz: 'Қылмыстық жолмен алынған ақшаны немесе мүлікті заңды айналымға тарту (мәмілелер жасау, айырбастау, аудару, шығу тегін немесе орналасқан жерін жасыру).',
      ru: 'Вовлечение в законный оборот денег или имущества, полученных преступным путем (конвертация, перевод, сокрытие подлинного источника и способа распоряжения).',
      en: 'Integrating money or property derived from criminal activity into lawful circulation via transfers, crypto conversion, or concealing origin.',
    },
    applicableConditions: {
      kz: "Бұл бапты қолдану үшін мүліктің қылмыстық жолмен алынуы және заңда көрсетілген әрекеттердің белгілері бағаланады.",
      ru: "Применимость зависит от преступного происхождения имущества и признаков описанного в законе действия.",
      en: "Applicability depends on the criminal origin of the assets and the statutory elements of the conduct.",
    },
    limitations: {
      kz: 'AI-бағалау қылмысты дәлелдемейді; құқықтық саралауды тек уәкілетті органдар мен сот жүргізеді.',
      ru: 'AI-индикатор не устанавливает виновность; квалификация зависит от доказательств по делу.',
      en: 'An AI indicator never establishes guilt; statutory qualification depends on formal evidence.',
    },
    sourceUrl: "https://www.gov.kz/org/abay-semey-chagan/documents/details/853583",
    sourceName: "gov.kz — текст УК РК",
    revisionUnconfirmed: true,
    verificationDate: LEGAL_VERIFICATION_DATE,
  },
  {
    "id": "cc-232-1",
    "category": "criminal",
    "articleNumber": "232-1",
    "codeTag": "ҚР ҚК · 232-1-бап",
    "officialTitle": {
      "kz": "ҚР Қылмыстық кодексі — 232-1-бап (Банк шотына қолжетімділік және заңсыз аударымдар)",
      "ru": "УК РК — ст. 232-1 (Доступ к счёту и незаконные переводы)",
      "en": "Criminal Code of Kazakhstan — Art. 232-1 (Account access and unlawful transfers)"
    },
    "plainExplanation": {
      "kz": "Бап банк шотына, төлем құралына немесе сәйкестендіру құралына қолжетімділікті заңсыз ұсыну, беру не алу, сондай-ақ кейбір заңсыз төлемдер мен аударымдарға қатысты.",
      "ru": "Статья касается незаконного предоставления, передачи или приобретения доступа к банковскому счёту, платёжному инструменту или средству идентификации, а также незаконных платежей и переводов.",
      "en": "The article concerns unlawfully providing, transferring or acquiring access to bank accounts, payment instruments or identification methods, and unlawful payments or transfers."
    },
    "applicableConditions": {
      "kz": "Бөгде адамға ақша аудару немесе шотқа қолжетімділік беру үшін сыйақы ұсынса, банкіңізбен ресми арна арқылы кеңесіңіз.",
      "ru": "Если вам предлагают вознаграждение за доступ к счёту или переводы в интересах другого лица, обратитесь в банк по официальному каналу.",
      "en": "If offered payment for account access or making transfers for someone else, contact your bank through its official channel."
    },
    "limitations": {
      "kz": "Саралау әрекет пен тиісті бап бөлігінің белгілеріне байланысты.",
      "ru": "Квалификация зависит от действий, обстоятельств и признаков конкретной части статьи.",
      "en": "Classification depends on the conduct and the elements of the relevant part of the article."
    },
    "sourceUrl": "https://www.gov.kz/org/qriim/press/news/details/1041087?lang=ru",
    "sourceName": "gov.kz — МВД РК о ст. 232-1",
    verificationDate: LEGAL_VERIFICATION_DATE,
  },
  {
    id: 'civil-953',
    category: 'civil',
    articleNumber: '953',
    codeTag: 'ҚР АК · 953-бап',
    officialTitle: {
      kz: 'ҚР Азаматтық кодексі (Ерекше бөлім) — 953-бап (Негізсіз баюды қайтару міндеті)',
      ru: 'Гражданский кодекс РК (Особенная часть) — Статья 953 (Неосновательное обогащение)',
      en: 'Civil Code of RK (Special Part) — Article 953 (Unjust Enrichment)',
    },
    plainExplanation: {
      kz: 'Заңнамада немесе мәміледе белгіленген негіздерсіз басқа тұлғаның есебінен мүлік алған немесе жинаған тұлға (алушы) негізсіз алған мүлікті жәбірленушіге қайтаруға міндетті (ҚР АК 960-бабындағы ерекшеліктерді қоспағанда).',
      ru: 'Лицо (приобретатель), которое без установленных законодательством или сделкой оснований приобрело или сберегло имущество за счет другого лица (потерпевшего), обязано возвратить неосновательно приобретенное (кроме случаев ст. 960 ГК РК), независимо от того, стало ли обогащение результатом действий третьих лиц.',
      en: 'A person who acquires or saves property at another’s expense without statutory or contractual grounds must return the unjust enrichment (subject to Art. 960 exceptions), regardless of whether third parties caused the transfer.',
    },
    applicableConditions: {
      kz: 'Ақша негізсіз алынған жағдайда қайтару мәселесі нақты мән-жайларға байланысты қаралады.',
      ru: 'Возврат зависит от основания платежа, обстоятельств получения и предусмотренных законом исключений.',
      en: 'Restitution depends on the legal basis for the payment, the circumstances of receipt and statutory exceptions.',
    },
    limitations: {
      kz: '960-бапта көзделген қайтаруға жатпайтын ерекше жағдайлар мен сот дәлелдемелері ескеріледі.',
      ru: 'Ограничено исключениями ст. 960 ГК РК и требует установления обстоятельств судом.',
      en: 'Subject to Art. 960 exceptions and judicial determination of facts.',
    },
    sourceUrl: "https://www.gov.kz/org/energo/documents/details/14086?lang=ru",
    sourceName: "gov.kz — ГК РК, особенная часть",
    revisionUnconfirmed: true,
    verificationDate: LEGAL_VERIFICATION_DATE,
  },
  {
    id: 'law-94v',
    category: 'civil',
    articleNumber: '94-V',
    codeTag: 'Заң № 94-V · 1, 7, 9, 22-бап',
    officialTitle: {
      kz: '«Дербес деректер және оларды қорғау туралы» 2013 ж. 21 мамырдағы № 94-V ҚР Заңы',
      ru: 'Закон РК от 21 мая 2013 года № 94-V «О персональных данных и их защите»',
      en: 'Law of RK No. 94-V of 21 May 2013 on Personal Data and Their Protection',
    },
    plainExplanation: {
      kz: 'Дербес деректерді жинау, өңдеу және қорғау тәртібін реттейді (1-бап — ұғымдар; 7-бап — келісім негіздері; 9-бап — келісімсіз жинау негіздері; 22-бап — деректерді қорғау жөніндегі міндетті шаралар).',
      ru: 'Определяет правовые основы сбора, обработки и защиты персональных данных (ст. 1 — понятия; ст. 7 — условия сбора с согласия субъекта; ст. 9 — законные исключения; ст. 22 — меры по защите персональных данных).',
      en: 'Regulates collection, processing, and protection of personal data (Art. 1 definitions; Art. 7 consent requirements; Art. 9 statutory exceptions; Art. 22 mandatory security safeguards).',
    },
    applicableConditions: {
      kz: "Жоба деректерді азайтып, скриншоттарды жергілікті өңдейді. Бұл заң талаптарының толық орындалуын растамайды.",
      ru: "Приложение минимизирует данные и обрабатывает изображения локально. Соответствие всем требованиям закона отдельно не оценивалось.",
      en: "The app minimizes data and processes images locally. Full legal compliance has not been assessed.",
    },
    limitations: {
      kz: '9-бапқа сәйкес құқық қорғау және сот органдарының заңды қызметінде ерекшеліктер көзделген.',
      ru: 'Статья 9 содержит законные исключения (правоохранительные органы, суды и иные случаи по закону).',
      en: 'Article 9 specifies statutory exceptions for law enforcement, courts, and other legal duties.',
    },
    sourceUrl: "https://www.gov.kz/org/karaganda-buhar-zhyrau-zhanaozen/documents/details/713698?lang=ru",
    sourceName: "gov.kz — текст закона № 94-V",
    revisionUnconfirmed: true,
    verificationDate: LEGAL_VERIFICATION_DATE,
  },
];

export const OFFICIAL_CONTACTS: OfficialContact[] = [
  {
    id: 'police-102',
    organizationName: {
      kz: 'ҚР ІІМ Полициясы (Жедел байланыс)',
      ru: 'Полиция МВД РК (Экстренная линия)',
      en: 'Police MIA RK (Emergency Line)',
    },
    contactPrimary: '102',
    contactSecondary: "qamqor.gov.kz",
    purpose: {
      kz: 'Алаяқтық, қаражат жымқыру, бопсалау және киберқылмыс фактілері бойынша жедел хабарлау',
      ru: 'Оперативное сообщение о фактах мошенничества, хищения средств, вымогательства и киберпреступлений',
      en: 'Immediate emergency reporting for fraud, theft, extortion, and cybercrime incidents',
    },
    scopeNote: {
      kz: "102 — полиция. Банк картасы бойынша қызмет көрсетуші банкке ресми арна арқылы тікелей хабарласыңыз.",
      ru: "102 — полиция. По карте обращайтесь напрямую в свой банк по официальному каналу.",
      en: "102 reaches the police. For your card, contact your own bank through its official channel.",
    },
    officialSource: "gov.kz — полиция МВД РК",
    sourceUrl: "https://www.gov.kz/org/mvd-mangystau/press/news/details/1282157?directionId=_2676&lang=ru",
    verificationDate: LEGAL_VERIFICATION_DATE,
    isUniversalEmergency: true,
  },
  {
    id: 'eotinish',
    organizationName: {
      kz: 'eOtinish — Мемлекеттік органдарға ресми өтініш беру порталы',
      ru: 'eOtinish — Единая платформа приема обращений в госорганы',
      en: 'eOtinish — Official Government Petition Portal',
    },
    contactPrimary: "eotinish.kz",
    contactSecondary: "eGov Mobile · eOtinish",
    purpose: {
      kz: "Тиісті мемлекеттік органға жазбаша өтінішті пайдаланушы өзі жібереді.",
      ru: "Пользователь самостоятельно подаёт письменное обращение в соответствующий госорган.",
      en: "Submit a written request to the relevant authority yourself.",
    },
    scopeNote: {
      kz: "Ресми арнада қол қойып, жібергеннен кейін тіркеу нөмірін тексеріңіз.",
      ru: "После подписания и отправки на официальной платформе проверьте регистрационный номер.",
      en: "After signing and submitting on the official platform, check the registration number.",
    },
    officialSource: "gov.kz — инструкция eOtinish",
    sourceUrl: "https://www.gov.kz/org/enbek-zhetysu/press/news/details/1338474?lang=ru",
    verificationDate: LEGAL_VERIFICATION_DATE,
    isUniversalEmergency: false,
  },
  {
    id: 'afm-rk',
    organizationName: {
      kz: 'ҚР Қаржылық мониторинг агенттігі (АФМ ҚР)',
      ru: 'Агентство по финансовому мониторингу (АФМ РК)',
      en: 'Financial Monitoring Agency of RK (AFM RK)',
    },
    contactPrimary: '1458',
    contactSecondary: "+7 (7172) 70-84-79",
    purpose: {
      kz: "АФМ құзыретіндегі экономикалық құқық бұзушылықтар жөнінде ақпарат пен кеңес.",
      ru: "Информация и консультации по экономическим правонарушениям в компетенции АФМ.",
      en: "Information and guidance on economic offences within the AFM’s remit.",
    },
    scopeNote: {
      kz: "1458 — call-орталық. Қосымша нөмір — АФМ кезекші бөлімі. Карта бойынша өз банкіңізге хабарласыңыз.",
      ru: "1458 — call-центр. Дополнительный номер — дежурная часть АФМ. По карте обращайтесь в свой банк.",
      en: "1458 is the call centre. The additional number reaches the AFM duty office. Contact your bank for card issues.",
    },
    officialSource: "gov.kz — АФМ РК",
    sourceUrl: "https://www.gov.kz/org/afm/press/news/details/1291616?lang=ru",
    verificationDate: LEGAL_VERIFICATION_DATE,
    isUniversalEmergency: false,
  },
  {
    id: 'nb-antifraud',
    organizationName: {
      kz: "Қазақстан Ұлттық Банкі — байланыс орталығы",
      ru: "Национальный Банк Казахстана — контакт-центр",
      en: "National Bank of Kazakhstan — Contact Centre",
    },
    contactPrimary: '1477',
    contactSecondary: "nationalbank.kz",
    purpose: {
      kz: "1477 — Ұлттық Банктің кеңес беру желісі. Жұмыс күндері 09:00–18:30.",
      ru: "1477 — консультационный номер НБК. Рабочие дни, 09:00–18:30.",
      en: "1477 is the NBK information line. Working days, 09:00–18:30.",
    },
    scopeNote: {
      kz: 'Карта бұғатталса — тікелей қызмет көрсетуші банкіңізге хабарласыңыз',
      ru: 'При блокировке счета/карты обращайтесь напрямую в ваш обслуживающий банк',
      en: 'If an account/card is frozen, contact your servicing bank directly',
    },
    officialSource: "Национальный Банк Казахстана — контакты",
    sourceUrl: "https://nationalbank.kz/ru/page/kontakty",
    verificationDate: LEGAL_VERIFICATION_DATE,
    isUniversalEmergency: false,
  },
  {
    id: 'egov-stopcredit',
    organizationName: {
      kz: 'eGov Mobile / egov.kz — «Стоп-кредит» қызметі',
      ru: 'eGov Mobile / egov.kz — «Стоп-кредит» (добровольный отказ от займов)',
      en: 'eGov Mobile / egov.kz — "Stop-Credit" Service',
    },
    contactPrimary: 'egov.kz',
    contactSecondary: "1414 · eGov",
    purpose: {
      kz: "Банк қарызы мен микрокредит алудан ерікті түрде бас тарту қызметі.",
      ru: "Добровольный отказ от получения банковских займов и микрокредитов.",
      en: "Voluntary refusal to receive bank loans and microloans.",
    },
    scopeNote: {
      kz: "Өтінішті пайдаланушы eGov сайтында немесе eGov Mobile арқылы өзі береді. Жекелеген ерекшеліктерді ресми түсіндірмеден тексеріңіз.",
      ru: "Заявку подаёт сам пользователь на eGov или в eGov Mobile. Исключения проверьте по разъяснениям регулятора.",
      en: "Apply yourself on eGov or in eGov Mobile. Check the regulator’s guidance for exceptions.",
    },
    officialSource: "gov.kz — АРРФР, инструкция «Стоп-кредит»",
    sourceUrl: "https://www.gov.kz/org/ardfm/press/news/details/1257542?lang=ru",
    verificationDate: LEGAL_VERIFICATION_DATE,
    isUniversalEmergency: false,
  },
];
