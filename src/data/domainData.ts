import type {
  AnonymousMarker,
  FieldTestEntry,
  ForecastDataset,
  Language,
  RadarThreatMarker,
  ThreatCategory,
} from '../types.ts';
import { LEGAL_REFERENCES, OFFICIAL_CONTACTS } from './legalReferences.ts';

export interface DemoPreset {
  id: string;
  severity: 'critical' | 'warning' | 'safe';
  riskBadge: string;
  label: Record<Language, string>;
  text: Record<Language, string>;
  mode: 'text' | 'audio';
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'kaspi-rent',
    severity: 'critical',
    riskBadge: '97',
    mode: 'text',
    label: {
      kz: 'Kaspi жалға беру · 50 000 ₸/күн',
      ru: 'Аренда Kaspi за 50 000 ₸/день',
      en: 'Kaspi Rental · 50,000 ₸/day',
    },
    text: {
      kz: 'Сәлем! Студенттерге табыс: Kaspi Gold картаны жалға алу тәулігіне 50 000 ₸. Таза аударымдар, ешқандай тәуекел жоқ. ЖСН 991332001234 және карта 0000 0000 0000 0001 жіберсең болды.',
      ru: 'Привет! Нужна аренда Kaspi Gold за 50 000 ₸/день для студента. Заливы чистые, гарантия безопасности. Скинь карту 0000 0000 0000 0001, ИИН 991332001234 и код доступа.',
      en: 'Hey! Looking to rent Kaspi Gold for 50 000 ₸/day. Clean transfers only, zero risk for students. Send card 0000 0000 0000 0001 and test IIN 991332001234.',
    },
  },
  {
    id: 'p2p-usdt',
    severity: 'critical',
    riskBadge: '92',
    mode: 'text',
    label: {
      kz: 'Салымсыз P2P-байлам (18+)',
      ru: 'P2P-связка без вложений (18+)',
      en: 'Zero-Deposit P2P USDT (18+)',
    },
    text: {
      kz: '18+ студенттерге P2P-связка без вложений! Сенің картаңа ақша түседі, Bybit арқылы USDT сатып алып, біздің криптоәмиянға жібересің. Оңай табыс — күніне 40 000 ₸.',
      ru: 'P2P-связка без вложений (18+)! На твою карту падают переводы, ты просто покупаешь USDT на Bybit или Binance и отправляешь на наш кошелек. Легкий заработок без опыта!',
      en: 'P2P arbitrage without investment (18+)! Receive transfers to your bank card, buy USDT on Bybit, and forward to our wallet. Easy money with daily payout!',
    },
  },
  {
    id: 'vishing-deepfake',
    severity: 'critical',
    riskBadge: '95',
    mode: 'audio',
    label: {
      kz: 'ҚҚ / Деканат қоңырауы (Дипфейк)',
      ru: 'Звонок СБ / деканата (Дипфейк)',
      en: 'Bank Security / Dean Call (Deepfake)',
    },
    text: {
      kz: 'Шұғыл! Банк қауіпсіздік қызметі мен деканат хабарласуда: атыңызға несие рәсімделуде. Тұтқаны өшірмеңіз, 1414 SMS-кодын айтып, ақшаны қауіпсіз шотқа аударыңыз (дипфейк дауыс).',
      ru: 'Срочно, не клади трубку! Звонит служба безопасности банка и деканат: на вас оформляют кредит. Назовите SMS-код 1414 для отмены и переведите средства на безопасный счет.',
      en: 'Urgent, do not hang up! Security department and university dean calling: confirm your 1414 SMS-code to cancel a loan and move funds to a safe account (deepfake voice).',
    },
  },
  {
    id: 'safe-internship',
    severity: 'safe',
    riskBadge: '4',
    mode: 'text',
    label: {
      kz: 'IT-компанияда тағылымдама (Бақылау)',
      ru: 'Стажировка в IT-компании (Контроль)',
      en: 'IT Company Internship (Control)',
    },
    text: {
      kz: 'Құрметті АЭжБУ студенті! Алматыдағы IT-компанияға ресми еңбек шарты бойынша ақылы тағылымдамаға шақырамыз. Резюмені hr@company.kz поштасына жіберіңіз.',
      ru: 'Уважаемый студент АУЭС! Приглашаем на оплачиваемую стажировку в IT-компанию в Алматы. Официальное оформление через трудовой договор по ТК РК, собеседование в офисе.',
      en: 'Dear AUES student! You are invited to a paid IT internship in Almaty with official contract onboarding under the Labor Code. Interview at our office.',
    },
  },
];

export interface TimelineMilestone {
  id: string;
  hourLabel: Record<Language, string>;
  badge: Record<Language, string>;
  title: Record<Language, string>;
  description: Record<Language, string>;
  legalRef: string;
  impactMetric: Record<Language, string>;
}

