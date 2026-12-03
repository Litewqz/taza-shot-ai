import type { EmergencyScenarioId, Language } from '../types.ts';

export interface ModuleTranslations {
  beforeClick: {
    title: string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    analyzeBtn: string;
    clearBtn: string;
    examplesLabel: string;
    examples: { id: string; label: string; value: string }[];
    resultScoreLabel: string;
    redFlagsTitle: string;
    noRedFlags: string;
    evidenceLabel: string;
    confidenceTitle: string;
    falsePositivesTitle: string;
    safeStepsTitle: string;
    warningBanner: string;
    saveEvidenceBtn: string;
    savedEvidenceBtn: string;
    openSosBtn: string;
    neverEnterWarning: string;
    localBoundaryNote: string;
    categoryLabels: {
      observable_technical: string;
      suspicious_heuristic: string;
      unverified_property: string;
      confirmed_external: string;
    };
  };
  emergency: {
    badge: string;
    title: string;
    subtitle: string;
    neverEnterWarning: string;
    scenarioSelectLabel: string;
    scenarios: Record<
      EmergencyScenarioId,
      {
        label: string;
        shortDesc: string;
        steps: { id: string; label: string; detail: string }[];
        doNotDo: string[];
        officialChannel: string;
        preserveEvidence: string[];
      }
    >;
    checklistTitle: string;
    doNotDoTitle: string;
    officialChannelTitle: string;
    preserveEvidenceTitle: string;
    completedCountLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveIncidentBtn: string;
    savedIncidentBtn: string;
    directoryTitle: string;
    directorySubtitle: string;
    universalBadge: string;
    verifiedLabel: string;
  };
  jobTruth: {
    title: string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    analyzeBtn: string;
    samplesLabel: string;
    samples: { id: string; label: string; text: string }[];
    promisesTitle: string;
    realityTitle: string;
    questionsTitle: string;
    verificationTitle: string;
    legalDisclaimer: string;
    legitimateNoteLabel: string;
    indicatorsSectionTitle: string;
    saveEvidenceBtn: string;
    savedEvidenceBtn: string;
  };
  simulator: {
    title: string;
    subtitle: string;
    disclaimer: string;
    methodologyTitle: string;
    methodologyText: string;
    scoreLabel: string;
    badgesTitle: string;
    recommendationsTitle: string;
    restartBtn: string;
    chooseLabel: string;
    consequenceTitle: string;
    missedFlagsTitle: string;
    financialSimTitle: string;
    legalInfoTitle: string;
    safeAltTitle: string;
    nextScenarioBtn: string;
    finishBtn: string;
  };
  evidence: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    rawSectionTitle: string;
    aiSectionTitle: string;
    aiDisclaimer: string;
    transcriptLabel: string;
    urlsLabel: string;
    contactsLabel: string;
    actionsLabel: string;
    uploadScreenshotLabel: string;
    exportJsonBtn: string;
    printBtn: string;
    deleteBtn: string;
    deleteAllBtn: string;
    addManualTitle: string;
    manualTitlePlaceholder: string;
    manualTextPlaceholder: string;
    manualUrlPlaceholder: string;
    addManualBtn: string;
    piiDetectedWarning: string;
    showRawBtn: string;
    hideRawBtn: string;
    safeMaskedBadge: string;
    rawUnmaskedBadge: string;
    maskExportLabel: string;
    unmaskedExportWarning: string;
    sha256BadgeTitle: string;
    sha256CoreLabel: string;
    sha256FileLabel: string;
    sha256LimitationNote: string;
    incidentsTitle: string;
    incidentsEmpty: string;
    incidentStatusLabel: string;
    incidentStatusNote: string;
    incidentLinkedEvidenceLabel: string;
    incidentStatuses: {
      NEW: string;
      REVIEWING: string;
      ACTION_REQUIRED: string;
      USER_ACTION_COMPLETED: string;
      CLOSED: string;
    };
  };
  cyberHub: {
    title: string;
    subtitle: string;
    tabs: {
      profile: string;
      wallet: string;
      forecast: string;
      radar: string;
    };
    profile: {
      cardTitle: string;
      demoNotice: string;
      aliasLabel: string;
      universityLabel: string;
      facultyLabel: string;
      rankLabel: string;
      dormStatusLabel: string;
      dormCompleted: string;
      dormPending: string;
      checklistTitle: string;
      checklistDisclaimer: string;
      checklistItems: {
        egovStopCredit: string;
        twoFactorAuth: string;
        bankLimitsConfigured: string;
        accountPasswordsUpdated: string;
        devicePermissionsAudited: string;
      };
      historyTitle: string;
      historyFilterAll: string;
      historyEmpty: string;
      reinspectBtn: string;
      exportEvidenceBtn: string;
      clearHistoryBtn: string;
      wipeBtn: string;
    };
    wallet: {
      title: string;
      simBanner: string;
      grantLabel: string;
      savingsLabel: string;
      adjustSavingsLabel: string;
      scenarioLabel: string;
      scenarios: {
        grant_incoming: string;
        normal_outgoing: string;
        third_party_p2p: string;
      };
      amountLabel: string;
      runSimBtn: string;
      statusSafe: string;
      statusFrozenSim: string;
      civilNoteLabel: string;
      freezeSimLabel: string;
      alternativeLabel: string;
    };
    forecast: {
      title: string;
      subtitle: string;
      methodologyTitle: string;
      methodologyText: string;
      days: string[];
      provenanceDemo: string;
      provenanceReported: string;
      provenanceVerified: string;
    };
    radar: {
      title: string;
      subtitle: string;
      privacyBanner: string;
      scopeCampus: string;
      scopeNational: string;
      selectMarkerHint: string;
      sourceLabel: string;
      reportTimeLabel: string;
      indicatorsLabel: string;
      actionLabel: string;
      submitToPulseBtn: string;
      submittedToPulseBtn: string;
    };
  };
}

