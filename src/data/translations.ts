import type { Language } from '../types.ts';

export interface Translations {
  brand: {
    subtitle: string;
    badge: string;
    zeroRetentionIdle: string;
    zeroRetentionDesc: string;
    themeDark: string;
    themeLight: string;
    sosButton: string;
    wipeSessionBtn: string;
    wipeConfirmTitle: string;
    wipeConfirmBody: string;
    wipeConfirmAction: string;
    wipeCancelAction: string;
    storageErrorNotice: string;
  };
  nav: {
    scanner: string;
    scannerShort: string;
    beforeClick: string;
    beforeClickShort: string;
    emergency: string;
    emergencyShort: string;
    jobTruth: string;
    jobTruthShort: string;
    simulator: string;
    simulatorShort: string;
    evidence: string;
    evidenceShort: string;
    cyberHub: string;
    cyberHubShort: string;
    pulse: string;
    pulseShort: string;
    trace: string;
    traceShort: string;
    legal: string;
    legalShort: string;
  };
  hero: {
    title: string;
    subtitle: string;
    kpiLatency: string;
    kpiCriminal: string;
    kpiCivil: string;
    kpiPrivacy: string;
  };
  scanner: {
    consoleTitle: string;
    consoleSubtitle: string;
    tabs: {
      text: string;
      screenshot: string;
      audio: string;
    };
    presetsLabel: string;
    textareaPlaceholder: string;
    textareaLabel: string;
    analyzeBtn: string;
    analyzingBtn: string;
    clearBtn: string;
    piiSafeBadge: string;
    piiMaskedBadge: string;
    piiDetail: string;
    screenshotDropTitle: string;
    screenshotDropHint: string;
    screenshotSampleBtn: string;
    ocrProcessing: string;
    ocrDone: string;
    audioTitle: string;
    audioPlayBtn: string;
    audioStopBtn: string;
    audioSpectrumLabel: string;
    audioFlagsTitle: string;
    audioFlags: string[];
    audioCallScript: string;
    gaugeTitle: string;
    gaugeRiskLabel: string;
    xrayTitle: string;
    xrayHint: string;
    xrayEmpty: string;
    xrayTooltipClose: string;
    timelineTitle: string;
    timelineSubtitle: string;
    protocolTitle: string;
    protocolSteps: { title: string; desc: string }[];
    sendToPulseBtn: string;
    sentToPulseBtn: string;
    copyReportBtn: string;
    copiedReportBtn: string;
    saveToEvidenceBtn: string;
    savedToEvidenceBtn: string;
    emergencyCardTitle: string;
    emergencyCardDesc: string;
    emergencyCardBtn: string;
    confidenceHeader: string;
    falsePositiveHeader: string;
    neverEnterWarning: string;
  };
  pulse: {
    title: string;
    subtitle: string;
    kpiPilotBase: string;
    kpiPilotSub: string;
    kpiSessionScans: string;
    kpiSessionSub: string;
    kpiCardSchemes: string;
    kpiCardSub: string;
    kpiDeepfakes: string;
    kpiDeepfakesSub: string;
    distributionTitle: string;
    distributionSub: string;
    feedTitle: string;
    feedSub: string;
    feedEmpty: string;
    dormTitle: string;
    dormSubtitle: string;
    dormPrivacyNote: string;
    dormNextBtn: string;
    dormResetBtn: string;
    dormPassTitle: string;
    dormPassSubtitle: string;
    dormStreakLabel: string;
    dormBadgeLabel: string;
    fieldTitle: string;
    fieldSubtitle: string;
    fieldAwarenessLabel: string;
    fieldBeforeLabel: string;
    fieldAfterLabel: string;
    fieldDeltaLabel: string;
    fieldFormTitle: string;
    fieldAliasPlaceholder: string;
    fieldFacultyLabel: string;
    fieldCaseLabel: string;
    fieldBeforeCheck: string;
    fieldAfterCheck: string;
    fieldAddBtn: string;
    fieldExportCsv: string;
    fieldPrintBtn: string;
    fieldColStudent: string;
    fieldColFaculty: string;
    fieldColCase: string;
    fieldColBefore: string;
    fieldColAfter: string;
    fieldColTime: string;
    yes: string;
    no: string;
  };
  trace: {
    title: string;
    subtitle: string;
    stepLabel: string;
    recipientLabel: string;
    liabilityLabel: string;
    shieldLabel: string;
    breakChainBadge: string;
  };
  legal: {
    title: string;
    subtitle: string;
    filters: {
      all: string;
      constitution: string;
      criminal: string;
      civil: string;
      hotlines: string;
    };
    hotlinesTitle: string;
    hotlinesSub: string;
    copyBtn: string;
    copiedBtn: string;
    sourceLabel: string;
    verifiedLabel: string;
    conditionsLabel: string;
    limitationsLabel: string;
  };
  footer: {
    line1: string;
    disclaimer: string;
    privacyLink: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  kz: {
    brand: {
      subtitle: 'Жастарды дропперлік пен кибервербовкадан қорғайтын цифрлық қалқан',
      badge: 'ORTAQ 2026 · ЗАҢ МЕН ТӘРТІП',
      zeroRetentionIdle: 'Жергілікті өңдеу · Ата Заң (2026) 21-бап',
      zeroRetentionDesc: 'Мәтін браузерде тексеріледі, суреттер жергілікті көрсетіледі',
      themeDark: 'Қараңғы Кибер',
      themeLight: 'Жарық GovTech',
      sosButton: 'SOS · Мен басып қойдым',
      wipeSessionBtn: 'Сессияны тазалау',
      wipeConfirmTitle: 'Жергілікті сессия деректерін толық жою керек пе?',
      wipeConfirmBody:
        'Бұл қосымша басқаратын сессия деректерін, студент профилін, сканерлеу тарихын, сақталған цифрлық дәлелдемелерді және уақытша файл сілтемелерін тазалайды. Ескерту: бұл браузер резервтеріндегі, скриншоттардағы немесе бұрын экспортталған файлдардағы көшірмелерді жоюға кепілдік бермейді.',
      wipeConfirmAction: 'Иә, жергілікті сессияны тазалау',
      wipeCancelAction: 'Бас тарту',
      storageErrorNotice: 'Браузердің sessionStorage жады шектеуіне жетті немесе қолжетімсіз. Кейбір деректер сақталмауы мүмкін — JSON экспорттаңыз немесе ескі жазбаларды тазалаңыз.',
    },
    nav: {
      scanner: 'Қауіптер сканері',
      scannerShort: 'Сканер',
      beforeClick: 'Басудан бұрын (URL/Тел)',
      beforeClickShort: 'Баспас бұрын',
      emergency: 'Мен басып қойдым (SOS)',
      emergencyShort: 'SOS',
      jobTruth: 'Жұмыс шындығы (Дроп)',
      jobTruthShort: 'Жұмыс',
      simulator: 'Бір қате қадам (Тренинг)',
      simulatorShort: 'Тренинг',
      evidence: 'Цифрлық дәлелдемелер',
      evidenceShort: 'Дәлелдер',
      cyberHub: 'Профиль және Радар',
      cyberHubShort: 'Кибер-Хаб',
      pulse: 'Кампус пульсі',
      pulseShort: 'Пульс',
      trace: 'Ақша ізі (Trace Map)',
      traceShort: 'Ақша ізі',
      legal: 'Ата Заң және Құқық',
      legalShort: 'Ата Заң',
    },
    hero: {
      title: 'TAZA SHOT AI — Сенбес бұрын ойлан. Жоғалтпас бұрын қорған.',
      subtitle:
        'Energo University (АЭжБУ) командасы әзірлеген құпиялылыққа басымдық беретін кибер-қорғаныс платформасы: алдын алу тексерісі, шұғыл SOS-әрекет, дәлелдеме қоймасы және ҚР заңнамалық анықтамалығы.',
      kpiLatency: 'Жергілікті эвристика',
      kpiCriminal: 'Ата Заң (2026) · 21, 29, 36',
      kpiCivil: 'ҚР АК 953-бап',
      kpiPrivacy: 'Жергілікті PII бүркемелеу',
    },
    scanner: {
      consoleTitle: 'Мультимодалды форензика консолі',
      consoleSubtitle: 'Мәтінді, чат скриншотын немесе қоңырау аудиосын тексеріңіз',
      tabs: {
        text: 'Мәтін / Чат',
        screenshot: 'Чат скриншоты',
        audio: 'Аудио және дипфейк',
      },
      presetsLabel: 'Қазылар алқасына арналған 1-басу оқу сценарийлері',
      textareaPlaceholder:
        'Күмәнді хабарламаны осында қойыңыз (Kaspi жалға беру, P2P USDT, 1414 коды)... ЖСН, карта нөмірлері және телефондар талдауға дейін жергілікті жасырылады.',
      textareaLabel: 'Күмәнді хабарлама мәтіні',
      analyzeBtn: 'Эвристикалық талдауды бастау',
      analyzingBtn: 'Талдау орындалуда...',
      clearBtn: 'Тазалау',
      piiSafeBadge: 'Авто-бүркемелеу белсенді: ЖСН/карта табылмады · 0',
      piiMaskedBadge: 'Авто-тазалау: ЖСН мен карталар жасырылды ·',
      piiDetail: 'Браузер жадында бүркемеленді (Ата Заң 2026, 21-бап)',
      screenshotDropTitle: 'Чат скриншотын жүктеңіз немесе сүйреп әкеліңіз',
      screenshotDropHint: 'PNG, JPG, WEBP · Жергілікті алдын ала қарау, сыртқы серверге жүктелмейді',
      screenshotSampleBtn: 'Оқу демо-скриншотын жүктеу (Kaspi-тұзақ)',
      ocrProcessing: 'Скриншот мәтін аймақтары оқылуда...',
      ocrDone: 'Алдын ала оқу аяқталды · Триггер-фразалар бөлінді',
      audioTitle: 'Кіріс қоңырау дипфейк-симуляторы («Банк ҚҚ / Деканат»)',
      audioPlayBtn: 'Оқу қоңырауын тыңдау (SpeechSynthesis)',
      audioStopBtn: 'Тоқтату',
      audioSpectrumLabel: 'Симуляциялық спектр 0 Hz – 15 kHz',
      audioFlagsTitle: 'Қоңыраудағы дабыл маркерлері',
      audioFlags: [
        'Жасанды интонация және уақыт қысымы',
        'Жоғары жиіліктегі синтез артефактілері (оқу үлгісі)',
        '1414 SMS-кодын шұғыл сұрау және тұтқаны қоймауды талап ету',
      ],
      audioCallScript:
        'Сәлеметсіз бе! Бұл университет деканаты мен банк қауіпсіздік қызметі. Сіздің атыңызға несие рәсімделуде. Шұғыл түрде 1414 SMS-кодын айтыңыз және қаражатты қауіпсіз шотқа аударыңыз, тұтқаны қоймаңыз!',
      gaugeTitle: 'Эвристикалық тәуекел индексі',
      gaugeRiskLabel: 'Тәуекел индексі',
      xrayTitle: '«X-Ray» интерактивті детекторы',
      xrayHint: 'Түсіндірмені көру үшін бөлектелген сөзді басыңыз',
      xrayEmpty: 'Қауіпті вербовка сөз тіркестері табылған жоқ.',
      xrayTooltipClose: 'Жабу',
      timelineTitle: 'Ықтимал салдар: ҚР-дағы 72 сағаттық оқу таймлайны',
      timelineSubtitle: 'Нақты істің мән-жайына байланысты туындауы мүмкін кезеңдерді қарап шығыңыз',
      protocolTitle: '3 қадамды шұғыл қорғаныс протоколы',
      protocolSteps: [
        {
          title: '1. Байланысты үзіңіз',
          desc: 'Карта реквизиттерін, 1414 кодын бермеңіз және бөтен аударымдарды қабылдамаңыз.',
        },
        {
          title: '2. Банк пен eGov-ты қорғаңыз',
          desc: 'Қызмет көрсетуші банк қосымшасында картаны шектеп, eGov Mobile арқылы «Стоп-кредит» қосыңыз.',
        },
        {
          title: '3. Ресми арналарға хабарлаңыз',
          desc: 'Материалдарды сақтаңыз. Алаяқтық күдігі болса, банкке және полицияға 102 нөмірі арқылы хабарласыңыз.',
        },
      ],
      sendToPulseBtn: 'Кампус пульсіне анонимді маркер жіберу',
      sentToPulseBtn: 'Анонимді маркер қосылды',
      copyReportBtn: 'Есепті көшіру',
      copiedReportBtn: 'Есеп көшірілді',
      saveToEvidenceBtn: 'Дәлелдемеге сақтау',
      savedToEvidenceBtn: 'Дәлелдемеге сақталды',
      emergencyCardTitle: 'Деректерді беріп немесе ақша аударып қойдыңыз ба?',
      emergencyCardDesc: 'Шұғыл SOS-нұсқаулықты ашып, қадамдық чек-лист пен ресми байланыстарды алыңыз.',
      emergencyCardBtn: 'SOS режимін ашу',
      confidenceHeader: 'Сенімділік және шектеулер',
      falsePositiveHeader: 'Ықтимал жалған дабылдар',
      neverEnterWarning: 'Ешқашан CVV кодын, банк құпиясөздерін, толық карта нөмірін немесе нақты 1414/SMS кодтарын осы жерге немесе бөтен сайттарға енгізбеңіз.',
    },
    pulse: {
      title: 'Кампус пульсі · Агрегатталған қауіп үрдістері (Demo + Сессия)',
      subtitle:
        'Жеке хаттарды оқымай-ақ (Ата Заң 2026, 21-бап) университет бойынша анонимді қауіп түрлерін оқу және сессиялық талдау',
      kpiPilotBase: 'Оқу іріктемесі (Demo)',
      kpiPilotSub: 'Синтетикалық мысалдар',
      kpiSessionScans: 'Сессия сканерлеуі',
      kpiSessionSub: 'Тікелей есептегіш',
      kpiCardSchemes: 'Карта схемалары (Demo)',
      kpiCardSub: 'Kaspi / Halyk + P2P',
      kpiDeepfakes: 'Дипфейк және 1414 (Demo)',
      kpiDeepfakesSub: 'Оқу үлестірімі',
      distributionTitle: 'Қауіп векторларының үлестірімі',
      distributionSub: 'Демо-деректер мен сессиялық маркерлер (нақты жеке бақылау жоқ)',
      feedTitle: 'Анонимді маркерлер ағыны',
      feedSub: 'Дербес деректерсіз тек уақыт, санат және DEMO/REPORTED белгісі',
      feedEmpty: 'Әзірге маркерлер жоқ.',
      dormTitle: '3 минуттық жатақхана онбординг сүзгісі (Оқу демосы)',
      dormSubtitle:
        'ҚР Ата Заңының (2026) 21-бабын сақтай отырып (жеке чаттарды оқымай) студенттің цифрлық дайындығын тексеру',
      dormPrivacyNote: 'Жеке чаттар оқылмайды · Ата Заң (2026) 21-бап',
      dormNextBtn: 'Жауапты растау',
      dormResetBtn: 'Қайта өту',
      dormPassTitle: 'Оқу цифрлық қалқан белгісі (DEMO)',
      dormPassSubtitle: 'Онбординг сәтті өтілді — бұл ресми ЖОО куәлігі емес',
      dormStreakLabel: 'Дұрыс жауап',
      dormBadgeLabel: 'Мәртебе',
      fieldTitle: 'Студенттік далалық тестілеу журналы (Демо-хаттама)',
      fieldSubtitle:
        'АЭжБУ факультеттері бойынша AI-талдауға дейінгі және кейінгі хабардарлықты тіркеу үлгісі',
      fieldAwarenessLabel: 'AI-дан кейінгі түсіну',
      fieldBeforeLabel: 'AI-ға дейін таныды',
      fieldAfterLabel: 'AI-дан кейін түсінді',
      fieldDeltaLabel: 'Өсім',
      fieldFormTitle: 'Жаңа тест жазбасын қосу',
      fieldAliasPlaceholder: 'Студент коды (мысалы: AUES-412)',
      fieldFacultyLabel: 'АЭжБУ факультеті',
      fieldCaseLabel: 'Триггер-кейс',
      fieldBeforeCheck: 'AI-ға дейін таныды',
      fieldAfterCheck: 'AI-дан кейін түсінді',
      fieldAddBtn: 'Хаттамаға қосу',
      fieldExportCsv: 'CSV экспорттау',
      fieldPrintBtn: 'Басып шығару / PDF',
      fieldColStudent: 'Студент',
      fieldColFaculty: 'Факультет',
      fieldColCase: 'Кейс',
      fieldColBefore: 'AI дейін',
      fieldColAfter: 'AI кейін',
      fieldColTime: 'Уақыты',
      yes: 'Иә',
      no: 'Жоқ',
    },
    trace: {
      title: 'Дропперлік схемасы: Ақша ізінің интерактивті оқу картасы',
      subtitle:
        'Төрт кезеңді тізбектегі қаражат қозғалысын және ықтимал құқықтық тәуекелдерді көру үшін кез келген түйінді басыңыз',
      stepLabel: 'Қадам',
      recipientLabel: 'Қаражатты кім алады',
      liabilityLabel: 'Ықтимал құқықтық тәуекелдер',
      shieldLabel: 'TAZA SHOT AI қалай алдын алады',
      breakChainBadge: 'Тәуекелді №2 қадамда тоқтату',
    },
    legal: {
      title: 'Ата Заң және ҚР Құқықтық қалқаны',
      subtitle:
        '01.07.2026 ж. күшіне енген ҚР Конституциясы (21, 29, 36-баптар), ҚК, АК, № 94-V Заңы және тексерілген ресми байланыстар',
      filters: {
        all: 'Барлық нормалар',
        constitution: 'Ата Заң (2026)',
        criminal: 'ҚР ҚК',
        civil: 'ҚР АК және № 94-V',
        hotlines: 'Ресми арналар',
      },
      hotlinesTitle: 'ҚР тексерілген ресми байланыс арналары',
      hotlinesSub: 'Әр арнаның нақты мақсаты, ресми дереккөзі және тексеру күні көрсетілген',
      copyBtn: 'Көшіру',
      copiedBtn: 'Көшірілді',
      sourceLabel: 'Дереккөз',
      verifiedLabel: 'Тексерілді',
      conditionsLabel: 'Қолдану аясы',
      limitationsLabel: 'Шектеулері',
    },
    footer: {
      line1:
        'TAZA SHOT AI · ORTAQ 2026: Жауапкершілік аумағы · Energo University (АЭжБУ / АУЭС) · «Заң мен тәртіп»',
      disclaimer:
        'Алдын алу және құпиялылық ескертуі: TAZA SHOT AI алдын ала эвристикалық талдау мен білім беру ақпаратын ұсынады (заңгерлік кеңес емес). Талдау браузерде жергілікті орындалады (Ата Заң 2026, 21-бап; № 94-V Заң).',
      privacyLink: 'Жергілікті сессияны тазалау',
    },
  },
  ru: {
    brand: {
      subtitle: 'Цифровой щит молодежи от дропперства и кибервербовки',
      badge: 'ORTAQ 2026 · ЗАҢ МЕН ТӘРТІП',
      zeroRetentionIdle: 'Локальный анализ · Ата Заң (2026) ст. 21',
      zeroRetentionDesc: 'Обработка в памяти браузера без автоматической отправки ПД на сервер',
      themeDark: 'Темный Кибер',
      themeLight: 'Светлый GovTech',
      sosButton: 'SOS · Я уже нажал',
      wipeSessionBtn: 'Очистить сессию',
      wipeConfirmTitle: 'Удалить все локальные данные текущей сессии?',
      wipeConfirmBody:
        'Будут удалены управляемые приложением данные сессии, профиль, история сканирований, сохраненные цифровые доказательства и временные ссылки на файлы. Важно: это не гарантирует удаление резервных копий браузера, скриншотов на устройстве или ранее скачанных файлов.',
      wipeConfirmAction: 'Да, очистить локальную сессию',
      wipeCancelAction: 'Отмена',
      storageErrorNotice: 'Достигнут лимит sessionStorage или хранилище недоступно. Экспортируйте данные в JSON или удалите лишние записи.',
    },
    nav: {
      scanner: 'Сканер угроз',
      scannerShort: 'Сканер',
      beforeClick: 'До клика (URL/Тел)',
      beforeClickShort: 'До клика',
      emergency: 'Я уже нажал (SOS)',
      emergencyShort: 'SOS',
      jobTruth: 'Правда о работе',
      jobTruthShort: 'Работа',
      simulator: 'Один неверный шаг',
      simulatorShort: 'Симулятор',
      evidence: 'Цифровые доказательства',
      evidenceShort: 'Улики',
      cyberHub: 'Профиль и Радар',
      cyberHubShort: 'Кибер-Хаб',
      pulse: 'Пульс кампуса',
      pulseShort: 'Пульс',
      trace: 'Схема дропперства',
      traceShort: 'Схема',
      legal: 'Ата Заң и Правовой щит',
      legalShort: 'Ата Заң',
    },
    hero: {
      title: 'TAZA SHOT AI — Думай до того, как довериться. Защитись до потери.',
      subtitle:
        'Платформа киберзащиты студентов от команды Energo University (АУЭС): проверка ссылок и вакансий до действия, экстренный SOS-протокол, сейф доказательств и актуальный Правовой щит РК.',
      kpiLatency: 'Локальная эвристика',
      kpiCriminal: 'Ата Заң (2026) · 21, 29, 36',
      kpiCivil: 'ГК РК ст. 953',
      kpiPrivacy: 'Локальное маскирование ПД',
    },
    scanner: {
      consoleTitle: 'Мультимодальная консоль форензики',
      consoleSubtitle: 'Проверьте текст переписки, скриншот чата или входящий звонок',
      tabs: {
        text: 'Текст / Чат',
        screenshot: 'Скриншот чата',
        audio: 'Аудио и дипфейк',
      },
      presetsLabel: 'Учебные демо-сценарии для жюри в 1 клик',
      textareaPlaceholder:
        'Вставьте подозрительное сообщение (аренда Kaspi, P2P USDT, код 1414)... ИИН, номера карт и телефоны маскируются локально до анализа.',
      textareaLabel: 'Текст подозрительного сообщения',
      analyzeBtn: 'Запустить эвристику',
      analyzingBtn: 'Анализ угроз...',
      clearBtn: 'Очистить',
      piiSafeBadge: 'Авто-очистка активна: ИИН/карты не найдены · 0',
      piiMaskedBadge: 'Авто-маскирование ПД выполнено ·',
      piiDetail: 'Скрыто локально в ОЗУ (ст. 21 Конституции РК 2026)',
      screenshotDropTitle: 'Загрузите или перетащите скриншот переписки',
      screenshotDropHint: 'PNG, JPG, WEBP · Локальный предпросмотр без загрузки на внешний сервер',
      screenshotSampleBtn: 'Загрузить учебный демо-скриншот (Kaspi-ловушка)',
      ocrProcessing: 'Локальная симуляция OCR выделяет фрагменты...',
      ocrDone: 'Предпросмотр готов · Выделены учебные триггеры',
      audioTitle: 'Интерактивный симулятор звонка («СБ банка / Деканат»)',
      audioPlayBtn: 'Прослушать учебный звонок (SpeechSynthesis)',
      audioStopBtn: 'Остановить',
      audioSpectrumLabel: 'Симуляция спектра 0 Hz – 15 kHz',
      audioFlagsTitle: 'Детектор тревожных признаков звонка',
      audioFlags: [
        'Неестественная интонация и психологическое давление',
        'Признаки синтеза речи (учебная модель 8–14 kHz)',
        'Запрос SMS-кода 1414 и запрет класть трубку',
      ],
      audioCallScript:
        'Алло! Вас беспокоит служба безопасности банка и деканат университета. На ваше имя пытаются оформить кредит. Срочно продиктуйте SMS-код 1414 и переведите средства на безопасный счет, не кладите трубку!',
      gaugeTitle: 'Эвристический индекс риска',
      gaugeRiskLabel: 'Индекс риска',
      xrayTitle: 'Интерактивный X-Ray детектор',
      xrayHint: 'Нажмите или наведите на выделенную фразу для справки',
      xrayEmpty: 'Известных фраз вербовки в тексте не обнаружено.',
      xrayTooltipClose: 'Закрыть',
      timelineTitle: 'Учебный сценарий последствий: 72 часа (симуляция в РК)',
      timelineSubtitle: 'Нажмите на любой этап — правовые последствия зависят от конкретных фактов дела',
      protocolTitle: '3-шаговый экстренный протокол защиты',
      protocolSteps: [
        {
          title: '1. Разорвите контакт',
          desc: 'Не передавайте данные карты, не называйте код 1414 и не принимайте чужие переводы.',
        },
        {
          title: '2. Защитите счета и eGov',
          desc: 'Заморозьте карту в приложении своего банка и активируйте «Стоп-кредит» в eGov Mobile.',
        },
        {
          title: '3. Обратитесь по официальным каналам',
          desc: 'Сохраните материалы. При подозрении на мошенничество обратитесь в банк и полицию по номеру 102.',
        },
      ],
      sendToPulseBtn: 'Отправить анонимный маркер в Пульс кампуса',
      sentToPulseBtn: 'Анонимный маркер добавлен',
      copyReportBtn: 'Копировать отчет',
      copiedReportBtn: 'Отчет скопирован',
      saveToEvidenceBtn: 'В сейф доказательств',
      savedToEvidenceBtn: 'Сохранено в улики',
      emergencyCardTitle: 'Уже передали данные или перевели деньги?',
      emergencyCardDesc: 'Откройте экстренный SOS-протокол с пошаговым чек-листом и проверенными контактами РК.',
      emergencyCardBtn: 'Открыть SOS режим',
      confidenceHeader: 'Уверенность и ограничения',
      falsePositiveHeader: 'Возможные ложные срабатывания',
      neverEnterWarning: 'Никогда не вводите CVV, пароли банка, полные номера карт или актуальные SMS-коды 1414 ни сюда, ни на сторонние сайты.',
    },
    pulse: {
      title: 'Пульс кампуса · Агрегированные паттерны (Demo + Сессия)',
      subtitle:
        'Образовательный обзор угроз без чтения личных чатов (ст. 21 Конституции РК 2026)',
      kpiPilotBase: 'Учебная выборка (Demo)',
      kpiPilotSub: 'Синтетические кейсы',
      kpiSessionScans: 'Сканов в сессии',
      kpiSessionSub: 'Живой счетчик сессии',
      kpiCardSchemes: 'Карточные схемы (Demo)',
      kpiCardSub: 'Kaspi / Halyk + P2P',
      kpiDeepfakes: 'Дипфейки и 1414 (Demo)',
      kpiDeepfakesSub: 'Учебная доля',
      distributionTitle: 'Распределение векторов угроз',
      distributionSub: 'Демонстрационная выборка и анонимные маркеры сессии',
      feedTitle: 'Лента анонимных маркеров',
      feedSub: 'Фиксируются только время, категория и статус (DEMO / REPORTED)',
      feedEmpty: 'Маркеров пока нет.',
      dormTitle: '3-минутный фильтр заселения в общежитие (Учебное демо)',
      dormSubtitle:
        'Проверка цифровой готовности без доступа к личным перепискам (ст. 21 Конституции РК 2026)',
      dormPrivacyNote: 'Личные чаты не читаются · Ата Заң (2026) ст. 21',
      dormNextBtn: 'Подтвердить ответ',
      dormResetBtn: 'Пройти заново',
      dormPassTitle: 'Учебный цифровой пропуск (DEMO)',
      dormPassSubtitle: 'Онбординг пройден — это учебный бейдж, а не официальный документ вуза',
      dormStreakLabel: 'Верных ответов',
      dormBadgeLabel: 'Статус',
      fieldTitle: 'Протокол полевого тестирования (Демо-реестр)',
      fieldSubtitle:
        'Учебный реестр замеров распознавания угроз ДО и ПОСЛЕ разбора с TAZA SHOT AI',
      fieldAwarenessLabel: 'Понимание ПОСЛЕ AI',
      fieldBeforeLabel: 'Распознали ДО AI',
      fieldAfterLabel: 'Поняли ПОСЛЕ AI',
      fieldDeltaLabel: 'Прирост',
      fieldFormTitle: 'Добавить результат теста',
      fieldAliasPlaceholder: 'Шифр (напр. AUES-412)',
      fieldFacultyLabel: 'Факультет АЭжБУ',
      fieldCaseLabel: 'Триггер-кейс',
      fieldBeforeCheck: 'Распознал ДО AI',
      fieldAfterCheck: 'Понял ПОСЛЕ AI',
      fieldAddBtn: 'Записать тест',
      fieldExportCsv: 'Экспорт CSV',
      fieldPrintBtn: 'Печать / PDF отчет',
      fieldColStudent: 'Студент',
      fieldColFaculty: 'Факультет',
      fieldColCase: 'Кейс',
      fieldColBefore: 'ДО AI',
      fieldColAfter: 'ПОСЛЕ AI',
      fieldColTime: 'Время',
      yes: 'Да',
      no: 'Нет',
    },
    trace: {
      title: 'Схема дропперства: интерактивная учебная карта отмывания',
      subtitle:
        'Нажмите на любой узел, чтобы изучить движение средств, потенциальные правовые риски и роль профилактики TAZA SHOT AI',
      stepLabel: 'Узел',
      recipientLabel: 'Кто получает деньги',
      liabilityLabel: 'Потенциальные правовые риски',
      shieldLabel: 'Как TAZA SHOT AI предупреждает на этом шаге',
      breakChainBadge: 'Предупреждение на шаге №2',
    },
    legal: {
      title: 'Ата Заң и Правовой щит РК',
      subtitle:
        'Действующая Конституция РК от 01.07.2026 г. (ст. 21, 29, 36), УК РК, ГК РК, Закон № 94-V и проверенный справочник контактов',
      filters: {
        all: 'Все нормы',
        constitution: 'Ата Заң (2026)',
        criminal: 'УК РК',
        civil: 'ГК РК и № 94-V',
        hotlines: 'Каналы помощи РК',
      },
      hotlinesTitle: 'Проверенные официальные каналы РК',
      hotlinesSub: 'Указаны точное назначение канала, официальный источник и дата проверки',
      copyBtn: 'Копировать',
      copiedBtn: 'Скопировано',
      sourceLabel: 'Источник',
      verifiedLabel: 'Проверено',
      conditionsLabel: 'Условия применения',
      limitationsLabel: 'Ограничения',
    },
    footer: {
      line1:
        'TAZA SHOT AI · ORTAQ 2026: Жауапкершілік аумағы · Energo University (АЭжБУ / АУЭС) · Принцип «Заң мен тәртіп»',
      disclaimer:
        'Уведомление о конфиденциальности и праве: анализ является предварительным эвристическим индикатором, а справочные материалы не заменяют юридическую консультацию. Данные обрабатываются локально в текущей сессии браузера (Конституция РК от 01.07.2026 ст. 21, Закон № 94-V).',
      privacyLink: 'Очистить локальную сессию',
    },
  },
  en: {
    brand: {
      subtitle: 'Digital shield protecting youth from money-mule traps & cyber-recruitment',
      badge: 'ORTAQ 2026 · LAW & ORDER',
      zeroRetentionIdle: 'Local Analysis · Constitution (2026) Art. 21',
      zeroRetentionDesc: 'Processed in browser memory without automatic external PII transmission',
      themeDark: 'Dark Cyber',
      themeLight: 'Light GovTech',
      sosButton: 'SOS · I Already Clicked',
      wipeSessionBtn: 'Wipe Session',
      wipeConfirmTitle: 'Wipe all local application session data?',
      wipeConfirmBody:
        'This clears app-managed session data, your demo profile, scan history, saved digital evidence, and temporary uploaded file references. Note: this cannot guarantee deletion of browser backups, OS screenshots, or files already exported outside the app.',
      wipeConfirmAction: 'Yes, Wipe Local Session',
      wipeCancelAction: 'Cancel',
      storageErrorNotice: 'Browser sessionStorage quota reached or unavailable. Export records to JSON or remove older items to preserve changes.',
    },
    nav: {
      scanner: 'Threat Scanner',
      scannerShort: 'Scanner',
      beforeClick: 'Before You Click',
      beforeClickShort: 'Before Click',
      emergency: 'I Already Clicked (SOS)',
      emergencyShort: 'SOS',
      jobTruth: 'Job Truth',
      jobTruthShort: 'Job Truth',
      simulator: 'One Wrong Move',
      simulatorShort: 'Simulator',
      evidence: 'Digital Evidence',
      evidenceShort: 'Evidence',
      cyberHub: 'Cyber-Hub & Radar',
      cyberHubShort: 'Cyber-Hub',
      pulse: 'Campus Pulse',
      pulseShort: 'Pulse',
      trace: 'Laundering Graph',
      traceShort: 'Trace Map',
      legal: 'RK Legal Shield',
      legalShort: 'Legal',
    },
    hero: {
      title: 'TAZA SHOT AI — Think Before You Trust. Protect Before You Lose.',
      subtitle:
        'Privacy-first student cyber-defense platform engineered by Energo University (AUES): pre-action URL/job checks, emergency SOS guidance, evidence vault, and verified Kazakhstan legal references.',
      kpiLatency: 'Local Heuristics',
      kpiCriminal: 'Constitution (2026) · 21, 29, 36',
      kpiCivil: 'Civil Code Art. 953',
      kpiPrivacy: 'Local PII Masking',
    },
    scanner: {
      consoleTitle: 'Multi-Modal Forensic Console',
      consoleSubtitle: 'Inspect chat messages, chat screenshots, or deepfake voice calls',
      tabs: {
        text: 'Text / Chat',
        screenshot: 'Chat Screenshot',
        audio: 'Audio & Deepfake',
      },
      presetsLabel: 'One-click educational jury demonstration presets',
      textareaPlaceholder:
        'Paste a suspicious message (Kaspi card rental, P2P USDT, 1414 code)... IINs, bank cards, and phone numbers are masked locally before analysis.',
      textareaLabel: 'Suspicious message text',
      analyzeBtn: 'Run Heuristic Audit',
      analyzingBtn: 'Analyzing...',
      clearBtn: 'Clear',
      piiSafeBadge: 'Auto-Scrubber active: 0 IIN/cards detected',
      piiMaskedBadge: 'Auto-Scrubber: PII masked locally ·',
      piiDetail: 'Masked in browser memory (Constitution RK 2026 Art. 21)',
      screenshotDropTitle: 'Upload or drag & drop a chat screenshot',
      screenshotDropHint: 'PNG, JPG, WEBP · Local preview only, no external file upload',
      screenshotSampleBtn: 'Load Educational Demo Screenshot (Kaspi Trap)',
      ocrProcessing: 'Simulated local OCR scanning regions...',
      ocrDone: 'Preview complete · Educational triggers highlighted',
      audioTitle: 'Interactive Deepfake Call Simulator ("Bank Security / Dean")',
      audioPlayBtn: 'Play Educational Call (SpeechSynthesis)',
      audioStopBtn: 'Stop Audio',
      audioSpectrumLabel: 'Simulated Spectrum 0 Hz – 15 kHz',
      audioFlagsTitle: 'Call Warning Indicators',
      audioFlags: [
        'Unnatural cadence & psychological pressure',
        'High-band voice synthesis artifacts (educational model)',
        'Urgent 1414 SMS-code request & demand not to hang up',
      ],
      audioCallScript:
        'Hello! This is Bank Security and the University Dean’s office. A fraudulent loan is being issued in your name. Read out your 1414 SMS code immediately and transfer funds to a safe account, do not hang up!',
      gaugeTitle: 'Heuristic Risk Index',
      gaugeRiskLabel: 'Risk Index',
      xrayTitle: 'Interactive "X-Ray" Message Highlighter',
      xrayHint: 'Click or hover any highlighted phrase to inspect its legal context',
      xrayEmpty: 'No known recruitment trap phrases found in this message.',
      xrayTooltipClose: 'Close',
      timelineTitle: 'Educational Consequence Simulation: 72-Hour Timeline in RK',
      timelineSubtitle: 'Select any milestone — legal outcomes always depend on specific facts and circumstances',
      protocolTitle: '3-Step Emergency Defense Protocol',
      protocolSteps: [
        {
          title: '1. Cut Contact Immediately',
          desc: 'Never share card details, read out 1414 OTP codes, or accept third-party transfers.',
        },
        {
          title: '2. Lock Banking & eGov',
          desc: 'Freeze your card in your servicing bank app and enable Stop-Credit in eGov Mobile.',
        },
        {
          title: '3. Report via Official Channels',
          desc: 'Preserve relevant material. If you suspect fraud, contact your bank and the police at 102.',
        },
      ],
      sendToPulseBtn: 'Send Anonymous Marker to Campus Pulse',
      sentToPulseBtn: 'Anonymous Marker Added',
      copyReportBtn: 'Copy Report',
      copiedReportBtn: 'Report Copied',
      saveToEvidenceBtn: 'Save to Evidence',
      savedToEvidenceBtn: 'Saved to Evidence',
      emergencyCardTitle: 'Already shared data or transferred money?',
      emergencyCardDesc: 'Open Emergency SOS Mode for step-by-step checklists and verified Kazakhstan reporting contacts.',
      emergencyCardBtn: 'Open SOS Mode',
      confidenceHeader: 'Confidence & Limitations',
      falsePositiveHeader: 'Possible False Positives',
      neverEnterWarning: 'Never enter your CVV, banking passwords, full card numbers, or live 1414/SMS verification codes here or on unverified websites.',
    },
    pulse: {
      title: 'Campus Pulse · Aggregated Threat Patterns (Demo + Session)',
      subtitle:
        'Educational threat overview respecting Constitution RK (2026) Art. 21 — zero private chat monitoring',
      kpiPilotBase: 'Educational Sample (Demo)',
      kpiPilotSub: 'Synthetic demonstration cases',
      kpiSessionScans: 'Session Scans',
      kpiSessionSub: 'Live session counter',
      kpiCardSchemes: 'Card Schemes (Demo)',
      kpiCardSub: 'Kaspi / Halyk + P2P',
      kpiDeepfakes: 'Deepfakes & 1414 (Demo)',
      kpiDeepfakesSub: 'Educational breakdown',
      distributionTitle: 'Threat Vector Distribution',
      distributionSub: 'Demonstration sample & anonymized session markers',
      feedTitle: 'Anonymous Marker Feed',
      feedSub: 'Logs only time, category, and DEMO/REPORTED provenance with zero PII',
      feedEmpty: 'No markers logged yet.',
      dormTitle: '3-Minute Dormitory Onboarding Filter (Educational Demo)',
      dormSubtitle:
        'Interactive readiness check respecting Constitution (2026) Art. 21 (zero private chat inspection)',
      dormPrivacyNote: 'Zero private chat access · Constitution (2026) Art. 21',
      dormNextBtn: 'Confirm Answer',
      dormResetBtn: 'Retake Check',
      dormPassTitle: 'Educational Cyber-Shield Pass (DEMO)',
      dormPassSubtitle: 'Onboarding completed — demonstration badge only, not an official university ID',
      dormStreakLabel: 'Correct Answers',
      dormBadgeLabel: 'Status',
      fieldTitle: 'Student Field-Testing Protocol Logger (Demo Registry)',
      fieldSubtitle:
        'Sample registry comparing student threat recognition BEFORE vs. AFTER TAZA SHOT AI',
      fieldAwarenessLabel: 'Post-AI Understanding',
      fieldBeforeLabel: 'Recognized BEFORE AI',
      fieldAfterLabel: 'Understood AFTER AI',
      fieldDeltaLabel: 'Lift',
      fieldFormTitle: 'Log New Field Test Entry',
      fieldAliasPlaceholder: 'Alias (e.g. AUES-412)',
      fieldFacultyLabel: 'AUES Faculty',
      fieldCaseLabel: 'Trigger Case',
      fieldBeforeCheck: 'Recognized BEFORE AI',
      fieldAfterCheck: 'Understood AFTER AI',
      fieldAddBtn: 'Add Entry',
      fieldExportCsv: 'Export CSV',
      fieldPrintBtn: 'Print / PDF Report',
      fieldColStudent: 'Student',
      fieldColFaculty: 'Faculty',
      fieldColCase: 'Trigger Case',
      fieldColBefore: 'Before AI',
      fieldColAfter: 'After AI',
      fieldColTime: 'Date',
      yes: 'Yes',
      no: 'No',
    },
    trace: {
      title: 'Money-Mule Laundering Trace Map (Educational)',
      subtitle:
        'Click any stage in the 4-node pipeline to examine money flow, potential legal implications, and how TAZA SHOT AI helps prevent involvement',
      stepLabel: 'Stage',
      recipientLabel: 'Who Receives the Money',
      liabilityLabel: 'Potential Legal Implications',
      shieldLabel: 'How TAZA SHOT AI Helps Prevent Risk',
      breakChainBadge: 'Prevention at Stage #2',
    },
    legal: {
      title: 'Ata Zan & RK Legal Shield',
      subtitle:
        'Constitution of RK in force July 1, 2026 (Art. 21, 29, 36), Criminal Code, Civil Code, Personal Data Law No. 94-V, and verified official contacts',
      filters: {
        all: 'All Norms',
        constitution: 'Constitution (2026)',
        criminal: 'Criminal Code RK',
        civil: 'Civil Code & Law 94-V',
        hotlines: 'Official Channels',
      },
      hotlinesTitle: 'Verified Official RK Assistance Channels',
      hotlinesSub: 'Each contact lists its verified purpose, official source, and verification date',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      sourceLabel: 'Official Source',
      verifiedLabel: 'Verified',
      conditionsLabel: 'Applicable Conditions',
      limitationsLabel: 'Limitations',
    },
    footer: {
      line1:
        'TAZA SHOT AI · ORTAQ 2026: Territory of Responsibility · Energo University (AUES) · Law & Order Principle',
      disclaimer:
        'Legal & Privacy Notice: Heuristic outputs are preliminary educational indicators, not legal advice or forensic proof. Analysis runs locally in your browser session (Constitution RK 2026 Art. 21, Law No. 94-V).',
      privacyLink: 'Wipe Local Session',
    },
  },
};