export const CONSEQUENCE_TIMELINE: TimelineMilestone[] = [
  {
    id: 'hour-01',
    hourLabel: { kz: 'Сағат 01', ru: 'Час 01', en: 'Hour 01' },
    badge: { kz: 'Ықтимал шектеу', ru: 'Риск блокировки', en: 'Potential Freeze' },
    title: {
      kz: 'Банктік комплаенс және Антифрод өзара іс-қимылы арқылы шот шектелуі мүмкін',
      ru: 'Вероятное ограничение счетов обслуживающим банком и обмен данными с АФЦ',
      en: 'Potential Bank Account Restriction & Antifraud Exchange',
    },
    description: {
      kz: 'Жәбірленушінің шағымы түскен жағдайда қызмет көрсетуші банк пен ведомствоаралық Антифрод-орталық дерек алмасуы негізінде шоттарға уақытша шектеу қойылуы мүмкін (оқу симуляциясы).',
      ru: 'При поступлении жалобы потерпевшего обслуживающие банки в рамках взаимодействия с Национальным антифрод-центром могут временно ограничить операции по картам (симуляция последствий).',
      en: 'Upon a victim complaint, servicing banks coordinating with the National Antifraud Center may restrict card operations pending review (educational simulation).',
    },
    legalRef: 'ҚР Банктік комплаенс · АФЦ НБ РК',
    impactMetric: {
      kz: 'Карталарға уақытша тыйым тәуекелі',
      ru: 'Риск блокировки карт',
      en: 'Card restriction risk',
    },
  },
  {
    id: 'hour-24',
    hourLabel: { kz: 'Сағат 24', ru: 'Час 24', en: 'Hour 24' },
    badge: { kz: 'Құқықтық тексеру', ru: 'Правовая проверка', en: 'Inquiry Risk' },
    title: {
      kz: 'ҚР ҚК 190 / 232-1-баптары аясында іс мән-жайын тексеру тәуекелі',
      ru: 'Возможная проверка обстоятельств по ст. 190 / ст. 232-1 УК РК',
      en: 'Potential Investigation Review (CC RK Art. 190 / 232-1)',
    },
    description: {
      kz: 'Аударымдардың шығу тегі мен шот иесінің рөліне байланысты құқық қорғау органдары ҚР ҚК 190 немесе 232-1-баптары бойынша тексеру жүргізуі мүмкін. Нақты шешім тек іс фактілеріне байланысты.',
      ru: 'В зависимости от фактов и обстоятельств, правоохранительные органы могут проводить проверку роли владельца карты по ст. 190 или ст. 232-1 УК РК. Виновность устанавливается только судом.',
      en: 'Depending on facts and circumstances, investigators may examine the cardholder’s role under CC RK Art. 190 or 232-1. Guilt is determined solely by court.',
    },
    legalRef: 'ҚР ҚК 190-бап · 232-1-бап',
    impactMetric: {
      kz: 'Іс мән-жайына байланысты тәуекел',
      ru: 'Зависит от фактов дела',
      en: 'Fact-dependent legal risk',
    },
  },
  {
    id: 'hour-72',
    hourLabel: { kz: 'Сағат 72', ru: 'Час 72', en: 'Hour 72' },
    badge: { kz: 'Азаматтық талап', ru: 'Гражданский иск', en: 'Civil Claim Risk' },
    title: {
      kz: 'ҚР АК 953-бабы: негізсіз баюды қайтару туралы талап қою мүмкіндігі',
      ru: 'Возможный иск потерпевшего по ст. 953 ГК РК (неосновательное обогащение)',
      en: 'Potential Civil Restitution Claim (Civil Code Art. 953)',
    },
    description: {
      kz: 'Тіпті қаражат әрі қарай криптоға аударылса да, жәбірленуші ҚР АК 953-бабы бойынша ақшаны қабылдаған шот иесінен өндіріп алу жөнінде сотқа жүгінуі мүмкін.',
      ru: 'Даже если деньги переведены дальше, потерпевший вправе предъявить гражданский иск по ст. 953 ГК РК к владельцу счета, получившему перевод без законного основания.',
      en: 'Even after funds are forwarded, a victim may pursue a civil claim under Art. 953 against the account holder who received money without legal grounds.',
    },
    legalRef: 'ҚР АК 953-бап / ГК РК ст. 953',
    impactMetric: {
      kz: 'Мүліктік өндіру тәуекелі',
      ru: 'Риск гражданского взыскания',
      en: 'Civil restitution exposure',
    },
  },
  {
    id: 'outcome',
    hourLabel: { kz: 'Қорытынды', ru: 'Итог', en: 'Outcome' },
    badge: { kz: 'Бедел мен болашақ', ru: 'Долгосрочный риск', en: 'Long-Term Risk' },
    title: {
      kz: 'Қаржылық беделге нұқсан келу және банктік қызметтерді шектеу тәуекелі',
      ru: 'Долгосрочный риск ограничений банковского обслуживания и карьерных последствий',
      en: 'Long-Term Banking Restrictions & Career Impact Risk',
    },
    description: {
      kz: 'Дропперлікке байланысты даулар мен сот шешімдері банктік қызмет көрсетуге, несие алуға және болашақ жұмысқа орналасуға теріс әсер етуі мүмкін.',
      ru: 'Инциденты с дропперством и судебные решения могут привести к длительным ограничениям в банковских сервисах и затруднить трудоустройство в финансовом и госсекторе.',
      en: 'Money-mule disputes and court judgments can lead to lasting banking service restrictions and hinder careers in regulated sectors.',
    },
    legalRef: 'ҚР Ата Заңы (2026) 29, 36-бап',
    impactMetric: {
      kz: 'Алдын алу ең тиімді',
      ru: 'Профилактика защищает будущее',
      en: 'Prevention protects your future',
    },
  },
];