export const MODULE_TRANSLATIONS: Record<Language, ModuleTranslations> = {
  kz: {
    beforeClick: {
      title: 'Басудан бұрын (Before You Click)',
      subtitle: 'Сілтемені ашпас бұрын, жауап бермес бұрын немесе ақша аудармас бұрын URL, телефон нөмірін және хабарламаны тексеріңіз. Жүйе сілтемелерді автоматты түрде ашпайды.',
      inputLabel: 'URL сілтемесін, телефон нөмірін немесе хабарлама мәтінін енгізіңіз',
      inputPlaceholder: 'Мысалы: https://kaspi-kz-bonus.invalid/claim немесе +7 799 000 00 00 немесе күмәнді хабарлама...',
      analyzeBtn: 'Тәуекелді тексеру',
      clearBtn: 'Тазалау',
      examplesLabel: 'Оқу мысалдары (белсенді зиянды домендер емес):',
      examples: [
        { id: 'lookalike', label: 'Ұқсас Kaspi URL (оқу)', value: 'https://kaspi-kz-bonus.invalid/verify?card=4400' },
        { id: 'punycode', label: 'Punycode URL (xn--)', value: 'http://xn--egv-1414-verify-0qa.invalid/login' },
        { id: 'shortener', label: 'Қысқартылған сілтеме + 1414', value: 'Шұғыл өтіңіз https://bit.ly/ және 1414 кодын енгізіңіз' },
        { id: 'official', label: 'Ресми eGov.kz', value: 'https://egov.kz/cms/ru/services' },
        { id: 'phone', label: 'Күдікті нөмір', value: '+7 777 111 11 11 — СБ банкі, шұғыл хабарласыңыз' },
      ],
      resultScoreLabel: 'Эвристикалық индекс',
      redFlagsTitle: 'Анықталған дабыл белгілері және дәлелдер',
      noRedFlags: 'Көзге түсетін эвристикалық дабыл белгілері табылмады.',
      evidenceLabel: 'Негіз / Фрагмент',
      confidenceTitle: 'Сенімділік және шектеулер',
      falsePositivesTitle: 'Ықтимал жалған дабылдар',
      safeStepsTitle: 'Қауіпсіз келесі қадамдар',
      warningBanner: 'TAZA SHOT алдын ала эвристикалық тәуекел талдауын ұсынады. Ол веб-сайттың, телефон нөмірінің немесе хабарламаның қауіпсіз екеніне кепілдік бере алмайды.',
      saveEvidenceBtn: 'Цифрлық дәлелдемеге сақтау',
      savedEvidenceBtn: 'Дәлелдемеге сақталды',
      openSosBtn: 'SOS режиміне өту',
      neverEnterWarning: 'Ешқашан CVV кодын, банк құпиясөздерін, толық карта нөмірін немесе нақты 1414/SMS кодтарын енгізбеңіз.',
      localBoundaryNote: 'Тек браузерішілік құрылымдық талдау: жүйе сыртқы сайттарды ашпайды, DNS/WHOIS немесе нақты TLS сертификаттарын тексермейді.',
      categoryLabels: {
        observable_technical: 'Байқалатын техникалық факт',
        suspicious_heuristic: 'Күмәнді эвристикалық үлгі',
        unverified_property: 'Жергілікті тексерілмейтін сипат',
        confirmed_external: 'Тәуелсіз расталған (жергілікті жоқ)',
      },
    },
    emergency: {
      badge: 'ТӨТЕНШЕ ЖАҒДАЙ РЕЖИМІ · ЖОҒАРЫ КОНТРАСТ',
      title: 'Мен басып қойдым / Деректерді беріп қойдым (SOS)',
      subtitle: 'Дүрлікпеңіз. Өз жағдайыңызды таңдап, қадамдық қорғаныс чек-листін орындаңыз және істі цифрлық дәлелдемеге тіркеңіз.',
      neverEnterWarning: 'Ескерту: бұл формаға ешқашан CVV кодын, банк құпиясөзін, толық карта нөмірін немесе нақты 1414 кодтарын жазбаңыз.',
      scenarioSelectLabel: 'Оқиға сценарийін таңдаңыз (7 сценарий)',
      scenarios: {
        'card-cvv': {
          label: '1. Карта деректерін (CVV қоса) бердім',
          shortDesc: 'Карта нөмірі, мерзімі немесе CVV коды бөтен адамға кетті',
          steps: [
            { id: 'c1', label: 'Қызмет көрсетуші банктің ресми қосымшасы арқылы картаны дереу бұғаттаңыз', detail: 'Тек ресми Kaspi, Halyk, BCC немесе Freedom қосымшасын ашыңыз.' },
            { id: 'c2', label: 'Соңғы транзакциялар мен белсенді сессияларды тексеріңіз', detail: 'Күмәнді сессияларды тоқтатып, құпиясөзді өзгертіңіз.' },
            { id: 'c3', label: 'Банктің ресми қолдау қызметіне хабарласып, картаны қайта шығарыңыз', detail: 'Бұғаттау мен даулы операциялар бойынша тіркеу нөмірін алыңыз.' },
          ],
          doNotDo: [
            'Қоңырау шалған «банк қауіпсіздік қызметіне» қайта код айтпаңыз және ақшаны «қауіпсіз шотқа» аудармаңыз.',
            'Интернетте ақылы «қаражатты қайтару қызметтеріне» (жалған заңгерлерге) сенбеңіз.',
          ],
          officialChannel: 'Қызмет көрсетуші банктің ресми қосымшасы / байланыс орталығы, сондай-ақ алаяқтық кезінде 102 немесе eOtinish.',
          preserveEvidence: ['Банк үзіндісі және операция уақыты', 'Алаяқпен хат алмасу скриншоттары (мессенджер ID-мен)', 'Күмәнді сайт URL мекенжайы'],
        },
        'money-transferred': {
          label: '2. Белгісіз шотқа ақша аудардым',
          shortDesc: 'Алаяқтарға немесе күмәнді контрагентке ақша жіберілді',
          steps: [
            { id: 'm1', label: 'Жіберуші банктің қолдау қызметіне шұғыл хабарласыңыз', detail: 'Операцияны тоқтату немесе тексеру мүмкіндігін сұраңыз.' },
            { id: 'm2', label: 'Төлем түбіртегін, хат алмасуды және реквизиттерді сақтаңыз', detail: 'Скриншоттарды өшірмеңіз; олар дәлелдеме ретінде қажет.' },
            { id: 'm3', label: '102 немесе eOtinish арқылы полицияға ресми өтініш беріңіз', detail: 'Қаражат қозғалысын тіркеу үшін уәкілетті органға жүгініңіз.' },
          ],
          doNotDo: [
            'Алушымен дауласу үшін оның талабымен «комиссия» немесе «қайтару үшін аванс» аудармаңыз.',
            'Чатты өшірмеңіз және алушының телефон/карта реквизиттерін жоғалтпаңыз.',
          ],
          officialChannel: 'Жіберуші банктің ресми қолдау қызметі, 102 (Полиция), qamqor.gov.kz, экономикалық схемалар бойынша АФМ (1458).',
          preserveEvidence: ['PDF/сурет түріндегі төлем түбіртегі (транзакция ID)', 'Алушының аты-жөні, картасы/телефоны, @username', 'Хат алмасу мен қоңырау журналы'],
        },
        'sms-1414': {
          label: '3. 1414 немесе банк SMS-кодын айттым',
          shortDesc: 'Бөтен адамға растау коды берілді',
          steps: [
            { id: 's1', label: 'Банктің ресми арнасына және eGov.kz кабинетіне кіріп, сессияларды тексеріңіз', detail: 'Барлық белсенді кіру сессияларын аяқтаңыз.' },
            { id: 's2', label: 'Бұзылған аккаунттардың құпиясөзін өзгертіңіз және қажет болса ЭЦҚ сертификатын кері қайтарыңыз', detail: 'Күмәнді құрылғыларды өшіріп, 2FA қосыңыз.' },
            { id: 's3', label: 'eGov Mobile арқылы «Стоп-кредит» (несиеге ерікті тыйым) қосыңыз', detail: 'Қызметтің ерекшеліктерін eGov пен реттеушінің ресми түсіндірмесінен тексеріңіз.' },
          ],
          doNotDo: [
            '«Бас тарту коды» деп тағы да жаңа SMS-кодтарды ешкімге айтпаңыз.',
            'Қоңырау шалушы жіберген сілтеме арқылы несие рәсімдеуді тоқтатуға тырыспаңыз.',
          ],
          officialChannel: 'eGov Mobile / 1414 ресми порталы (egov.kz), қызмет көрсетуші банкіңіз, ҚР Ұлттық Банкі / ҚНРДА (1459).',
          preserveEvidence: ['1414 / банк SMS уақыты мен мәтіні (кодтың өзін жарияламай)', 'Қоңырау шалған нөмір және уақыты', 'eGov кіру тарихының скриншоты'],
        },
        'suspicious-apk': {
          label: '4. Күмәнді APK немесе қашықтан басқару қосымшасын орнаттым',
          shortDesc: 'AnyDesk, TeamViewer немесе белгісіз .apk файлы орнатылды',
          steps: [
            { id: 'a1', label: 'Қосымшамен әрекеттесуді тоқтатып, телефонды интернеттен уақытша ажыратыңыз', detail: 'Қашықтан басқару сессиясын үзіңіз.' },
            { id: 'a2', label: 'Басқа сенімді құрылғыдан банкіңізге хабарласып, уақытша шектеу қойыңыз', detail: 'Құрылғы қауіпсіздігі қалпына келгенше банкке кірмеңіз.' },
            { id: 'a3', label: 'Сенімді техникалық маманнан көмек алып, рұқсаттарды тазалаңыз', detail: 'Арнайы мүмкіндіктер мен админ-құқықтардан күдікті қолданбаны өшіріңіз.' },
          ],
          doNotDo: [
            'Сол зақымданған телефонда банк қосымшасына кіріп, құпиясөз немесе PIN енгізбеңіз.',
            'Файлды талдауға дейін дәлелдеме ретінде хабарламадағы сілтеме мен файл атауын жоғалтып алмаңыз.',
          ],
          officialChannel: 'Сенімді басқа құрылғыдан банкке қоңырау, 102 / qamqor.gov.kz, ЖОО IT-қауіпсіздік бөлімі.',
          preserveEvidence: ['.apk файлының атауы мен жүктелген сілтемесі', 'Қосымша орнатылған уақыт және сұралған рұқсаттар скриншоты', 'Рекрутер хабарламасы'],
        },
        'personal-docs': {
          label: '5. Жеке құжаттарды немесе ЖСН-ді жібердім',
          shortDesc: 'Жеке куәлік фотосы, селфи немесе ЖСН бөтенге берілді',
          steps: [
            { id: 'p1', label: 'Қандай нақты құжаттар мен деректер жіберілгенін тізімдеңіз', detail: 'Скриншоттарды «Цифрлық дәлелдемелерге» сақтаңыз.' },
            { id: 'p2', label: 'eGov «Стоп-кредит» қызметін қосып, несие тарихын бақылаңыз', detail: 'eGov Mobile арқылы бейтаныс өтінімдердің жоқтығын тексеріңіз.' },
            { id: 'p3', label: 'Заңсыз пайдалану белгілері болса 102 және eOtinish арқылы хабарлаңыз', detail: 'Дербес деректерді қорғау құқығыңыз Ата Заң (2026) 21-бабында бекітілген.' },
          ],
          doNotDo: [
            'Бөтен тұлғаларға қайтадан бейне-селфи немесе ЭЦҚ кілтін жібермеңіз.',
            'Дербес деректерді (ЖСН, құжат суреті) ашық чаттарға немесе тексерілмеген сайттарға жүктемеңіз.',
          ],
          officialChannel: 'eGov Mobile («Стоп-кредит»), кредиттік есеп, банк және алаяқтық күдігі болса полиция 102.',
          preserveEvidence: ['Құжаттар жіберілген чат скриншоты мен күні', 'Алушының @username / нөмірі', 'Вакансия немесе хабарлама мәтіні'],
        },
        'account-compromised': {
          label: '6. Аккаунтым (Telegram / пошта / ЖҚ) бұзылды',
          shortDesc: 'Мессенджерге, поштаға немесе банк кабинетіне бейтаныс кіру байқалды',
          steps: [
            { id: 'ac1', label: 'Құрылғылар бөлімінен барлық бейтаныс сессияларды шұғыл аяқтаңыз', detail: 'Telegram, пошта, eGov және банк қосымшасында белсенді сессияларды тексеріңіз.' },
            { id: 'ac2', label: 'Бұлтты құпиясөзді / 2FA ауыстырып, жаңа бірегей құпиясөз қойыңыз', detail: 'Басқа сервистерде қайталанатын құпиясөздерді де жаңартыңыз.' },
            { id: 'ac3', label: 'Контактілеріңізге сіздің атыңыздан ақша сұралса сенбеуді ескертіңіз', detail: 'Банктік байланыстар бұзылса, банкке хабарлаңыз.' },
          ],
          doNotDo: [
            'Тексерусіз «аккаунтыңыз бұғатталады» деген Telegram боттарына код бермеңіз.',
            'Бұзылған пошта арқылы ашылған банк/ЖОО аккаунттарын тексерусіз қалдырмаңыз.',
          ],
          officialChannel: 'Ресми пошта/мессенджер қауіпсіздік параметрлері, қызмет көрсетуші банк, ҚР ІІМ алаяқтық немесе бұзу күдігі болса 102.',
          preserveEvidence: ['Бөтен IP/құрылғы сессиясының скриншоты', 'Фишинг сілтемесі немесе күдікті хабарлама', 'Сіздің атыңыздан жіберілген спам үлгілері'],
        },
        'suspicious-incoming': {
          label: '7. Шотқа бейтаныс адамнан күмәнді ақша түсті',
          shortDesc: 'Түсініксіз аударым келіп, оны басқа нөмірге аударуды сұрап жатыр',
          steps: [
            { id: 'si1', label: 'Түскен қаражатты ЖҰМСАМАҢЫЗ және үшінші нөмірге/криптоға АУДАРМАҢЫЗ', detail: 'ҚР АК 953-бабына сәйкес негізсіз түскен қаражат бойынша талап шот иесіне қойылуы мүмкін.' },
            { id: 'si2', label: 'Өз банкіңіздің ресми чатына жазып, қате/күмәнді аударымды ресми қайтаруды сұраңыз', detail: 'Қайтару тек банк арқылы ресми ресімделуі тиіс.' },
            { id: 'si3', label: '«Қате аудардым, басқа нөмірге қайтаршы» деген қоңырау/хаттарды сақтаңыз', detail: 'Бұл дропперлік «үшбұрыш» схемасының жиі белгісі.' },
          ],
          doNotDo: [
            'Ақшаны «жіберушінің досына», басқа картаға немесе P2P/USDT-ға ешқашан аудармаңыз.',
            'Қаражатты өз қажеттілігіңізге жаратпаңыз.',
          ],
          officialChannel: 'Ақша түскен банктің ресми қолдау қызметі, 102 / qamqor.gov.kz, АФМ (1458).',
          preserveEvidence: ['Түсім чегі / транзакция ID және сомасы', 'Қайта аударуды сұраған тұлғаның нөмірі мен перепискасы', 'Банк қолдауына жазылған өтініш нөмірі'],
        },
      },
      checklistTitle: 'Орындау чек-листі',
      doNotDoTitle: 'НЕ ІСТЕУГЕ БОЛМАЙДЫ',
      officialChannelTitle: 'Уәкілетті ресми арналар',
      preserveEvidenceTitle: 'Сақтау қажет дәлелдер',
      completedCountLabel: 'Орындалды',
      notesLabel: 'Оқиға туралы қосымша жазба (жергілікті сақталады)',
      notesPlaceholder: 'Уақыт, сома немесе күдікті аккаунт атауын жазып қойыңыз (CVV/пароль жазбаңыз)...',
      saveIncidentBtn: 'ОҚИҒАНЫ ЦИФРЛЫҚ ДӘЛЕЛДЕМЕГЕ САҚТАУ',
      savedIncidentBtn: 'Оқиға цифрлық дәлелдемеге сақталды',
      directoryTitle: 'Қазақстанның тексерілген ресми байланыс анықтамалығы',
      directorySubtitle: 'Тек ресми тексерілген ұйымдар, нақты мақсаты және тексеру күні көрсетілген',
      universalBadge: 'Шұғыл 102',
      verifiedLabel: 'Тексерілді',
    },
    jobTruth: {
      title: 'Жұмыс шындығы (Job Truth)',
      subtitle: 'Қазақстандық студенттерді «картаны жалға алу», «залив», «обнал» және P2P-транзит секілді қауіпті вакансиялардан қорғау талдаушысы.',
      inputLabel: 'Вакансия мәтінін немесе рекрутер хабарламасын қойыңыз',
      inputPlaceholder: 'Мысалы: Kaspi Gold жалға алу, Halyk Onlinebank, залив, обнал, P2P-связка, ЛК беру, пайыз үшін аударым қабылдау...',
      analyzeBtn: 'Вакансияны тексеру',
      samplesLabel: 'Талдау үлгілері:',
      samples: [
        { id: 'jt1', label: 'Аренда Kaspi / Залив / Обнал', text: 'Срочно требуется студент: аренда карты Kaspi Gold и Halyk Onlinebank, залив и обнал через приём платежей за процент 10%. Писать в Telegram @fast_drop_kz.' },
        { id: 'jt2', label: 'P2P-байлам / ЛК беру', text: 'Удаленка без опыта: крипто-арбитраж P2P-связка USDT, нужна передача ЛК на пару часов, оплата 45 000 ₸ в день.' },
        { id: 'jt3', label: 'Ресми IT тағылымдама', text: 'ТОО Алматы (БИН 210540012345): стажировка Frontend-разработчика, оформление по трудовому договору ТК РК, отклик на enbek.kz.' },
      ],
      promisesTitle: 'РЕКРУТЕР НЕ УӘДЕ ЕТЕДІ',
      realityTitle: 'СТУДЕНТ НЕ БІЛУІ КЕРЕК',
      questionsTitle: 'Жұмыс берушіге қойылатын тексеру сұрақтары',
      verificationTitle: 'Қауіпсіз тексеру қадамдары',
      legalDisclaimer: 'Ескерту: күмәнді вакансия автоматты түрде қылмыс емес және нақты тұлғаны немесе компанияны қылмыскер деп танымайды. Құқықтық тәуекел істің мән-жайына байланысты.',
      legitimateNoteLabel: 'Ықтимал заңды контекст',
      indicatorsSectionTitle: 'Анықталған индикаторлар және заңды түсіндірмелер',
      saveEvidenceBtn: 'Дәлелдемеге сақтау',
      savedEvidenceBtn: 'Сақталды',
    },
    simulator: {
      title: 'Бір қате қадам (One Wrong Move)',
      subtitle: 'Төрт интерактивті тармақталған сценарий арқылы кибер-вербовканы дер кезінде тануды үйреніңіз.',
      disclaimer: 'Бұл балл симуляциядағы білімді өлшейді және нақты өмірдегі қауіпсіздікті немесе құқықтық тәуекелді бағаламайды.',
      methodologyTitle: 'Есептеу әдіснамасы',
      methodologyText: 'Балл 4 оқу сценарийінің қосындысы ретінде есептеледі (әрқайсысы 0–25 балл, максимум 100) және тек симулятор ішіндегі таңдауларды көрсетеді.',
      scoreLabel: 'КИБЕР-ДАЙЫНДЫҚ БАЛЛЫ',
      badgesTitle: 'Алынған оқу белгілері',
      recommendationsTitle: 'Жеке оқу ұсыныстары',
      restartBtn: 'Симуляторды қайта бастау',
      chooseLabel: 'Өз шешіміңізді таңдаңыз:',
      consequenceTitle: 'Дереу салдары (Оқу симуляциясы)',
      missedFlagsTitle: 'Өткізіп алған дабыл белгілері',
      financialSimTitle: 'Оқу қаржылық тәуекел симуляциясы',
      legalInfoTitle: 'Қатысты ҚР құқықтық ақпараты',
      safeAltTitle: 'Қауіпсіз балама әрекет',
      nextScenarioBtn: 'Келесі сценарий',
      finishBtn: 'Нәтижені көру',
    },
    evidence: {
      title: 'Цифрлық дәлелдемелер сейфі (Digital Evidence)',
      subtitle: 'Оқиғаларды құпиялылыққа сай жергілікті ұйымдастыру. Бастапқы пайдаланушы дәлелдемелері AI бақылауларынан қатаң бөлек сақталады.',
      emptyTitle: 'Дәлелдемелер қоймасы бос',
      emptyDesc: 'Сканерден, «Басудан бұрын», SOS бөлімінен немесе төмендегі форма арқылы жазба қосыңыз.',
      rawSectionTitle: 'БАСТАПҚЫ ПАЙДАЛАНУШЫ ДӘЛЕЛДЕМЕСІ (ӨЗГЕРТІЛМЕЙДІ)',
      aiSectionTitle: 'AI / ЭВРИСТИКАЛЫҚ БАҚЫЛАУЛАР',
      aiDisclaimer: 'Ескерту: AI бақылаулары тәуелсіз расталған сот-форензикалық қорытынды болып табылмайды.',
      transcriptLabel: 'Бастапқы хат алмасу / сипаттама',
      urlsLabel: 'Күмәнді сілтемелер',
      contactsLabel: 'Байланыс нөмірлері / аккаунттар',
      actionsLabel: 'Орындалған қорғаныс әрекеттері',
      uploadScreenshotLabel: 'Скриншот тіркеу (жергілікті сығымдалған алдын ала қарау)',
      exportJsonBtn: 'JSON + SHA-256 экспорт',
      printBtn: 'Есепті басып шығару / PDF',
      deleteBtn: 'Жою',
      deleteAllBtn: 'Барлығын жою',
      addManualTitle: 'Жаңа дәлелдеме жазбасын қолмен қосу',
      manualTitlePlaceholder: 'Тақырып (мысалы: Telegram-дағы күмәнді ұсыныс)',
      manualTextPlaceholder: 'Бастапқы хабарлама мәтіні (өзгертілмей сақталады)...',
      manualUrlPlaceholder: 'Күмәнді URL немесе @username (міндетті емес)',
      addManualBtn: 'Дәлелдеме қосу',
      piiDetectedWarning: 'Назар аударыңыз: сақталған жазбада ЖСН, карта нөмірі немесе телефон сияқты сезімтал дербес деректер табылды. Экранда бүркемеленген түрде көрсетіледі.',
      showRawBtn: 'Түпнұсқа PII көрсету',
      hideRawBtn: 'PII бүркемелеу',
      safeMaskedBadge: 'Қауіпсіз бүркемеленген көрініс',
      rawUnmaskedBadge: 'Бастапқы өзгертілмеген мәтін (PII ашық)',
      maskExportLabel: 'JSON экспортта сезімтал PII деректерін бүркемелеу (ұсынылады)',
      unmaskedExportWarning: 'Ескерту: бүркемелеусіз экспортталатын JSON файлында шифрланбаған дербес деректер болады.',
      sha256BadgeTitle: 'Соңғы экспортталған бума SHA-256 бүтіндігі',
      sha256CoreLabel: 'Ядро хэші (canonicalCoreSha256)',
      sha256FileLabel: 'Файл хэші (fileSha256)',
      sha256LimitationNote: 'Шектеу: SHA-256 тек экспорттан кейінгі файл байттарының өзгермегенін тексереді; авторлықты немесе заңды уақыт мөрін дәлелдемейді.',
      incidentsTitle: 'Оқиғалар журналы және мәртебе бақылауы',
      incidentsEmpty: 'Тіркелген SOS немесе сканер оқиғалары әлі жоқ.',
      incidentStatusLabel: 'Пайдаланушы мәртебесі',
      incidentStatusNote: 'Мәртебені пайдаланушы өзі таңдайды — ресми банк немесе полиция шешімі емес.',
      incidentLinkedEvidenceLabel: 'Байланысқан дәлелдемелер',
      incidentStatuses: {
        NEW: 'NEW · Жаңа',
        REVIEWING: 'REVIEWING · Қаралуда',
        ACTION_REQUIRED: 'ACTION_REQUIRED · Әрекет қажет',
        USER_ACTION_COMPLETED: 'USER_ACTION_COMPLETED · Қадамдар орындалды',
        CLOSED: 'CLOSED · Жабылды',
      },
    },
    cyberHub: {
      title: 'Студенттік Кибер-Хаб · Профиль, Әмиян және Радар',
      subtitle: 'Құпиялылыққа басымдық беретін жергілікті студент профилі, оқу әмияны, тренд болжамы және көпдиапазонды радар.',
      tabs: {
        profile: 'Профиль және Тарих',
        wallet: 'Қорғалған әмиян (Симуляция)',
        forecast: 'Шабуыл болжамы',
        radar: 'Кибер-Радар',
      },
      profile: {
        cardTitle: 'Жергілікті студенттік карта (Оқу профилі)',
        demoNotice: 'ДЕМО-ПРОФИЛЬ — РЕСМИ ЖОО КУӘЛІГІ ЕМЕС',
        aliasLabel: 'Есім немесе бүркеншік ат',
        universityLabel: 'Университет',
        facultyLabel: 'Факультет',
        rankLabel: 'Кибер-Қалқан дәрежесі',
        dormStatusLabel: 'Жатақхана онбордингі',
        dormCompleted: 'Өтілді (Demo Pass)',
        dormPending: 'Өтілмеген',
        checklistTitle: 'Қауіпсіздік күйінің өзін-өзі тексеру чек-листі',
        checklistDisclaimer: 'Пайдаланушы өзі белгілейді — жүйе банк немесе eGov параметрлерін автоматты түрде тексермейді.',
        checklistItems: {
          egovStopCredit: 'eGov «Стоп-кредит» қосылған',
          twoFactorAuth: 'Банк пен поштада 2FA қосылған',
          bankLimitsConfigured: 'Карта аударым лимиттері орнатылған',
          accountPasswordsUpdated: 'Аккаунт құпиясөздері бірегей',
          devicePermissionsAudited: 'Құрылғыдағы қосымша рұқсаттары тексерілген',
        },
        historyTitle: 'Сканерлеу және әрекеттер тарихы (Ағымдағы сессия)',
        historyFilterAll: 'Барлық модульдер',
        historyEmpty: 'Ағымдағы сессияда сканерлеу тарихы әлі жоқ.',
        reinspectBtn: 'Қайта тексеру',
        exportEvidenceBtn: 'Дәлелге жіберу',
        clearHistoryBtn: 'Тарихты тазалау',
        wipeBtn: 'Жергілікті сессияны толық тазалау',
      },
      wallet: {
        title: 'Қорғалған виртуалды әмиян',
        simBanner: 'СИМУЛЯЦИЯ — НАҚТЫ БАНКПЕН БАЙЛАНЫС ЖОҚ',
        grantLabel: 'Оқу шәкіртақысы (Demo)',
        savingsLabel: 'Жеке жинақ (бапталатын)',
        adjustSavingsLabel: 'Жинақ сомасын өзгерту (₸)',
        scenarioLabel: 'Операция сценарийін таңдау',
        scenarios: {
          grant_incoming: 'Университет шәкіртақысы (+47 135 ₸)',
          normal_outgoing: 'Қалыпты сатып алу (-6 500 ₸)',
          third_party_p2p: 'Күмәнді 3-ші тұлға P2P аударымы (180 000 ₸)',
        },
        amountLabel: 'Сома (₸)',
        runSimBtn: 'Операцияны симуляциялау',
        statusSafe: 'Қалыпты оқу операциясы',
        statusFrozenSim: 'Оқу ескертуі: шот шектелуі мүмкін',
        civilNoteLabel: 'ҚР АК 953-бап аспектісі',
        freezeSimLabel: 'Симуляциялық салдары',
        alternativeLabel: 'Қорғалған балама',
      },
      forecast: {
        title: '7 күндік оқу шабуыл толқындары (Demo деректер)',
        subtitle: 'Кибервербовка санаттары бойынша білім беру көрсеткіштері',
        methodologyTitle: 'Әдіснама және шектеулер',
        methodologyText: 'Бұл графиктер тек оқыту мақсатындағы синтетикалық DEMO мәндерді көрсетеді. Олар нақты қылмыстық статистиканы немесе болашақ шабуылдардың дәл болжамын білдірмейді.',
        days: ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жс'],
        provenanceDemo: 'DEMO — синтетикалық',
        provenanceReported: 'REPORTED — расталмаған хабарлама',
        provenanceVerified: 'VERIFIED — ресми расталған',
      },
      radar: {
        title: 'Көпдиапазонды киберқауіп радары',
        subtitle: 'Кампустық оқу сценарийлері мен жарияланған ұлттық үрдістердің интерактивті визуализациясы',
        privacyBanner: 'Жалған GPS бақылауы, нақты шабуылдаушы мекенжайы немесе желі сканерлеуі ЖОҚ. Барлық оқу маркерлері DEMO деп белгіленген.',
        scopeCampus: 'КАМПУС / ЖЕРГІЛІКТІ ОҚУ АЯСЫ',
        scopeNational: 'АЛМАТЫ / ҰЛТТЫҚ / ШЕКАРААРАЛЫҚ',
        selectMarkerHint: 'Егжей-тегжейін көру үшін радардағы кез келген маркерді басыңыз',
        sourceLabel: 'Дереккөз / Мәртебе',
        reportTimeLabel: 'Уақыты',
        indicatorsLabel: 'Тәуекел индикаторлары',
        actionLabel: 'Ұсынылатын қорғаныс',
        submitToPulseBtn: 'Кампус пульсіне анонимді маркер жіберу',
        submittedToPulseBtn: 'Маркер Кампус пульсіне жіберілді',
      },
    },
  },
  ru: {
    beforeClick: {
      title: 'До клика (Before You Click)',
      subtitle: 'Проверьте URL-ссылку, номер телефона, вакансию или пересланное сообщение ДО перехода, ответа или перевода. Ссылки не открываются автоматически.',
      inputLabel: 'Вставьте URL, номер телефона или текст сообщения',
      inputPlaceholder: 'Например: https://kaspi-kz-bonus.invalid/claim или +7 799 000 00 00 или текст из мессенджера...',
      analyzeBtn: 'Проверить риски',
      clearBtn: 'Очистить',
      examplesLabel: 'Учебные примеры (не подтвержденные активные угрозы):',
      examples: [
        { id: 'lookalike', label: 'Lookalike Kaspi URL (учебн.)', value: 'https://kaspi-kz-bonus.invalid/verify?card=4400' },
        { id: 'punycode', label: 'Punycode URL (xn--)', value: 'http://xn--egv-1414-verify-0qa.invalid/login' },
        { id: 'shortener', label: 'Сокращенная ссылка + 1414', value: 'Срочно перейдите https://bit.ly/ и введите код 1414' },
        { id: 'official', label: 'Официальный eGov.kz', value: 'https://egov.kz/cms/ru/services' },
        { id: 'phone', label: 'Подозрительный номер', value: '+7 777 111 11 11 — СБ банка, срочно перезвоните' },
      ],
      resultScoreLabel: 'Эвристический индекс',
      redFlagsTitle: 'Обнаруженные красные флаги и доказательства',
      noRedFlags: 'Явных эвристических красных флагов не выявлено.',
      evidenceLabel: 'Фрагмент / Доказательство',
      confidenceTitle: 'Уверенность и ограничения',
      falsePositivesTitle: 'Возможные ложные срабатывания',
      safeStepsTitle: 'Безопасные следующие шаги',
      warningBanner: 'TAZA SHOT предоставляет предварительный анализ риска. Он не гарантирует, что веб-сайт, номер телефона или сообщение безопасны.',
      saveEvidenceBtn: 'Сохранить в доказательства',
      savedEvidenceBtn: 'Сохранено в улики',
      openSosBtn: 'Перейти в режим SOS',
      neverEnterWarning: 'Никогда не вводите CVV, пароли от банка, полные номера карт или актуальные SMS-коды 1414 ни сюда, ни на посторонние сайты.',
      localBoundaryNote: 'Только локальная проверка структуры в браузере: инструмент не открывает ссылки, не проверяет DNS/WHOIS и не инспектирует живые TLS-сертификаты.',
      categoryLabels: {
        observable_technical: 'Наблюдаемый технический факт',
        suspicious_heuristic: 'Подозрительная эвристика',
        unverified_property: 'Не проверяется локально',
        confirmed_external: 'Подтверждено внешне (нет)',
      },
    },
    emergency: {
      badge: 'РЕЖИМ ЭКСТРЕННОЙ ПОМОЩИ · ВЫСОКИЙ КОНТРАСТ',
      title: 'Я уже нажал / передал данные (SOS)',
      subtitle: 'Действуйте спокойно и последовательно. Выберите ваш сценарий, отметьте выполненные шаги защиты и сохраните инцидент в Цифровые доказательства.',
      neverEnterWarning: 'Важно: никогда не вписывайте в заметки инцидента CVV, пароли от банка, полные номера карт или актуальные коды 1414.',
      scenarioSelectLabel: 'Выберите сценарий инцидента (7 сценариев)',
      scenarios: {
        'card-cvv': {
          label: '1. Передал данные банковской карты (включая CVV)',
          shortDesc: 'Номер карты, срок действия или CVV стали известны посторонним',
          steps: [
            { id: 'c1', label: 'Заблокируйте карту через официальное приложение или проверенный контакт банка', detail: 'Используйте только официальное приложение Kaspi, Halyk, BCC или Freedom.' },
            { id: 'c2', label: 'Проверьте последние операции и активные сессии в банке', detail: 'Завершите подозрительные сессии и смените пароль входа.' },
            { id: 'c3', label: 'Свяжитесь с поддержкой банка для перевыпуска карты', detail: 'Запросите помощь банка и сохраните номер обращения.' },
          ],
          doNotDo: [
            'Не диктуйте повторно SMS-коды звонящим «сотрудникам СБ» и не переводите остаток на «безопасный счет».',
            'Не платите сторонним «юристам по возврату средств» в интернете.',
          ],
          officialChannel: 'Официальное приложение/колл-центр вашего банка, а при хищении — 102 и eotinish.kz.',
          preserveEvidence: ['Выписка операций и точное время списания', 'Скриншоты переписки и профиля злоумышленника', 'Подозрительный URL фишинговой страницы'],
        },
        'money-transferred': {
          label: '2. Перевел деньги на неизвестный счет',
          shortDesc: 'Средства отправлены незнакомому получателю или по требованию звонившего',
          steps: [
            { id: 'm1', label: 'Немедленно обратитесь в банк-отправитель по официальному каналу', detail: 'Запросите помощь по транзакции и уточните статус перевода.' },
            { id: 'm2', label: 'Сохраните квитанции, выписки и скриншоты переписки', detail: 'Не удаляйте переписку — она пригодится при подаче заявления.' },
            { id: 'm3', label: 'Подайте официальное обращение через 102 или eOtinish', detail: 'Используйте только проверенные государственные каналы.' },
          ],
          doNotDo: [
            'Не переводите дополнительные суммы под предлогом «комиссии за возврат» или «разблокировки».',
            'Не удаляйте чат и чек перевода.',
          ],
          officialChannel: 'Служба поддержки банка-отправителя, 102 (Полиция), qamqor.gov.kz, АФМ (1458) по финансовым схемам.',
          preserveEvidence: ['Квитанция перевода с ID транзакции', 'Реквизиты получателя, телефон, @username', 'История переписки и журнал звонков'],
        },
        'sms-1414': {
          label: '3. Сообщил SMS-код 1414 или код подтверждения банка',
          shortDesc: 'Одноразовый код доступа передан третьему лицу',
          steps: [
            { id: 's1', label: 'Свяжитесь с банком и проверьте активные сессии в eGov и банках', detail: 'Завершите все активные сессии там, где это возможно.' },
            { id: 's2', label: 'Смените скомпрометированные пароли. При компрометации ЭЦП отзовите сертификат через НУЦ', detail: 'Также защитите привязанную электронную почту и мессенджеры.' },
            { id: 's3', label: 'При риске оформления займа рассмотрите «Стоп-кредит» на eGov или в eGov Mobile', detail: 'У сервиса есть исключения. Сверьте актуальные условия с официальным разъяснением АРРФР.' },
          ],
          doNotDo: [
            'Не называйте новые SMS-коды якобы «для отмены кредита».',
            'Не переходите по ссылкам звонящего для «закрытия заявки».',
          ],
          officialChannel: 'eGov Mobile / 1414 (egov.kz), ваш банк, АРРФР / Нацбанк РК (1459).',
          preserveEvidence: ['Время и отправитель SMS (без публикации самих кодов)', 'Номер звонившего и длительность вызова', 'Скриншот истории входов в eGov'],
        },
        'suspicious-apk': {
          label: '4. Установил подозрительный APK или приложение удаленного доступа',
          shortDesc: 'Установлен неизвестный файл .apk или программа удаленного управления',
          steps: [
            { id: 'a1', label: 'Прекратите взаимодействие с подозрительным приложением', detail: 'При необходимости отключите интернет на устройстве.' },
            { id: 'a2', label: 'Свяжитесь с банком с другого доверенного устройства', detail: 'Если доступ к банкингу мог быть раскрыт, попросите временно ограничить операции.' },
            { id: 'a3', label: 'Обратитесь за доверенной технической помощью и проверьте разрешения', detail: 'Удалите права администратора устройства и проверьте активные сессии.' },
          ],
          doNotDo: [
            'Не открывайте банковские приложения на потенциально скомпрометированном смартфоне до его проверки.',
            'Не удаляйте переписку, откуда был получен установочный файл.',
          ],
          officialChannel: 'Колл-центр банка с другого устройства, 102 / qamqor.gov.kz, ИТ-служба безопасности вуза.',
          preserveEvidence: ['Название .apk-файла и ссылка загрузки', 'Скриншот переписки с инструкцией установки', 'Список выданных разрешений (Accessibility/Admin)'],
        },
        'personal-docs': {
          label: '5. Передал личные документы или ИИН',
          shortDesc: 'Фото удостоверения личности, селфи или ИИН отправлены третьим лицам',
          steps: [
            { id: 'p1', label: 'Зафиксируйте, какие именно документы и сведения были переданы', detail: 'Запишите дату, канал и аккаунт получателя в сейфе доказательств.' },
            { id: 'p2', label: 'Проверьте безопасность аккаунтов и включите eGov «Стоп-кредит»', detail: 'Регулярно отслеживайте подозрительную активность и кредитную историю.' },
            { id: 'p3', label: 'При признаках мошенничества обратитесь в полицию по 102 или через Qamqor', detail: 'Защита персональных данных гарантирована ст. 21 Конституции РК (2026) и Законом № 94-V.' },
          ],
          doNotDo: [
            'Не отправляйте повторно видео-селфи, ЭЦП или дополнительные сканы документов.',
            'Не загружайте фотографии документов в публичные чаты или непроверенные веб-сервисы.',
          ],
          officialChannel: 'eGov Mobile («Стоп-кредит»), Первое Кредитное Бюро (ПКБ), 102, eotinish.kz.',
          preserveEvidence: ['Скриншоты отправки документов и переписки', 'Контакт или @username получателя', 'Текст объявления или вакансии'],
        },
        'account-compromised': {
          label: '6. Взломан аккаунт (Telegram / почта / онлайн-банк)',
          shortDesc: 'Обнаружен несанкционированный вход в мессенджер, почту или кабинет',
          steps: [
            { id: 'ac1', label: 'Завершите все неизвестные активные сессии в настройках безопасности', detail: 'Проверьте устройства в Telegram, почте, eGov и банковских приложениях.' },
            { id: 'ac2', label: 'Смените пароль, облачный пароль (2FA) и резервные коды', detail: 'Установите уникальные пароли на каждый критически важный сервис.' },
            { id: 'ac3', label: 'Предупредите контакты, если от вашего имени рассылают просьбы о деньгах', detail: 'При риске доступа к банку свяжитесь с поддержкой банка.' },
          ],
          doNotDo: [
            'Не вводите коды входа в Telegram-ботах, обещающих «защиту от блокировки».',
            'Не оставляйте прежний пароль на почте, к которой привязан банк или вузовский портал.',
          ],
          officialChannel: 'Настройки безопасности сервиса/почты, официальный контакт банка, 102 при признаках мошенничества или взлома.',
          preserveEvidence: ['Скриншот посторонних активных сессий и IP/региона', 'Ссылка или сообщение, через которое произошел вход', 'Примеры рассылки контактам'],
        },
        'suspicious-incoming': {
          label: '7. Поступил подозрительный перевод от незнакомца',
          shortDesc: 'На карту зачислены неизвестные деньги и просят переслать их дальше',
          steps: [
            { id: 'si1', label: 'НЕ тратьте эти деньги и НЕ переводите их третьим лицам или в крипту', detail: 'По ст. 953 ГК РК (неосновательное обогащение) законные основания для возврата зависят от обстоятельств.' },
            { id: 'si2', label: 'Обратитесь в официальную поддержку своего банка для законного возврата', detail: 'Оформляйте возврат ошибочного/сомнительного перевода только через банк.' },
            { id: 'si3', label: 'Сохраните все сообщения с просьбой «вернуть на другой номер»', detail: 'Это частый признак «треугольника» или вовлечения в дропперство.' },
          ],
          doNotDo: [
            'Никогда не пересылайте полученные средства на «номер друга», другую карту или P2P/USDT.',
            'Не расходуйте неясное зачисление.',
          ],
          officialChannel: 'Официальная служба поддержки вашего банка, 102 / qamqor.gov.kz, АФМ РК (1458).',
          preserveEvidence: ['Квитанция/уведомление о входящем переводе', 'Контакты и переписка требующих переслать деньги', 'Номер обращения в поддержку банка'],
        },
      },
      checklistTitle: 'Пошаговый чек-лист действий',
      doNotDoTitle: 'ЧЕГО ДЕЛАТЬ НЕЛЬЗЯ',
      officialChannelTitle: 'Официальные каналы обращения',
      preserveEvidenceTitle: 'Что важно сохранить в качестве доказательств',
      completedCountLabel: 'Выполнено',
      notesLabel: 'Заметка к инциденту (хранится локально в сессии)',
      notesPlaceholder: 'Укажите сумму, время звонка или никнейм (без CVV, паролей и кодов 1414)...',
      saveIncidentBtn: 'СОХРАНИТЬ ИНЦИДЕНТ В ЦИФРОВЫЕ ДОКАЗАТЕЛЬСТВА',
      savedIncidentBtn: 'Инцидент сохранен в Цифровые доказательства',
      directoryTitle: 'Проверенный справочник официальных контактов РК',
      directorySubtitle: 'Для каждого канала указаны организация, точное назначение, официальный источник и дата проверки',
      universalBadge: 'Экстренный 102',
      verifiedLabel: 'Проверено',
    },
    jobTruth: {
      title: 'Правда о работе (Job Truth)',
      subtitle: 'Анализ вакансий и предложений подработки на признаки вербовки в дропперство (аренда Kaspi/Halyk, заливы, обнал, P2P-связки).',
      inputLabel: 'Вставьте текст вакансии или предложения о заработке',
      inputPlaceholder: 'Например: Kaspi Gold, Halyk Onlinebank, аренда карты, обнал, залив, крипто-арбитраж, P2P-связка, передача ЛК, приём платежей за процент...',
      analyzeBtn: 'Проверить вакансию',
      samplesLabel: 'Примеры для разбора:',
      samples: [
        { id: 'jt1', label: 'Аренда Kaspi / Залив / Обнал', text: 'Срочно требуется студент: аренда карты Kaspi Gold и Halyk Onlinebank, залив и обнал через приём платежей за процент 10%. Писать в Telegram @fast_drop_kz.' },
        { id: 'jt2', label: 'P2P-связка / Передача ЛК', text: 'Удаленка без опыта: крипто-арбитраж P2P-связка USDT, нужна передача ЛК на пару часов, оплата 45 000 ₸ в день.' },
        { id: 'jt3', label: 'Легальная IT-стажировка', text: 'ТОО Алматы (БИН 210540012345): стажировка Frontend-разработчика, оформление по трудовому договору ТК РК, отклик на enbek.kz.' },
      ],
      promisesTitle: 'ЧТО ОБЕЩАЕТ РЕКРУТЕР',
      realityTitle: 'ЧТО НУЖНО ЗНАТЬ СТУДЕНТУ',
      questionsTitle: 'Вопросы, которые стоит задать работодателю',
      verificationTitle: 'Безопасные шаги проверки',
      legalDisclaimer: 'Важное уточнение: подозрительная вакансия сама по себе не доказывает преступление. TAZA SHOT не классифицирует людей или компании как преступников и предоставляет предварительную оценку рисков.',
      legitimateNoteLabel: 'Возможное законное объяснение',
      indicatorsSectionTitle: 'Обнаруженные индикаторы и возможные законные объяснения',
      saveEvidenceBtn: 'Сохранить в улики',
      savedEvidenceBtn: 'Сохранено',
    },
    simulator: {
      title: 'Один неверный шаг (One Wrong Move)',
      subtitle: 'Интерактивный тренинг: пройдите 4 сценария с разветвленными решениями и научитесь распознавать манипуляции до потери средств.',
      disclaimer: 'Итоговый балл измеряет только прохождение учебной симуляции и не оценивает реальную безопасность или правовые риски человека.',
      methodologyTitle: 'Прозрачная методика расчёта',
      methodologyText: 'Балл складывается из 4 учебных сценариев (по 0–25 баллов каждый, максимум 100) и отражает только выбор решений внутри тренажёра.',
      scoreLabel: 'ИНДЕКС КИБЕР-ГОТОВНОСТИ',
      badgesTitle: 'Полученные учебные бейджи',
      recommendationsTitle: 'Персональные рекомендации по обучению',
      restartBtn: 'Пройти заново',
      chooseLabel: 'Выберите ваше действие:',
      consequenceTitle: 'Мгновенное последствие (учебная симуляция)',
      missedFlagsTitle: 'Пропущенные тревожные признаки',
      financialSimTitle: 'Учебная симуляция финансового риска',
      legalInfoTitle: 'Справочная правовая информация РК',
      safeAltTitle: 'Безопасная альтернатива',
      nextScenarioBtn: 'Следующий сценарий',
      finishBtn: 'Завершить и посмотреть результат',
    },
    evidence: {
      title: 'Цифровые доказательства (Digital Evidence)',
      subtitle: 'Структурированный локальный органайзер инцидентов. Исходные данные пользователя хранятся строго отдельно от эвристических наблюдений AI.',
      emptyTitle: 'Сейф доказательств пуст',
      emptyDesc: 'Импортируйте результат из Сканера, «До клика», режима SOS или добавьте запись вручную ниже.',
      rawSectionTitle: 'ИСХОДНЫЕ ДАННЫЕ ПОЛЬЗОВАТЕЛЯ (НЕ ИЗМЕНЯЮТСЯ)',
      aiSectionTitle: 'НАБЛЮДЕНИЯ AI / ЭВРИСТИКИ',
      aiDisclaimer: 'Важно: наблюдения AI не являются независимо подтвержденными криминалистическими выводами.',
      transcriptLabel: 'Исходный текст / описание',
      urlsLabel: 'Подозрительные URL',
      contactsLabel: 'Телефоны и аккаунты',
      actionsLabel: 'Выполненные защитные действия',
      uploadScreenshotLabel: 'Прикрепить скриншот (локальное сжатие для сессии)',
      exportJsonBtn: 'Экспорт JSON + SHA-256',
      printBtn: 'Печать / PDF отчет',
      deleteBtn: 'Удалить',
      deleteAllBtn: 'Удалить всё',
      addManualTitle: 'Добавить запись доказательств вручную',
      manualTitlePlaceholder: 'Заголовок инцидента (напр. Звонок с 1414)',
      manualTextPlaceholder: 'Вставьте исходный текст сообщения (сохраняется без изменений)...',
      manualUrlPlaceholder: 'Подозрительная ссылка или @username (необязательно)',
      addManualBtn: 'Добавить в сейф',
      piiDetectedWarning: 'Предупреждение о приватности: в сохраненных записях обнаружены ИИН, номера карт или телефоны. По умолчанию показан маскированный предпросмотр.',
      showRawBtn: 'Показать оригинал ПД',
      hideRawBtn: 'Скрыть ПД (маска)',
      safeMaskedBadge: 'Безопасный маскированный предпросмотр',
      rawUnmaskedBadge: 'Исходный текст (ПД открыты)',
      maskExportLabel: 'Маскировать чувствительные ПД в JSON-экспорте (рекомендуется)',
      unmaskedExportWarning: 'Внимание: экспорт без маскирования создаст JSON-файл с открытыми ИИН/картами/телефонами.',
      sha256BadgeTitle: 'Контрольная сумма SHA-256 последнего экспорта',
      sha256CoreLabel: 'Хэш ядра (canonicalCoreSha256)',
      sha256FileLabel: 'Хэш файла (fileSha256)',
      sha256LimitationNote: 'Ограничение: SHA-256 подтверждает целостность байтов после экспорта и НЕ является юридической подписью или меткой времени.',
      incidentsTitle: 'Трекер инцидентов и статусы реагирования',
      incidentsEmpty: 'Сохраненных инцидентов из SOS или сканера пока нет.',
      incidentStatusLabel: 'Статус отслеживания',
      incidentStatusNote: 'Статус устанавливается пользователем локально — это не официальный статус полиции или банка.',
      incidentLinkedEvidenceLabel: 'Связанные доказательства',
      incidentStatuses: {
        NEW: 'NEW · Новый',
        REVIEWING: 'REVIEWING · На проверке',
        ACTION_REQUIRED: 'ACTION_REQUIRED · Нужны действия',
        USER_ACTION_COMPLETED: 'USER_ACTION_COMPLETED · Шаги выполнены',
        CLOSED: 'CLOSED · Закрыт',
      },
    },
    cyberHub: {
      title: 'Студенческий Кибер-Хаб · Профиль, Кошелек и Радар',
      subtitle: 'Локальный профиль студента, учебный виртуальный кошелек, прогноз волн атак и многодиапазонный радар угроз.',
      tabs: {
        profile: 'Профиль и История',
        wallet: 'Защищенный кошелек (Симуляция)',
        forecast: 'Прогноз атак',
        radar: 'Кибер-Радар',
      },
      profile: {
        cardTitle: 'Локальная карточка студента (Демо-профиль)',
        demoNotice: 'ДЕМО-ПРОПУСК — НЕ ЯВЛЯЕТСЯ ОФИЦИАЛЬНЫМ ID УНИВЕРСИТЕТА',
        aliasLabel: 'Имя или псевдоним',
        universityLabel: 'Университет',
        facultyLabel: 'Факультет',
        rankLabel: 'Ранг Кибер-Щита',
        dormStatusLabel: 'Онбординг общежития',
        dormCompleted: 'Пройден (Demo Pass)',
        dormPending: 'Не пройден',
        checklistTitle: 'Чек-лист самопроверки безопасности',
        checklistDisclaimer: 'Отмечается пользователем вручную — система не проверяет настройки банков и eGov автоматически.',
        checklistItems: {
          egovStopCredit: 'Активирован «Стоп-кредит» на eGov',
          twoFactorAuth: 'Включена 2FA в банках и почте',
          bankLimitsConfigured: 'Настроены лимиты переводов по карте',
          accountPasswordsUpdated: 'Установлены уникальные пароли',
          devicePermissionsAudited: 'Проверены разрешения приложений на устройстве',
        },
        historyTitle: 'История сканирований и действий (Текущая сессия)',
        historyFilterAll: 'Все модули',
        historyEmpty: 'В текущей сессии история сканирований пока пуста.',
        reinspectBtn: 'Повторить',
        exportEvidenceBtn: 'В улики',
        clearHistoryBtn: 'Очистить историю',
        wipeBtn: 'Очистить локальную сессию',
      },
      wallet: {
        title: 'Защищенный виртуальный кошелек',
        simBanner: 'СИМУЛЯЦИЯ — БЕЗ РЕАЛЬНОГО ПОДКЛЮЧЕНИЯ К БАНКУ',
        grantLabel: 'Учебная стипендия (Demo)',
        savingsLabel: 'Личные накопления (настраиваемо)',
        adjustSavingsLabel: 'Настроить баланс накоплений (₸)',
        scenarioLabel: 'Выберите тестовый перевод',
        scenarios: {
          grant_incoming: 'Учебная стипендия (+47 135 ₸)',
          normal_outgoing: 'Обычная покупка (-6 500 ₸)',
          third_party_p2p: 'Подозрительный P2P-транзит от третьего лица (180 000 ₸)',
        },
        amountLabel: 'Сумма (₸)',
        runSimBtn: 'Протестировать перевод',
        statusSafe: 'Штатная учебная операция',
        statusFrozenSim: 'Учебное предупреждение: риск ограничения счета',
        civilNoteLabel: 'Последствия по ГК РК ст. 953',
        freezeSimLabel: 'Симуляция ограничений',
        alternativeLabel: 'Защищенная альтернатива',
      },
      forecast: {
        title: '7-дневный учебный прогноз волн атак (Demo данные)',
        subtitle: 'Учебная визуализация категорий вербовки с прозрачным источником данных',
        methodologyTitle: 'Методология и ограничения',
        methodologyText: 'График использует синтетические DEMO-данные исключительно в образовательных целях. Он не отражает реальную статистику преступности и не предсказывает будущие атаки.',
        days: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
        provenanceDemo: 'DEMO — синтетические данные',
        provenanceReported: 'REPORTED — неподтвержденное сообщение',
        provenanceVerified: 'VERIFIED — официально подтверждено',
      },
      radar: {
        title: 'Многодиапазонный радар киберугроз',
        subtitle: 'Анимированная образовательная карта кампусных сценариев и публичных национальных угроз',
        privacyBanner: 'Без поддельного GPS-трекинга, вымышленных координат злоумышленников и сканирования реальных сетей. Все учебные маркеры отмечены как DEMO.',
        scopeCampus: 'КАМПУС / ЛОКАЛЬНАЯ СЕТЬ (DEMO)',
        scopeNational: 'АЛМАТЫ / НАЦИОНАЛЬНЫЙ / ТРАНСГРАНИЧНЫЙ',
        selectMarkerHint: 'Нажмите на любой маркер на радаре для просмотра карточки угрозы',
        sourceLabel: 'Источник / Статус',
        reportTimeLabel: 'Время',
        indicatorsLabel: 'Индикаторы риска',
        actionLabel: 'Рекомендуемая защита',
        submitToPulseBtn: 'Отправить анонимный маркер в Пульс кампуса',
        submittedToPulseBtn: 'Маркер отправлен в Пульс кампуса',
      },
    },
  },
  en: {
    beforeClick: {
      title: 'Before You Click',
      subtitle: 'Inspect URLs, phone numbers, job offers, or forwarded messages BEFORE clicking, replying, or transferring money. Links are never visited automatically.',
      inputLabel: 'Paste a URL, phone number, or suspicious message',
      inputPlaceholder: 'Example: https://kaspi-kz-bonus.invalid/claim or +7 799 000 00 00 or a messenger offer...',
      analyzeBtn: 'Analyze Risk',
      clearBtn: 'Clear',
      examplesLabel: 'Educational examples (not confirmed active malicious domains):',
      examples: [
        { id: 'lookalike', label: 'Kaspi Lookalike URL (edu)', value: 'https://kaspi-kz-bonus.invalid/verify?card=4400' },
        { id: 'punycode', label: 'Punycode URL (xn--)', value: 'http://xn--egv-1414-verify-0qa.invalid/login' },
        { id: 'shortener', label: 'Shortened Link + 1414', value: 'Urgent click https://bit.ly/ and enter code 1414' },
        { id: 'official', label: 'Official eGov.kz', value: 'https://egov.kz/cms/ru/services' },
        { id: 'phone', label: 'Suspicious Caller', value: '+7 777 111 11 11 — Bank Security, call back urgently' },
      ],
      resultScoreLabel: 'Heuristic Index',
      redFlagsTitle: 'Detected Red Flags & Evidence',
      noRedFlags: 'No obvious heuristic red flags detected.',
      evidenceLabel: 'Evidence / Fragment',
      confidenceTitle: 'Confidence & Limitations',
      falsePositivesTitle: 'Possible False Positives',
      safeStepsTitle: 'Safe Next Steps',
      warningBanner: 'TAZA SHOT provides preliminary risk analysis. It cannot guarantee that a website, phone number, or message is safe.',
      saveEvidenceBtn: 'Save to Digital Evidence',
      savedEvidenceBtn: 'Saved to Evidence',
      openSosBtn: 'Open SOS Mode',
      neverEnterWarning: 'Never enter your CVV, banking passwords, full card numbers, or live 1414/SMS verification codes here or anywhere unverified.',
      localBoundaryNote: 'Browser-only structural analysis: never fetches external destinations, queries DNS/WHOIS, or verifies live TLS certificates.',
      categoryLabels: {
        observable_technical: 'Observable Technical Fact',
        suspicious_heuristic: 'Suspicious Heuristic',
        unverified_property: 'Unverified Locally',
        confirmed_external: 'Externally Verified (None Locally)',
      },
    },
    emergency: {
      badge: 'EMERGENCY MODE · HIGH CONTRAST',
      title: 'I Already Clicked / Shared Data (SOS)',
      subtitle: 'Stay calm and act step by step. Choose your incident scenario, follow the ordered checklist, and save the incident to Digital Evidence.',
      neverEnterWarning: 'Important: never type CVV codes, banking passwords, full card numbers, or live 1414 verification codes into incident notes.',
      scenarioSelectLabel: 'Select your incident scenario (7 scenarios)',
      scenarios: {
        'card-cvv': {
          label: '1. Shared bank card details (including CVV)',
          shortDesc: 'Card number, expiry, or CVV was disclosed to an unverified party',
          steps: [
            { id: 'c1', label: 'Contact your bank via its official app or verified contact channel', detail: 'Open only the official Kaspi, Halyk, BCC, or Freedom mobile app.' },
            { id: 'c2', label: 'Freeze or block the affected card and review recent transactions', detail: 'Check for unauthorized charges and revoke suspicious sessions.' },
            { id: 'c3', label: 'Request card replacement and official assistance from the bank', detail: 'Record your bank support ticket or reference number.' },
          ],
          doNotDo: [
            'Do not read out follow-up SMS codes to alleged "bank security" callers or transfer funds to a "safe account".',
            'Do not pay online "recovery agents" claiming they can reverse transfers for a fee.',
          ],
          officialChannel: 'Official servicing bank mobile app/support line, and 102 / qamqor.gov.kz for fraud reporting.',
          preserveEvidence: ['Bank statement and transaction timestamps', 'Chat screenshots & profile handles', 'Phishing URL entered'],
        },
        'money-transferred': {
          label: '2. Transferred money to an unknown account',
          shortDesc: 'Funds were sent to a stranger or under urgent caller pressure',
          steps: [
            { id: 'm1', label: 'Contact the sending bank immediately via official channels', detail: 'Request assistance with the transaction right away.' },
            { id: 'm2', label: 'Preserve payment receipts, transfer IDs, and chat logs', detail: 'Do not delete messages; save them in Digital Evidence.' },
            { id: 'm3', label: 'Report the incident through 102 or eOtinish', detail: 'Use verified official Kazakhstan reporting channels.' },
          ],
          doNotDo: [
            'Do not send extra money as a "commission", "tax", or "unlock fee" to recover lost funds.',
            'Do not delete chat threads or transfer receipts.',
          ],
          officialChannel: 'Sending bank official support, 102 (Police), qamqor.gov.kz, AFM (1458) for economic schemes.',
          preserveEvidence: ['Transfer receipt with transaction reference ID', 'Recipient card/phone/@username', 'Chat history & call logs'],
        },
        'sms-1414': {
          label: '3. Shared a 1414 or banking verification code',
          shortDesc: 'An OTP verification code was read out or entered on a suspicious page',
          steps: [
            { id: 's1', label: 'Contact the relevant bank/service and revoke active sessions', detail: 'Terminate unknown sessions in banking and eGov accounts.' },
            { id: 's2', label: 'Change compromised passwords. Revoke an exposed signing certificate through the national certification centre', detail: 'Secure associated email and messenger accounts with 2FA.' },
            { id: 's3', label: 'If you suspect a loan could be taken in your name, consider Stop-Credit on eGov or eGov Mobile', detail: 'Exceptions apply. Check the regulator’s official guidance.' },
          ],
          doNotDo: [
            'Do not share new OTP codes supposedly needed to "cancel a loan".',
            'Do not click links sent by the caller.',
          ],
          officialChannel: 'eGov Mobile / 1414 (egov.kz), your servicing bank, ARRFR / National Bank RK (1459).',
          preserveEvidence: ['SMS timestamps and sender tags (without pasting live secrets)', 'Caller phone number & call duration', 'eGov login activity screenshot'],
        },
        'suspicious-apk': {
          label: '4. Installed a suspicious APK or remote-access app',
          shortDesc: 'An unverified .apk or remote-control app was installed on your device',
          steps: [
            { id: 'a1', label: 'Stop interacting with the suspicious application immediately', detail: 'Disconnect the device from Wi-Fi/mobile data if remote control is active.' },
            { id: 'a2', label: 'Contact your bank from a separate trusted device', detail: 'Request temporary protection if banking access may have been exposed.' },
            { id: 'a3', label: 'Seek trusted technical assistance and audit device permissions', detail: 'Revoke Accessibility/Admin permissions and review account sessions.' },
          ],
          doNotDo: [
            'Do not log into banking apps or enter PINs on the potentially compromised device before cleanup.',
            'Do not lose the chat link or file name where the .apk originated.',
          ],
          officialChannel: 'Bank call center via a separate trusted device, 102 / qamqor.gov.kz, university IT security desk.',
          preserveEvidence: ['.apk filename and download link', 'Screenshots of installation instructions', 'Granted Accessibility/Admin permissions'],
        },
        'personal-docs': {
          label: '5. Shared personal documents or IIN information',
          shortDesc: 'ID photos, selfies, or IIN details were sent to an unverified contact',
          steps: [
            { id: 'p1', label: 'Identify and document exactly which information was shared', detail: 'Log timestamps and recipient handles in Digital Evidence.' },
            { id: 'p2', label: 'Review account security and enable eGov Stop-Credit', detail: 'Monitor credit bureaus and banking apps for suspicious activity.' },
            { id: 'p3', label: 'Report unauthorized use via 102 and eOtinish', detail: 'Your personal data rights are protected under Constitution (2026) Art. 21 and Law No. 94-V.' },
          ],
          doNotDo: [
            'Do not send additional selfie videos, EDS keys, or scans to the requester.',
            'Do not upload ID photos into public forums or unverified websites.',
          ],
          officialChannel: 'eGov Mobile (Stop-Credit), First Credit Bureau (PKB), 102, eotinish.kz.',
          preserveEvidence: ['Chat screenshots showing sent documents & date', 'Recipient @username or phone', 'Job offer or recruiter message text'],
        },
        'account-compromised': {
          label: '6. Account compromised (Telegram / email / online banking)',
          shortDesc: 'Unauthorized login or unknown active device detected in your account',
          steps: [
            { id: 'ac1', label: 'Revoke all unrecognized active sessions immediately', detail: 'Inspect linked devices across Telegram, email, eGov, and banking apps.' },
            { id: 'ac2', label: 'Change passwords, enable 2FA cloud passwords, and rotate backup codes', detail: 'Replace reused passwords on every linked account.' },
            { id: 'ac3', label: 'Warn contacts if scam messages are sent from your handle', detail: 'Notify your bank if banking alerts or emails were exposed.' },
          ],
          doNotDo: [
            'Do not enter login codes into fake Telegram bots promising "ban protection".',
            'Do not leave the same password on recovery email accounts.',
          ],
          officialChannel: 'Official service/email security settings, servicing bank support, 102 if you suspect fraud or account compromise.',
          preserveEvidence: ['Screenshot of unauthorized session/IP', 'Phishing link or message used', 'Samples of outgoing scam spam sent to contacts'],
        },
        'suspicious-incoming': {
          label: '7. Received an unexpected transfer from an unknown sender',
          shortDesc: 'Unknown money arrived in your account and someone asks you to forward it',
          steps: [
            { id: 'si1', label: 'DO NOT spend the funds or forward them to another person or crypto wallet', detail: 'Under Civil Code Art. 953 (unjust enrichment), restitution may be sought when the law’s conditions are met.' },
            { id: 'si2', label: 'Contact your bank’s official support to process a lawful reversal', detail: 'Return mistaken or suspicious funds strictly through official banking channels.' },
            { id: 'si3', label: 'Preserve any messages asking you to "refund to a different number"', detail: 'This is a common sign of a money-mule triangle scam.' },
          ],
          doNotDo: [
            'Never forward incoming money to a "sender’s friend", a third-party card, or P2P/USDT.',
            'Do not spend unclear incoming deposits.',
          ],
          officialChannel: 'Official support of the receiving bank, 102 / qamqor.gov.kz, AFM (1458).',
          preserveEvidence: ['Incoming transfer receipt / transaction ID', 'Messages/caller demanding forwarding', 'Bank support ticket reference'],
        },
      },
      checklistTitle: 'Ordered Response Checklist',
      doNotDoTitle: 'WHAT NOT TO DO',
      officialChannelTitle: 'Official Escalation Channels',
      preserveEvidenceTitle: 'Evidence to Preserve',
      completedCountLabel: 'Completed',
      notesLabel: 'Incident notes (kept locally in session)',
      notesPlaceholder: 'Record time, amount, or suspicious account handle (do NOT paste CVV, passwords, or 1414 codes)...',
      saveIncidentBtn: 'SAVE INCIDENT TO DIGITAL EVIDENCE',
      savedIncidentBtn: 'Incident Saved to Digital Evidence',
      directoryTitle: 'Verified Kazakhstan Official Reporting Directory',
      directorySubtitle: 'Every entry includes organization name, exact purpose, official source, and verification date',
      universalBadge: 'Emergency 102',
      verifiedLabel: 'Verified',
    },
    jobTruth: {
      title: 'Job Truth',
      subtitle: 'Protect students from risky recruitment and financial-mule offers (Kaspi/Halyk rental, zaliv, cashout, P2P transit).',
      inputLabel: 'Paste the job advertisement or recruiter message',
      inputPlaceholder: 'Example: Kaspi Gold rental, Halyk Onlinebank, обнал, залив, крипто-арбитраж, P2P-связка, account login handover...',
      analyzeBtn: 'Inspect Job Offer',
      samplesLabel: 'Sample listings:',
      samples: [
        { id: 'jt1', label: 'Kaspi Rental / Zaliv / Cashout', text: 'Срочно требуется студент: аренда карты Kaspi Gold и Halyk Onlinebank, залив и обнал через приём платежей за процент 10%. Писать в Telegram @fast_drop_kz.' },
        { id: 'jt2', label: 'P2P Chain / Account Handover', text: 'Удаленка без опыта: крипто-арбитраж P2P-связка USDT, нужна передача ЛК на пару часов, оплата 45 000 ₸ в день.' },
        { id: 'jt3', label: 'Formal IT Internship', text: 'ТОО Алматы (БИН 210540012345): стажировка Frontend-разработчика, оформление по трудовому договору ТК РК, отклик на enbek.kz.' },
      ],
      promisesTitle: 'WHAT THE RECRUITER PROMISES',
      realityTitle: 'WHAT THE STUDENT NEEDS TO KNOW',
      questionsTitle: 'Questions to Ask the Employer',
      verificationTitle: 'Safe Verification Steps',
      legalDisclaimer: 'Disclaimer: Suspicious wording alone never proves a vacancy is criminal and never classifies any person or company as a criminal. Legal outcomes depend on actual facts.',
      legitimateNoteLabel: 'Possible Legitimate Context',
      indicatorsSectionTitle: 'Detected Indicators & Legitimate Context Distinctions',
      saveEvidenceBtn: 'Save to Evidence',
      savedEvidenceBtn: 'Saved',
    },
    simulator: {
      title: 'One Wrong Move',
      subtitle: 'Interactive branching simulator with 4 realistic student scenarios to build recognition skills before real-world pressure hits.',
      disclaimer: 'This score measures performance in the educational simulation only — it does not measure real-world security or criminal risk.',
      methodologyTitle: 'Transparent Score Methodology',
      methodologyText: 'Calculated transparently across 4 scenarios (0–25 points each, 100 max) representing simulator decision branches only.',
      scoreLabel: 'CYBER-READINESS SCORE',
      badgesTitle: 'Earned Educational Badges',
      recommendationsTitle: 'Personalized Learning Recommendations',
      restartBtn: 'Restart Simulator',
      chooseLabel: 'Choose your decision:',
      consequenceTitle: 'Immediate Consequence (Educational Simulation)',
      missedFlagsTitle: 'Missed Warning Signs',
      financialSimTitle: 'Educational Financial-Risk Simulation',
      legalInfoTitle: 'Relevant Kazakhstan Legal Context',
      safeAltTitle: 'Safe Alternative Action',
      nextScenarioBtn: 'Next Scenario',
      finishBtn: 'Finish & View Score',
    },
    evidence: {
      title: 'Digital Evidence Vault',
      subtitle: 'Privacy-first local incident organizer. Raw user evidence is strictly separated from preliminary AI heuristic observations.',
      emptyTitle: 'Digital Evidence Vault is Empty',
      emptyDesc: 'Import analyses from Scanner, Before You Click, Emergency SOS, or add a manual record below.',
      rawSectionTitle: 'RAW USER EVIDENCE (UNMODIFIED)',
      aiSectionTitle: 'AI / HEURISTIC OBSERVATIONS',
      aiDisclaimer: 'Notice: AI observations are preliminary educational indicators and are NOT independently verified forensic findings.',
      transcriptLabel: 'Raw Message Transcript / Description',
      urlsLabel: 'Suspicious URLs',
      contactsLabel: 'Phone Numbers & Usernames',
      actionsLabel: 'Completed Security Actions',
      uploadScreenshotLabel: 'Attach Local Screenshot Preview (Session Compressed)',
      exportJsonBtn: 'Export JSON + SHA-256',
      printBtn: 'Print / PDF Report',
      deleteBtn: 'Delete',
      deleteAllBtn: 'Delete All',
      addManualTitle: 'Add Manual Evidence Record',
      manualTitlePlaceholder: 'Incident title (e.g. Suspicious Telegram Offer)',
      manualTextPlaceholder: 'Paste raw message transcript (saved unmodified)...',
      manualUrlPlaceholder: 'Suspicious URL or @username (optional)',
      addManualBtn: 'Add Evidence Record',
      piiDetectedWarning: 'Privacy notice: Saved evidence contains sensitive IIN, card, phone, or credential patterns. Masked display is active by default.',
      showRawBtn: 'Reveal Raw PII',
      hideRawBtn: 'Mask PII Preview',
      safeMaskedBadge: 'Safe Masked Display',
      rawUnmaskedBadge: 'Unmodified Raw Text (PII Visible)',
      maskExportLabel: 'Mask sensitive PII in exported JSON bundle (Recommended)',
      unmaskedExportWarning: 'Warning: Exporting without PII masking writes raw personal identifiers in plain text inside the JSON file.',
      sha256BadgeTitle: 'Latest Export SHA-256 Integrity Digest',
      sha256CoreLabel: 'Core Digest (canonicalCoreSha256)',
      sha256FileLabel: 'File Digest (fileSha256)',
      sha256LimitationNote: 'Limitation: SHA-256 verifies byte integrity of the exported JSON after export only. It does NOT prove authorship, authenticity, or legal timestamps.',
      incidentsTitle: 'Unified Incident Records Tracker',
      incidentsEmpty: 'No incidents logged from SOS or other modules yet.',
      incidentStatusLabel: 'Tracking Status',
      incidentStatusNote: 'User-selected tracking status only — never represents official bank or police resolution.',
      incidentLinkedEvidenceLabel: 'Linked Evidence',
      incidentStatuses: {
        NEW: 'NEW · New',
        REVIEWING: 'REVIEWING · Reviewing',
        ACTION_REQUIRED: 'ACTION_REQUIRED · Action Required',
        USER_ACTION_COMPLETED: 'USER_ACTION_COMPLETED · Steps Completed',
        CLOSED: 'CLOSED · Closed',
      },
    },
    cyberHub: {
      title: 'Student Cyber-Hub · Profile, Wallet & Radar',
      subtitle: 'Local demonstration student card, educational virtual wallet, 7-day attack forecast, and multi-range threat radar.',
      tabs: {
        profile: 'Profile & History',
        wallet: 'Protected Wallet (Sim)',
        forecast: 'Attack Forecast',
        radar: 'Threat Radar',
      },
      profile: {
        cardTitle: 'Local Student Profile (Demonstration Card)',
        demoNotice: 'DEMO PASS — NOT AN OFFICIAL UNIVERSITY IDENTIFICATION NUMBER',
        aliasLabel: 'Name or Alias',
        universityLabel: 'University',
        facultyLabel: 'Faculty',
        rankLabel: 'Cyber-Shield Rank',
        dormStatusLabel: 'Dorm Onboarding Pass',
        dormCompleted: 'Completed (Demo Pass)',
        dormPending: 'Not Completed',
        checklistTitle: 'Security Posture Self-Checklist',
        checklistDisclaimer: 'Self-reported by the user — TAZA SHOT does not automatically verify external bank or eGov settings.',
        checklistItems: {
          egovStopCredit: 'eGov Stop-Credit enabled',
          twoFactorAuth: 'Two-factor authentication (2FA) enabled',
          bankLimitsConfigured: 'Bank transfer limits configured',
          accountPasswordsUpdated: 'Unique account passwords set',
          devicePermissionsAudited: 'Device app permissions audited',
        },
        historyTitle: 'Scan & Action History (Current Session)',
        historyFilterAll: 'All Modules',
        historyEmpty: 'No scan history recorded in this session yet.',
        reinspectBtn: 'Reinspect',
        exportEvidenceBtn: 'To Evidence',
        clearHistoryBtn: 'Clear History',
        wipeBtn: 'Wipe Local Session',
      },
      wallet: {
        title: 'Protected Virtual Wallet',
        simBanner: 'SIMULATION — NO REAL BANK CONNECTION',
        grantLabel: 'Simulated Grant (Demo)',
        savingsLabel: 'Personal Savings (Configurable)',
        adjustSavingsLabel: 'Configure Savings Balance (₸)',
        scenarioLabel: 'Choose Simulation Scenario',
        scenarios: {
          grant_incoming: 'University Stipend Incoming (+47,135 ₸)',
          normal_outgoing: 'Normal Campus Purchase (-6,500 ₸)',
          third_party_p2p: 'Suspicious Third-Party P2P Transit (180,000 ₸)',
        },
        amountLabel: 'Amount (₸)',
        runSimBtn: 'Run Transfer Simulation',
        statusSafe: 'Nominal Educational Operation',
        statusFrozenSim: 'Educational Warning: Potential Account Freeze Risk',
        civilNoteLabel: 'Potential Civil Code Art. 953 Implications',
        freezeSimLabel: 'Simulated Freeze Consequence',
        alternativeLabel: 'Protected Alternative',
      },
      forecast: {
        title: '7-Day Educational Attack Forecast (Demo Data)',
        subtitle: 'Category wave trends with explicit DEMO / REPORTED / VERIFIED provenance',
        methodologyTitle: 'Forecast Methodology & Limitations',
        methodologyText: 'This chart displays synthetic DEMO values for educational awareness only. It does not claim predictive accuracy or represent verified official crime statistics.',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        provenanceDemo: 'DEMO — synthetic demonstration data',
        provenanceReported: 'REPORTED — unverified user submission',
        provenanceVerified: 'VERIFIED — independently confirmed',
      },
      radar: {
        title: 'Multi-Range Cyber Threat Radar',
        subtitle: 'Animated visualization of educational campus scenarios and public national advisories',
        privacyBanner: 'Zero fabricated GPS tracking, zero invented attacker locations, and zero fake network scans. All educational markers are labeled DEMO.',
        scopeCampus: 'CAMPUS / LOCAL NETWORK (DEMO)',
        scopeNational: 'ALMATY / NATIONAL / CROSS-BORDER',
        selectMarkerHint: 'Click any radar marker to inspect its threat card',
        sourceLabel: 'Source / Verification',
        reportTimeLabel: 'Report Time',
        indicatorsLabel: 'Risk Indicators',
        actionLabel: 'Recommended Protective Action',
        submitToPulseBtn: 'Submit Anonymized Marker to Campus Pulse',
        submittedToPulseBtn: 'Marker Submitted to Campus Pulse',
      },
    },
  },
};