export const INITIAL_ANONYMOUS_MARKERS: AnonymousMarker[] = [
  {
    id: 'MK-DEMO-01',
    timestamp: '14:22',
    faculty: 'ИИТ и ИБ (Demo)',
    category: 'CARD_MULE',
    score: 94,
    channel: 'text',
    provenance: 'DEMO',
  },
  {
    id: 'MK-DEMO-02',
    timestamp: '13:58',
    faculty: 'ТЭ и ЭЭ (Demo)',
    category: 'VISHING_DEEPFAKE',
    score: 91,
    channel: 'audio',
    provenance: 'DEMO',
  },
  {
    id: 'MK-DEMO-03',
    timestamp: '13:19',
    faculty: 'ТКиИ (Demo)',
    category: 'P2P_LAUNDERING',
    score: 88,
    channel: 'screenshot',
    provenance: 'DEMO',
  },
  {
    id: 'MK-DEMO-04',
    timestamp: '12:41',
    faculty: 'ИИТ и ИБ (Demo)',
    category: 'URL_PHISHING',
    score: 86,
    channel: 'url',
    provenance: 'DEMO',
  },
  {
    id: 'MK-DEMO-05',
    timestamp: '11:50',
    faculty: 'ИИТ и ИБ (Demo)',
    category: 'SAFE',
    score: 4,
    channel: 'text',
    provenance: 'DEMO',
  },
];

export const AUES_FACULTIES: Record<Language, string[]> = {
  kz: [
    'АТ және киберқауіпсіздік институты (ИИТ и ИБ)',
    'Электр энергетикасы институты (ЭЭ)',
    'Телекоммуникация және ғарыш инжинирингі (ТКиИ)',
    'Жылу энергетикасы институты (ТЭ)',
  ],
  ru: [
    'Институт ИТ и кибербезопасности (ИИТ и ИБ)',
    'Институт электроэнергетики (ЭЭ)',
    'Институт телекоммуникаций и космической инженерии',
    'Институт теплоэнергетики (ТЭ)',
  ],
  en: [
    'Institute of IT & Cybersecurity (IIT & IB)',
    'Institute of Electrical Power Engineering (EE)',
    'Institute of Telecommunications & Space Engineering',
    'Institute of Thermal Power Engineering (TE)',
  ],
};

export const INITIAL_FIELD_TESTS: FieldTestEntry[] = [
  {
    id: 'FT-01',
    studentAlias: 'DEMO-AUES-104',
    faculty: 'ИИТ и ИБ',
    triggerCase: 'Kaspi Gold 50 000 ₸',
    recognizedBeforeAi: false,
    understoodAfterAi: true,
    testedAt: '2026-12-01 10:15',
  },
  {
    id: 'FT-02',
    studentAlias: 'DEMO-AUES-118',
    faculty: 'ЭЭ',
    triggerCase: 'P2P USDT Bybit',
    recognizedBeforeAi: false,
    understoodAfterAi: true,
    testedAt: '2026-12-01 11:40',
  },
  {
    id: 'FT-03',
    studentAlias: 'DEMO-AUES-205',
    faculty: 'ТКиИ',
    triggerCase: '1414 + Деканат',
    recognizedBeforeAi: true,
    understoodAfterAi: true,
    testedAt: '2026-12-01 14:10',
  },
  {
    id: 'FT-04',
    studentAlias: 'DEMO-AUES-249',
    faculty: 'ТЭ',
    triggerCase: 'Kaspi Gold 50 000 ₸',
    recognizedBeforeAi: false,
    understoodAfterAi: true,
    testedAt: '2026-12-02 09:30',
  },
  {
    id: 'FT-05',
    studentAlias: 'DEMO-AUES-312',
    faculty: 'ИИТ и ИБ',
    triggerCase: 'P2P USDT Bybit',
    recognizedBeforeAi: true,
    understoodAfterAi: true,
    testedAt: '2026-12-02 11:05',
  },
];

export interface DormQuestion {
  id: string;
  question: Record<Language, string>;
  options: {
    id: string;
    label: Record<Language, string>;
    isCorrect: boolean;
    feedback: Record<Language, string>;
  }[];
}

export const DORM_QUIZ_QUESTIONS: DormQuestion[] = [
  {
    id: 'q1',
    question: {
      kz: '1/3 · Танысыңыз «таза крипто-арбитраж» үшін Kaspi картаңызды 1 күнге 50 000 ₸-ге жалға сұрады. Не істейсіз?',
      ru: '1/3 · Знакомый просит сдать вашу карту Kaspi на 1 день за 50 000 ₸ под «чистый крипто-арбитраж». Ваши действия?',
      en: '1/3 · An acquaintance offers 50,000 ₸ to rent your Kaspi card for one day of "clean crypto arbitrage." What do you do?',
    },
    options: [
      {
        id: 'a',
        label: {
          kz: 'Ақша табу үшін келісемін — ол менің танысым ғой',
          ru: 'Соглашусь — деньги нужны, да и знакомый гарантирует',
          en: 'Accept — I need the money and they are a friend',
        },
        isCorrect: false,
        feedback: {
          kz: 'Тәуекел! Картаны беру ҚР ҚК 232-1-бабы және ҚР АК 953-бабы бойынша ауыр құқықтық тәуекелдерге әкелуі мүмкін.',
          ru: 'Опасность! Передача карты может иметь последствия по ст. 232-1 УК РК и гражданского иска по ст. 953 ГК РК.',
          en: 'Risky! Renting your card may raise risks under CC RK Art. 232-1 and Civil Code Art. 953.',
        },
      },
      {
        id: 'b',
        label: {
          kz: 'Үзілді-кесілді бас тартамын және хабарламаны TAZA SHOT AI-да тексеремін',
          ru: 'Категорически откажу и проверю предложение в TAZA SHOT AI',
          en: 'Refuse immediately and verify the message in TAZA SHOT AI',
        },
        isCorrect: true,
        feedback: {
          kz: 'Дұрыс! Карта иесі шот бойынша жауапты. Бөтен аударымдарды өткізуге келіспеңіз.',
          ru: 'Верно! Владелец карты отвечает за операции по своему счету. Отказ защищает вас.',
          en: 'Correct! Account holders bear responsibility for their cards. Refusing protects you.',
        },
      },
    ],
  },
  {
    id: 'q2',
    question: {
      kz: '2/3 · «Деканат / Банк ҚҚ» қоңырау шалып, алаяқтарды тоқтату үшін 1414 SMS-кодын айтуды сұрады. Не істейсіз?',
      ru: '2/3 · Звонит «СБ банка / Деканат» и просит назвать SMS-код 1414, чтобы «отменить кредит». Ваши действия?',
      en: '2/3 · "Bank Security / Dean" calls asking for your 1414 SMS code to "cancel a fake loan." Your action?',
    },
    options: [
      {
        id: 'a',
        label: {
          kz: 'Тұтқаны бірден өшіремін: 1414 кодын ешкімге айтуға болмайды',
          ru: 'Сброшу звонок: код 1414 нельзя сообщать никому и никогда',
          en: 'Hang up immediately: never share a 1414 SMS code with anyone',
        },
        isCorrect: true,
        feedback: {
          kz: 'Дұрыс! Банк те, деканат та, eGov та 1414 кодын ешқашан сұрамайды.',
          ru: 'Верно! Ни банк, ни деканат, ни eGov никогда не запрашивают SMS-коды 1414.',
          en: 'Correct! Neither banks, deans, nor eGov ever request 1414 verification codes.',
        },
      },
      {
        id: 'b',
        label: {
          kz: 'Дауысы декандікіне ұқсаған соң кодты айтамын',
          ru: 'Назову код, ведь голос очень похож на сотрудника',
          en: 'Share the code since the voice sounds official',
        },
        isCorrect: false,
        feedback: {
          kz: 'Алаяқтар дауыс синтезін (дипфейк) және нөмір алмастыруды қолдануы мүмкін! Код беру аккаунтты бұзуға жол ашады.',
          ru: 'Злоумышленники могут использовать дипфейк голоса и подмену номера! Переданный код может быть использован для подтверждения действия от вашего имени.',
          en: 'Scammers may clone voices and spoof numbers! Sharing 1414 grants access to loans and digital accounts.',
        },
      },
    ],
  },
  {
    id: 'q3',
    question: {
      kz: '3/3 · Картаңызға бейтаныс адамнан 250 000 ₸ түсіп, «қателесіп жібердім, басқа нөмірге қайтарыңыз» десе ше?',
      ru: '3/3 · На карту упали 250 000 ₸ от незнакомца с просьбой «перевести обратно на другой номер по ошибке». Что делать?',
      en: '3/3 · A stranger sends 250,000 ₸ to your card and asks you to "refund it to a different number." What do you do?',
    },
    options: [
      {
        id: 'a',
        label: {
          kz: 'Басқа нөмірге аудармаймын — банк қолдау қызметі арқылы ресми қайтару жасаймын',
          ru: 'Не перевожу на чужой номер — оформляю возврат только через поддержку банка',
          en: 'Never forward to another number — request an official reversal via bank support',
        },
        isCorrect: true,
        feedback: {
          kz: 'Тамаша! Банктің ресми нұсқауын орындау қосымша тәуекелді азайтады.',
          ru: 'Отлично! Следование официальной процедуре банка снижает риск дополнительного ущерба.',
          en: 'Spot on! Using your bank’s official process reduces the risk of further harm.',
        },
      },
      {
        id: 'b',
        label: {
          kz: 'Көрсетілген басқа нөмірге аудара саламын',
          ru: 'Сразу переведу на указанный ими номер, чтобы не было проблем',
          en: 'Forward it to the number they gave me right away',
        },
        isCorrect: false,
        feedback: {
          kz: 'Абайлаңыз! Бұл ақша жәбірленушіден алынған болуы мүмкін — ҚР АК 953-бабы бойынша қайтару талабы қойылуы ықтимал.',
          ru: 'Опасность! Это может быть транзит чужих средств — потерпевший вправе требовать возврат по ст. 953 ГК РК.',
          en: 'Danger! Those funds may belong to a scammed victim who can claim restitution under Art. 953.',
        },
      },
    ],
  },
];

export interface TraceNodeData {
  id: string;
  stepNumber: number;
  title: Record<Language, string>;
  shortDesc: Record<Language, string>;
  recipient: Record<Language, string>;
  liability: Record<Language, string>;
  shieldAction: Record<Language, string>;
  statusColor: 'amber' | 'crimson' | 'violet' | 'slate';
}

export const TRACE_MAP_NODES: TraceNodeData[] = [
  {
    id: 'victim',
    stepNumber: 1,
    title: {
      kz: 'ҚР-дағы жәбірленуші (Телефон арқылы алдау)',
      ru: 'Жертва в РК (обман по телефону / маркетплейсу)',
      en: 'Victim in RK (Phone / Marketplace Scam)',
    },
    shortDesc: {
      kz: 'Алданған азамат ақшаны немесе несиені аударады',
      ru: 'Обманутый гражданин отправляет перевод или кредит',
      en: 'Deceived citizen transfers personal savings or loan',
    },
    recipient: {
      kz: 'Ақша жәбірленушінің шотынан «қауіпсіз шот» сылтауымен студенттің Kaspi/Halyk картасына жөнелтіледі.',
      ru: 'Деньги уходят со счета жертвы под предлогом «безопасного счета» или предоплаты на карту студента.',
      en: 'Money leaves the victim’s account under a "safe account" or fake purchase pretext to the student’s card.',
    },
    liability: {
      kz: 'Жәбірленуші полицияға оқиға туралы хабарлайды, ал бірінші банктік із шот иесіне апарады.',
      ru: 'Жертва подает заявление в полицию (102 / eOtinish), а цифровой след банка ведет к получателю перевода.',
      en: 'The victim files a police report (102 / eOtinish); bank transfer logs point directly to the receiving cardholder.',
    },
    shieldAction: {
      kz: 'TAZA SHOT AI дауыстық вишинг пен 1414 фишинг индикаторларын қоңырау/хабарлама сатысында анықтайды.',
      ru: 'TAZA SHOT AI распознает вишинг, подмену СБ и фишинг кода 1414 еще до перевода.',
      en: 'TAZA SHOT AI flags vishing, fake bank security scripts, and 1414 phishing before money is sent.',
    },
    statusColor: 'amber',
  },
  {
    id: 'student-mule',
    stepNumber: 2,
    title: {
      kz: 'Студенттің Kaspi/Halyk картасы («50 000 ₸ жалдау»)',
      ru: 'Карта студента Kaspi/Halyk («аренда за 50 000 ₸»)',
      en: 'Student Kaspi/Halyk Card ("50,000 ₸ Rental")',
    },
    shortDesc: {
      kz: 'Дроппер-студент шағын пайыз алып, негізгі құқықтық тәуекелді өзіне алады',
      ru: 'Студент-дроппер получает комиссию и основной правовой удар',
      en: 'Student mule takes small fee and absorbs main legal exposure',
    },
    recipient: {
      kz: 'Студент уәде етілген шағын комиссияны алып, қалған соманы куратор көрсеткен бағытқа аударады.',
      ru: 'Студент получает небольшую долю обещанной «аренды», пересылая основную сумму дальше по команде куратора.',
      en: 'The student keeps a small "rental fee" and forwards most of the funds to the handler.',
    },
    liability: {
      kz: 'Істің мән-жайына байланысты шоттар бұғатталуы, ҚР ҚК 218-бап бойынша тексеру және ҚР АК 953-бап бойынша азаматтық талап туындауы мүмкін.',
      ru: 'Возможна блокировка счетов банком, проверка по ст. 218 УК РК и гражданский иск по ст. 953 ГК РК (в зависимости от фактов дела).',
      en: 'Bank account restrictions, CC RK Art. 218 inquiry, and Civil Code Art. 953 restitution claims may arise depending on facts.',
    },
    shieldAction: {
      kz: 'TAZA SHOT AI ТІЗБЕКТІ ОСЫ №2 ҚАДАМДА АЛДЫН АЛА ТОҚТАТУҒА КӨМЕКТЕСЕДІ: «Before You Click» және «Job Truth» карта жалдау тұзағын транзакцияға дейін әшкерелейді.',
      ru: 'TAZA SHOT AI ПОМОГАЕТ РАЗОРВАТЬ ЦЕПЬ НА ШАГЕ №2: модули сканирования и «Правда о работе» предупреждают о ловушке до первой транзакции.',
      en: 'TAZA SHOT AI HELPS BREAK THE CHAIN AT STAGE #2: Scanner and Job Truth expose the card-rental trap before any transfer.',
    },
    statusColor: 'crimson',
  },
  {
    id: 'p2p-exchange',
    stepNumber: 3,
    title: {
      kz: 'P2P-биржада USDT сатып алу (Транзит)',
      ru: 'Покупка USDT на P2P-бирже (Отмывание)',
      en: 'USDT Purchase on P2P Exchange (Transit)',
    },
    shortDesc: {
      kz: 'Қаражатты шұғыл криптовалютаға айналдыру',
      ru: 'Срочная конвертация переводов в криптовалюту',
      en: 'Rapid conversion of transfers into crypto assets',
    },
    recipient: {
      kz: 'P2P-сатушы теңгені алады, ал сатып алынған USDT куратордың әмиянына өтеді.',
      ru: 'P2P-контрагент получает тенге с карты студента, а купленный USDT уходит по цепочке кураторов.',
      en: 'P2P seller receives tenge from the student card while purchased USDT moves to handler wallets.',
    },
    liability: {
      kz: 'Бөтен қаражатты өз атынан криптоға айналдыру ҚР ҚК 218-бабы аясында құқықтық тәуекелді күшейтуі мүмкін.',
      ru: 'Конвертация чужих средств через свой KYC-аккаунт усиливает правовые риски по ст. 218 УК РК.',
      en: 'Converting third-party funds under your own KYC increases potential exposure under CC RK Art. 218.',
    },
    shieldAction: {
      kz: 'X-Ray және «Job Truth» модульдері «P2P-байлам», «Bybit», «USDT» маркерлерін анықтап, студентке тәуекелдерді көрсетеді.',
      ru: 'Модули X-Ray и «Правда о работе» выявляют маркеры «P2P-связок» и объясняют правовые риски.',
      en: 'X-Ray and Job Truth detect "P2P arbitrage" and "USDT" markers, explaining potential legal risks.',
    },
    statusColor: 'violet',
  },
  {
    id: 'organizer-wallet',
    stepNumber: 4,
    title: {
      kz: 'Ұйымдастырушының шетелдік криптоәмияны',
      ru: 'Криптокошелек организатора за рубежом',
      en: 'Overseas Organizer Crypto Wallet',
    },
    shortDesc: {
      kz: 'Ұйымдастырушы ізін жасырып кетуі мүмкін',
      ru: 'Организатор скрывается, оставляя локальный след',
      en: 'Organizer hides overseas while local trail remains',
    },
    recipient: {
      kz: 'Топ ұйымдастырушысы негізгі қаражатты шетелдік әмиянға шығарады.',
      ru: 'Теневой куратор выводит основную часть средств в удаленные криптокошельки.',
      en: 'Shadow organizers move most proceeds into remote non-custodial wallets.',
    },
    liability: {
      kz: 'Ұйымдастырушы шетелде болған кезде, барлық тергеу және азаматтық сұрақтар Қазақстандағы шот иесіне бағытталады.',
      ru: 'Пока куратор скрывается за границей, основные вопросы следствия и судов возникают к владельцу карты в РК.',
      en: 'While organizers hide abroad, local authorities and civil claimants look to the RK account holder.',
    },
    shieldAction: {
      kz: 'Анонимді маркерлер мен цифрлық дәлелдемелер студенттерге қорғануға және дер кезінде хабарлауға көмектеседі.',
      ru: 'Анонимные маркеры в Пульсе кампуса и «Цифровые доказательства» помогают вовремя предупредить других студентов.',
      en: 'Anonymous Campus Pulse markers and Digital Evidence help warn students early.',
    },
    statusColor: 'slate',
  },
];

export const RADAR_INITIAL_MARKERS: RadarThreatMarker[] = [
  {
    id: 'RAD-CAMPUS-01',
    scope: 'campus',
    category: 'CARD_MULE',
    title: {
      kz: 'Жатақхана чатында Kaspi жалдау хабарламасы (Demo)',
      ru: 'Сообщение в чате общежития об аренде Kaspi (Demo)',
      en: 'Dorm Chat Message Offering Kaspi Card Rental (Demo)',
    },
    description: {
      kz: 'Бейтаныс аккаунт 50 000 ₸ сыйақыға карта сұрады — оқу мысалы.',
      ru: 'Демонстрационный сценарий: неизвестный аккаунт предлагает 50 000 ₸ за аренду карты.',
      en: 'Demonstration scenario: anonymous account offering 50,000 ₸ for card rental.',
    },
    sourceLabel: {
      kz: 'Оқу мысалы (DEMO)',
      ru: 'Учебный сценарий (DEMO)',
      en: 'Educational Scenario (DEMO)',
    },
    reportTime: 'Demo · 14:10',
    provenance: 'DEMO',
    riskIndicators: {
      kz: ['Картаны жалға беру сұранысы', 'Анонимді Telegram аккаунты'],
      ru: ['Запрос на аренду карты', 'Анонимный Telegram-аккаунт без БИН'],
      en: ['Card rental solicitation', 'Anonymous Telegram recruiter'],
    },
    recommendedAction: {
      kz: 'Хабарламаны бұғаттап, «Job Truth» модулінде тексеріңіз.',
      ru: 'Не отвечайте и проверьте текст в модуле «Правда о работе».',
      en: 'Do not reply; verify the text inside Job Truth.',
    },
    xPct: 32,
    yPct: 34,
  },
  {
    id: 'RAD-CAMPUS-02',
    scope: 'campus',
    category: 'URL_PHISHING',
    title: {
      kz: 'Стипендия / Wi-Fi кіруіне ұқсас QR фишинг ескертуі (Demo)',
      ru: 'Предупреждение о QR-фишинге под видом бонуса (Demo)',
      en: 'Campus QR Phishing Lookalike Warning (Demo)',
    },
    description: {
      kz: 'kaspi-kz-bonus.info сияқты ұқсас доменге апаратын оқу QR-мысалы.',
      ru: 'Образовательный пример QR-кода с переходом на lookalike-домен вроде kaspi-kz-bonus.info.',
      en: 'Educational example of a QR code leading to a lookalike domain such as kaspi-kz-bonus.info.',
    },
    sourceLabel: {
      kz: 'Оқу мысалы (DEMO)',
      ru: 'Учебный сценарий (DEMO)',
      en: 'Educational Scenario (DEMO)',
    },
    reportTime: 'Demo · 13:45',
    provenance: 'DEMO',
    riskIndicators: {
      kz: ['Ұқсас домен (.info)', 'Сілтемеде бренд атауын пайдалану'],
      ru: ['Имитация бренда в .info', 'Отсутствие официального домена .kz'],
      en: ['Brand lookalike on .info', 'Non-official domain'],
    },
    recommendedAction: {
      kz: 'QR сілтемесін «Before You Click» арқылы тексеріңіз.',
      ru: 'Проверьте URL в модуле «До клика» перед открытием.',
      en: 'Inspect any scanned URL in Before You Click first.',
    },
    xPct: 68,
    yPct: 42,
  },
  {
    id: 'RAD-CAMPUS-03',
    scope: 'campus',
    category: 'VISHING_DEEPFAKE',
    title: {
      kz: 'Жалған қоғамдық Wi-Fi / Bluetooth файл жіберу ескертуі (Demo)',
      ru: 'Учебное предупреждение о подменном Wi-Fi / APK через мессенджер (Demo)',
      en: 'Rogue Campus Wi-Fi / APK Trap Warning (Demo)',
    },
    description: {
      kz: 'Ашық желілерде бейтаныс .apk файлдарды орнатуға итермелейтін оқу сценарийі.',
      ru: 'Демонстрация риска установки неизвестного APK-файла при подключении к открытым сетям.',
      en: 'Educational illustration of risks from installing unknown APK files via open networks or Bluetooth.',
    },
    sourceLabel: {
      kz: 'Оқу мысалы (DEMO)',
      ru: 'Учебный сценарий (DEMO)',
      en: 'Educational Scenario (DEMO)',
    },
    reportTime: 'Demo · 12:15',
    provenance: 'DEMO',
    riskIndicators: {
      kz: ['Белгісіз .apk орнату сұранысы', 'Банк сессиясына қауіп'],
      ru: ['Предложение скачать сторонний .apk', 'Риск удаленного доступа к устройству'],
      en: ['Side-loaded APK prompt', 'Remote device access risk'],
    },
    recommendedAction: {
      kz: 'Ешқашан бейтаныс .apk орнатпаңыз; орнатсаңыз — SOS режимін ашыңыз.',
      ru: 'Никогда не ставьте сторонние APK; если установили — откройте SOS режим.',
      en: 'Never install unknown APKs; if installed, use SOS mode.',
    },
    xPct: 46,
    yPct: 72,
  },
  {
    id: 'RAD-NAT-01',
    scope: 'national',
    category: 'VISHING_DEEPFAKE',
    title: {
      kz: '1414 SMS-кодтары мен жалған банк қоңыраулары туралы ресми ескертулер',
      ru: 'Официальные предупреждения о звонках с выманиванием кода 1414',
      en: 'Verified Public Advisory: 1414 SMS & Fake Bank Calls',
    },
    description: {
      kz: 'ҚР Ұлттық Банкі мен ІІМ жариялаған ескертулер: Антифрод-орталық пен банктер ешқашан 1414 кодын сұрамайды.',
      ru: 'Публичные разъяснения НБ РК и МВД: Антифрод-центр и банки никогда не звонят с требованием продиктовать SMS-коды 1414 или перевести деньги на «безопасный счет».',
      en: 'Public advisories from NB RK & MIA: the Antifraud Center and banks never call demanding 1414 SMS codes or "safe account" transfers.',
    },
    sourceLabel: {
      kz: 'Ресми дереккөз: nationalbank.kz / fingramota.kz',
      ru: 'Официально: nationalbank.kz / fingramota.kz',
      en: 'Verified: nationalbank.kz / fingramota.kz',
    },
    reportTime: 'Verified · 2026-12-02',
    provenance: 'DEMO',
    riskIndicators: {
      kz: ['1414 SMS-кодын сұрау', 'Нөмірді алмастыру (Caller ID spoofing)'],
      ru: ['Запрос SMS-кода 1414', 'Подмена входящего номера'],
      en: ['1414 OTP solicitation', 'Incoming Caller ID spoofing'],
    },
    recommendedAction: {
      kz: 'Қоңырауды үзіп, банктің ресми қосымшасы немесе 102 арқылы тексеріңіз.',
      ru: 'Сбросьте вызов и при необходимости свяжитесь с банком по официальному номеру.',
      en: 'Hang up immediately and contact your bank via official channels.',
    },
    xPct: 54,
    yPct: 30,
  },
  {
    id: 'RAD-NAT-02',
    scope: 'national',
    category: 'P2P_LAUNDERING',
    title: {
      kz: 'Шекарааралық P2P-транзит және дропперлік схемалары (Оқу үлгісі)',
      ru: 'Трансграничный P2P-транзит через студенческие карты (Учебная модель)',
      en: 'Cross-Border P2P Crypto Transit Pattern (Educational Model)',
    },
    description: {
      kz: 'Қазақстандағы жәбірленушілерден түскен аударымдарды USDT арқылы шетелге шығару үлгісін түсіндіретін оқу маркері.',
      ru: 'Образовательный паттерн, иллюстрирующий вывод переводов в USDT с участием локальных карт и зарубежных кошельков.',
      en: 'Educational pattern illustrating how domestic transfers are routed via USDT to overseas wallets.',
    },
    sourceLabel: {
      kz: 'Оқу мысалы (DEMO)',
      ru: 'Учебная модель (DEMO)',
      en: 'Educational Model (DEMO)',
    },
    reportTime: 'Demo · Cross-Border',
    provenance: 'DEMO',
    riskIndicators: {
      kz: ['P2P USDT шұғыл айырбастау', 'Анонимді Telegram кураторы'],
      ru: ['Срочный вывод в USDT', 'Анонимный куратор в мессенджере'],
      en: ['Rapid USDT conversion', 'Anonymous messenger handler'],
    },
    recommendedAction: {
      kz: 'Толық схеманы «Ақша ізі» (Trace Map) бөлімінде қараңыз.',
      ru: 'Изучите цепочку ответственности в разделе «Схема дропперства».',
      en: 'Inspect the 4-stage liability flow in Laundering Graph.',
    },
    xPct: 26,
    yPct: 62,
  },
];

export const FORECAST_DATASETS: ForecastDataset[] = [
  {
    id: 'fc-card',
    category: 'CARD_MULE',
    label: {
      kz: 'Картаны жалға беру (Demo)',
      ru: 'Аренда карт (Demo)',
      en: 'Card Rentals (Demo)',
    },
    provenance: 'DEMO',
    series: [52, 58, 61, 64, 62, 68, 71],
    color: '#EF4444',
  },
  {
    id: 'fc-p2p',
    category: 'P2P_LAUNDERING',
    label: {
      kz: 'P2P крипто-транзит (Demo)',
      ru: 'P2P крипто-транзит (Demo)',
      en: 'P2P Crypto Transit (Demo)',
    },
    provenance: 'DEMO',
    series: [34, 38, 41, 39, 44, 47, 46],
    color: '#8B5CF6',
  },
  {
    id: 'fc-deepfake',
    category: 'VISHING_DEEPFAKE',
    label: {
      kz: 'Дауыстық дипфейк (Demo)',
      ru: 'Голосовые дипфейки (Demo)',
      en: 'Voice Deepfakes (Demo)',
    },
    provenance: 'DEMO',
    series: [22, 25, 29, 31, 35, 34, 38],
    color: '#F59E0B',
  },
  {
    id: 'fc-1414',
    category: 'URL_PHISHING',
    label: {
      kz: '1414 / Сілтеме фишингі (Demo)',
      ru: '1414 и фишинг ссылок (Demo)',
      en: '1414 & Link Phishing (Demo)',
    },
    provenance: 'DEMO',
    series: [40, 42, 46, 44, 49, 51, 53],
    color: '#0EA5E9',
  },
  {
    id: 'fc-job',
    category: 'JOB_RECRUITMENT',
    label: {
      kz: 'Жалған вакансиялар (Demo)',
      ru: 'Фейковый найм (Demo)',
      en: 'Fake Job Recruitment (Demo)',
    },
    provenance: 'DEMO',
    series: [28, 31, 33, 36, 35, 39, 41],
    color: '#10B981',
  },
];

export const THREAT_DISTRIBUTION_DATA: {
  category: ThreatCategory;
  pct: number;
  label: Record<Language, string>;
  color: string;
}[] = [
  {
    category: 'CARD_MULE',
    pct: 46.2,
    label: {
      kz: 'Kaspi / Halyk картасын жалға алу (Demo)',
      ru: 'Аренда карт Kaspi / Halyk (Demo)',
      en: 'Kaspi / Halyk Card Rental (Demo)',
    },
    color: '#EF4444',
  },
  {
    category: 'P2P_LAUNDERING',
    pct: 19.8,
    label: {
      kz: 'P2P USDT крипто-транзит (Demo)',
      ru: 'P2P-связки и USDT транзит (Demo)',
      en: 'P2P USDT Crypto Relay (Demo)',
    },
    color: '#8B5CF6',
  },
  {
    category: 'VISHING_DEEPFAKE',
    pct: 19.4,
    label: {
      kz: 'Дауыстық дипфейк және 1414 фишинг (Demo)',
      ru: 'Голосовые дипфейки и код 1414 (Demo)',
      en: 'Voice Deepfakes & 1414 Phishing (Demo)',
    },
    color: '#F59E0B',
  },
  {
    category: 'SUSPICIOUS',
    pct: 14.6,
    label: {
      kz: 'Жалған тағылымдама / сілтемелер (Demo)',
      ru: 'Фейковые вакансии и ссылки (Demo)',
      en: 'Fake Internships & Links (Demo)',
    },
    color: '#0EA5E9',
  },
];

// Re-export centralized legal references and contacts for modules importing from domainData
export { LEGAL_REFERENCES, OFFICIAL_CONTACTS };
