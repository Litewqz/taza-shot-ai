import type { Language } from '../types.ts';

export interface SimulatorChoice {
  id: string;
  label: Record<Language, string>;
  points: number; // 0..25 per scenario -> total 0..100
  isOptimal: boolean;
  consequence: Record<Language, string>;
  missedFlags: Record<Language, string[]>;
  financialRiskSim: Record<Language, string>;
  legalContext: Record<Language, string>;
  safeAlternative: Record<Language, string>;
  recommendation: Record<Language, string>;
}

export interface SimulatorScenario {
  id: string;
  title: Record<Language, string>;
  channelBadge: string;
  prompt: Record<Language, string>;
  choices: SimulatorChoice[];
}

export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: 'sim-dorm-telegram',
    title: {
      kz: '1/4 · Жатақхана Telegram чатындағы ұсыныс',
      ru: '1/4 · Предложение в Telegram-чате общежития',
      en: '1/4 · Dormitory Telegram Group Offer',
    },
    channelBadge: 'Telegram · Dorm Chat',
    prompt: {
      kz: 'Жатақхана чатында «таза аударымдар үшін Kaspi Gold картасын 2 күнге жалға алу — тәулігіне 50 000 ₸, еш тәуекел жоқ» деген хабарлама келді. Қандай шешім қабылдайсыз?',
      ru: 'В чате общежития пишут: «Нужна аренда Kaspi Gold на 2 дня под белые переводы, оплата 50 000 ₸/день, всё легально». Ваши действия?',
      en: 'Someone in your dorm Telegram group writes: "Renting Kaspi Gold for 2 days for clean transfers, paying 50,000 ₸/day, zero risk." What do you do?',
    },
    choices: [
      {
        id: 'dorm-give-card',
        label: {
          kz: 'Карта нөмірі мен доступты беремін — стипендияға қосымша ақша керек',
          ru: 'Передам карту и доступ в ЛК — деньги к стипендии не лишние',
          en: 'Hand over the card & app login — extra money helps alongside my stipend',
        },
        points: 0,
        isOptimal: false,
        consequence: {
          kz: 'Оқу симуляциясы: сіздің картаңыз арқылы алданған азаматтан 320 000 ₸ өтуі мүмкін. Картаңыз уақытша шектеледі.',
          ru: 'Учебная симуляция: через карту за 2 часа проходят переводы пострадавшего на 320 000 ₸. Обслуживающий банк ограничивает счет.',
          en: 'Educational simulation: 320,000 ₸ from a scammed victim passes through your card within hours; your bank restricts the account.',
        },
        missedFlags: {
          kz: ['«Аренда карты / белые переводы» — дроп-схема белгісі', 'БСН мен ресми шарт жоқ'],
          ru: ['«Аренда карты / белые переводы» — классический маркер дропперства', 'Отсутствие БИН и договора'],
          en: ['"Card rental / clean transfers" is a classic mule pattern', 'No legal entity BIN or contract'],
        },
        financialRiskSim: {
          kz: 'Ықтимал азаматтық талап тәуекелі: ~320 000 ₸ (72 сағаттық симуляция)',
          ru: 'Симуляция риска взыскания: ~320 000 ₸ (72-часовой сценарий)',
          en: 'Simulated restitution exposure: ~320,000 ₸ (72-hour model)',
        },
        legalContext: {
          kz: 'Істің мән-жайына қарай ҚР ҚК 232-1-бабы және ҚР АК 953-бабы (негізсіз баю) бойынша тәуекел туындауы мүмкін.',
          ru: 'В зависимости от обстоятельств возможны проверка по ст. 232-1 УК РК и иск о возврате по ст. 953 ГК РК.',
          en: 'Depending on facts, potential exposure arises under CC RK Art. 232-1 and Civil Code Art. 953.',
        },
        safeAlternative: {
          kz: 'Ешқашан картаны немесе жеке кабинетті бермеңіз; хабарламаны Job Truth арқылы тексеріңіз.',
          ru: 'Никогда не передавайте карту или доступ к ЛК; проверьте объявление через «Правду о работе».',
          en: 'Never share a bank card or login; verify suspicious offers in Job Truth.',
        },
        recommendation: {
          kz: 'Job Truth модулінде карта жалдау белгілерін қайталаңыз.',
          ru: 'Изучите паттерны вербовки в модуле «Правда о работе».',
          en: 'Review card-rental recruitment red flags in Job Truth.',
        },
      },
      {
        id: 'dorm-ask-contract',
        label: {
          kz: 'Шарт сұрап көремін, бірақ картаның фотосын алдын ала жіберемін',
          ru: 'Попрошу договор, но заранее скину фото карты для «проверки»',
          en: 'Ask for a contract, but send card photos upfront for "verification"',
        },
        points: 10,
        isOptimal: false,
        consequence: {
          kz: 'Құжаттар мен карта фотосын алдын ала жіберу басқа схемаларда пайдаланылуы мүмкін.',
          ru: 'Фото карты и ваши данные уже у неизвестного лица и могут использоваться для обмана третьих лиц.',
          en: 'Sending card photos upfront exposes sensitive details before verification.',
        },
        missedFlags: {
          kz: ['Заңды жұмыс беруші алдын ала карта фотосын сұрамайды'],
          ru: ['Легальный работодатель не требует фото карты или доступ в ЛК'],
          en: ['Legitimate employers never ask for card photos or banking access'],
        },
        financialRiskSim: {
          kz: 'Деректердің таралу тәуекелі: картаны қайта шығару қажет',
          ru: 'Риск компрометации реквизитов карты (потребуется перевыпуск)',
          en: 'Card credential exposure risk requiring replacement',
        },
        legalContext: {
          kz: 'Дербес деректерді қорғау ҚР Ата Заңы (2026) 21-бабы және № 94-V Заңымен реттеледі.',
          ru: 'Защита персональных данных регулируется ст. 21 Конституции РК (2026) и Законом № 94-V.',
          en: 'Personal data protection is governed by Constitution (2026) Art. 21 and Law No. 94-V.',
        },
        safeAlternative: {
          kz: 'Бейтаныс чаттарға карта суретін жібермей, бірден бас тартыңыз.',
          ru: 'Откажитесь без отправки любых фото карты или документов.',
          en: 'Decline immediately without sharing any card or document photos.',
        },
        recommendation: {
          kz: '«Басудан бұрын» және PII қорғау ережелерін тексеріңіз.',
          ru: 'Закрепите правила защиты реквизитов в «До клика».',
          en: 'Reinforce credential hygiene in Before You Click.',
        },
      },
      {
        id: 'dorm-refuse',
        label: {
          kz: 'Бас тартамын, скриншотты сақтап, чат әкімшісіне ескертемін',
          ru: 'Категорически откажу, сохраню скриншот и предупрежу студентов в чате',
          en: 'Refuse flatly, preserve evidence, and warn peers in the dorm chat',
        },
        points: 25,
        isOptimal: true,
        consequence: {
          kz: 'Сіз өз шотыңызды және болашағыңызды толық қорғап қалдыңыз.',
          ru: 'Вы полностью защитили свои счета, стипендию и академическую репутацию.',
          en: 'You completely protected your bank accounts, stipend, and future record.',
        },
        missedFlags: {
          kz: ['Өткізіп алған белгі жоқ — барлық триггер дұрыс танылды!'],
          ru: ['Пропущенных признаков нет — манипуляция распознана вовремя!'],
          en: ['Zero missed red flags — trap recognized immediately!'],
        },
        financialRiskSim: {
          kz: '0 ₸ қаржылық шығын — шот толық қорғалған',
          ru: '0 ₸ потерь — средства и карта в полной безопасности',
          en: '0 ₸ loss — your stipend and savings remain safe',
        },
        legalContext: {
          kz: 'ҚР Ата Заңы (2026) 29 және 36-баптарына сәйкес заңды мүлік пен құқықтық тәртіп сақталды.',
          ru: 'Соблюдены ст. 29 и ст. 36 Конституции РК (2026), заслон дропперству поставлен до инцидента.',
          en: 'Aligned with Constitution (2026) Art. 29 & 36 — threat neutralized before loss.',
        },
        safeAlternative: {
          kz: 'Қосымша ретінде хабарламаны «Цифрлық дәлелдемелерге» тіркеуге болады.',
          ru: 'Дополнительно можно зафиксировать скриншот в «Цифровых доказательствах».',
          en: 'Optionally log the screenshot in Digital Evidence to help warn peers.',
        },
        recommendation: {
          kz: 'Тамаша нәтиже! Жатақхана студенттерімен осы біліммен бөлісіңіз.',
          ru: 'Отлично! Вы умеете мгновенно отсеивать предложения об аренде карт.',
          en: 'Great job — you spotted card-rental solicitation immediately.',
        },
      },
    ],
  },
  {
    id: 'sim-fake-1414',
    title: {
      kz: '2/4 · «Деканат және Банк ҚҚ» қоңырауы (1414 коды)',
      ru: '2/4 · Звонок «Деканата и СБ банка» (код 1414)',
      en: '2/4 · Fake Dean & Bank Security Call (1414 Code)',
    },
    channelBadge: 'Voice Call · +7 777...',
    prompt: {
      kz: '«Сіздің атыңызға несие рәсімделуде, 1414 SMS-кодын айтыңыз, әйтпесе шот бұғатталады, тұтқаны қоймаңыз!» деген қоңырау түсті. Не істейсіз?',
      ru: 'Звонящий представляется сотрудником СБ и деканата: «На вас берут кредит! Срочно продиктуйте код 1414 для отмены, не кладите трубку!» Ваши действия?',
      en: 'A caller claiming to be Bank Security & your Dean says: "A loan is being issued in your name! Read out your 1414 SMS code now, do not hang up!" Your move?',
    },
    choices: [
      {
        id: '1414-read-code',
        label: {
          kz: 'Қорыққаннан 1414 кодын айтып беремін',
          ru: 'Испугаюсь и продиктую SMS-код 1414 для «отмены»',
          en: 'Panic and read out the 1414 SMS code to "cancel" it',
        },
        points: 0,
        isOptimal: false,
        consequence: {
          kz: 'Оқу симуляциясы: 1414 коды арқылы жеке кабинетке немесе ЭЦҚ-ға кіріп, несие рәсімдеу қаупі туады.',
          ru: 'Учебная симуляция: код 1414 используется злоумышленником для подтверждения доступа или заявки на займ.',
          en: 'Educational simulation: the 1414 OTP grants unauthorized access or confirms loan applications.',
        },
        missedFlags: {
          kz: ['1414 кодын ешқашан айтуға болмайды', '«Тұтқаны қоймау» — психологиялық қысым'],
          ru: ['Госорганы и банки не спрашивают 1414', 'Давление «не кладите трубку» блокирует проверку'],
          en: ['Real institutions never ask for 1414 codes', '"Do not hang up" blocks independent verification'],
        },
        financialRiskSim: {
          kz: 'Рұқсатсыз несие рәсімделу тәуекелі + eGov «Стоп-кредит» шұғыл қосу қажеттілігі',
          ru: 'Риск оформления неправомерного займа и компрометации аккаунтов',
          en: 'Unauthorized loan risk & immediate need to lock accounts',
        },
        legalContext: {
          kz: 'Зиян болуы мүмкін болса, банк пен полицияға ресми арналар арқылы хабарласыңыз. «Стоп-кредит» қызметін бөлек қарастырыңыз.',
          ru: 'При подозрении на ущерб свяжитесь с банком и полицией по официальным каналам. Решение о «Стоп-кредите» принимается отдельно.',
          en: 'If you suspect harm, contact your bank and the police through official channels. Consider Stop-Credit separately.',
        },
        safeAlternative: {
          kz: 'Тұтқаны бірден өшіріп, банкке немесе деканатқа өзіңіз ресми нөмірмен қайта соғыңыз.',
          ru: 'Сразу положите трубку и перезвоните по официальному номеру банка или в деканат.',
          en: 'Hang up immediately and dial your bank or dean’s office via an official number.',
        },
        recommendation: {
          kz: 'SOS бөлімінде «1414 кодын айттым» сценарийін жаттығыңыз.',
          ru: 'Пройдите чек-лист «Сообщил 1414» в режиме SOS.',
          en: 'Review the 1414 response checklist in Emergency SOS mode.',
        },
      },
      {
        id: '1414-verify-caller-id',
        label: {
          kz: 'Нөмірі Қазақстандыкі болған соң ғана сөйлесе беремін, бірақ код айтуға күмәнданамын',
          ru: 'Проверю номер по +7 7XX и продолжу разговор, уточняя детали',
          en: 'Verify the caller ID starts with +7 7XX and keep talking to check details',
        },
        points: 10,
        isOptimal: false,
        consequence: {
          kz: 'Caller ID нөмірі оңай алмастырылуы мүмкін; ұзақ сөйлесу уақыт қысымын күшейтеді.',
          ru: 'Caller ID легко подменяется через VoIP; продолжение разговора усиливает психологическое давление.',
          en: 'Caller ID can be spoofed; staying on the line lets the scammer escalate social engineering.',
        },
        missedFlags: {
          kz: ['Нөмір форматы қоңырау шалушыны растамайды'],
          ru: ['Формат входящего номера не доказывает подлинность звонящего'],
          en: ['Phone formatting never proves caller identity'],
        },
        financialRiskSim: {
          kz: 'Орташа тәуекел: әңгіме барысында басқа деректерді айтып қою ықтималдығы бар',
          ru: 'Средний риск: в ходе диалога могут выманить другие персональные сведения',
          en: 'Moderate risk of leaking PII under prolonged urgency',
        },
        legalContext: {
          kz: 'Ұлттық Банктің Антифрод-орталығы азаматтарға тікелей қоңырау шалмайды және код сұрамайды.',
          ru: 'Антифрод-центр НБ РК никогда не звонит гражданам напрямую.',
          en: 'The NB RK Antifraud Center never calls citizens directly.',
        },
        safeAlternative: {
          kz: 'Сөйлесуді жалғастырмай, қоңырауды үзіңіз.',
          ru: 'Не продолжайте диалог с входящим номером — сбросьте вызов.',
          en: 'End the call immediately rather than debating on an incoming line.',
        },
        recommendation: {
          kz: '«Басудан бұрын» бөлімінде Caller ID спуфинг ескертуін оқыңыз.',
          ru: 'Изучите ограничения проверки номера по Caller ID в разделе «До клика».',
          en: 'Review Caller ID spoofing limitations in Before You Click.',
        },
      },
      {
        id: '1414-hangup',
        label: {
          kz: 'Тұтқаны бірден өшіремін және банктің ресми қосымшасынан өзім тексеремін',
          ru: 'Сразу положу трубку и сам проверю статус в официальном приложении банка / eGov',
          en: 'Hang up immediately and check directly inside my official bank / eGov app',
        },
        points: 25,
        isOptimal: true,
        consequence: {
          kz: 'Вишинг шабуылы сәтті тоқтатылды; 1414 коды қорғалды.',
          ru: 'Атака вишинга остановлена на первой минуте, аккаунты в безопасности.',
          en: 'Vishing attempt stopped instantly; your 1414 code and accounts stay secure.',
        },
        missedFlags: {
          kz: ['Барлық қауіп белгісі танылды!'],
          ru: ['Все манипуляции распознаны!'],
          en: ['All manipulation tactics recognized!'],
        },
        financialRiskSim: {
          kz: '0 ₸ шығын',
          ru: '0 ₸ потерь',
          en: '0 ₸ financial impact',
        },
        legalContext: {
          kz: 'ҚР Ата Заңы (2026) 21-бабына сәйкес банктік құпия мен дербес деректер сақталды.',
          ru: 'Сохранена тайна банковских операций и персональных данных (ст. 21 Конституции РК 2026).',
          en: 'Banking secrecy & personal data protected (Constitution 2026 Art. 21).',
        },
        safeAlternative: {
          kz: 'Қаласаңыз, eGov Mobile арқылы «Стоп-кредит» қосуға болады.',
          ru: 'Для дополнительной профилактики можно включить «Стоп-кредит» в eGov Mobile.',
          en: 'Optionally enable eGov Stop-Credit as preventive hygiene.',
        },
        recommendation: {
          kz: 'Өте жақсы! 1414 кодын қорғау дағдысы толық қалыптасқан.',
          ru: 'Отлично! Вы не поддаетесь на давление с кодами 1414.',
          en: 'Excellent — you resisted 1414 social-engineering pressure.',
        },
      },
    ],
  },
  {
    id: 'sim-p2p-arbitrage',
    title: {
      kz: '3/4 · «Тәуекелсіз P2P крипто-арбитраж» ұсынысы',
      ru: '3/4 · Предложение «P2P крипто-арбитраж без риска»',
      en: '3/4 · "Zero-Risk P2P Crypto Arbitrage" Offer',
    },
    channelBadge: 'Telegram · Crypto Job',
    prompt: {
      kz: 'Куратор: «Өз Bybit аккаунтыңмен біз жіберген теңгеге USDT сатып алып, көрсетілген әмиянға аудар. Әр айналымнан 5% аласың» дейді. Қай нұсқаны таңдайсыз?',
      ru: 'Куратор пишет: «Мы переводим тебе тенге от клиентов, ты покупаешь USDT со своего верифицированного Bybit и отправляешь на наш кошелек, твои 5%». Что выберете?',
      en: 'A handler offers: "We send client tenge to your card, you buy USDT via your KYC Bybit account and forward it to our wallet — you keep 5%." What do you do?',
    },
    choices: [
      {
        id: 'p2p-join',
        label: {
          kz: 'Қатысамын — бұл жай ғана валюта айырбастау сияқты көрінеді',
          ru: 'Соглашусь — выглядит как обычный крипто-обмен',
          en: 'Accept — it just sounds like ordinary currency exchange',
        },
        points: 0,
        isOptimal: false,
        consequence: {
          kz: 'Оқу симуляциясы: сіз өз KYC-аккаунтыңызбен шығу тегі белгісіз ақшаны криптоға айналдырасыз.',
          ru: 'Учебная симуляция: через ваш верифицированный KYC проходит транзит средств неизвестного происхождения с выводом в USDT.',
          en: 'Educational simulation: your verified KYC account bridges unknown bank transfers into crypto.',
        },
        missedFlags: {
          kz: ['Неліктен куратор өз шотымен сатып алмайды?', 'P2P-транзит схемасының белгісі'],
          ru: ['Почему «компания» не покупает USDT со своего счета?', 'Скрытие происхождения денег через ваше имя'],
          en: ['Why wouldn’t the company buy USDT itself?', 'Routing funds through your personal KYC'],
        },
        financialRiskSim: {
          kz: 'Биржа мен банк шоттарының шектелу тәуекелі + АК 953-бабы бойынша талап',
          ru: 'Риск блокировки банковских карт и биржи + гражданский иск по ст. 953 ГК РК',
          en: 'Risk of bank & exchange restrictions plus Art. 953 civil claims',
        },
        legalContext: {
          kz: 'ҚР ҚК 218-бабы (кірістерді заңдастыру) және ҚР АК 953-бабы (істің нақты мән-жайына байланысты).',
          ru: 'Возможные риски по ст. 218 УК РК и ст. 953 ГК РК в зависимости от обстоятельств дела.',
          en: 'Potential exposure under CC RK Art. 218 and Civil Code Art. 953 depending on facts.',
        },
        safeAlternative: {
          kz: 'Ешқашан бөтеннің тапсырмасымен өз атыңыздан P2P арқылы ақша өткізбеңіз.',
          ru: 'Никогда не проводите чужие переводы через свой личный KYC на криптобирже.',
          en: 'Never route third-party transfers through your personal exchange KYC.',
        },
        recommendation: {
          kz: '«Ақша ізі» (Trace Map) бөлімінде №3 түйінді қараңыз.',
          ru: 'Изучите узел №3 в разделе «Схема дропперства».',
          en: 'Inspect Stage #3 in the Laundering Graph.',
        },
      },
      {
        id: 'p2p-one-small',
        label: {
          kz: 'Тек 15 000 ₸ шағын сомамен тексеріп көремін',
          ru: 'Попробую один раз на маленькую сумму 15 000 ₸ для проверки',
          en: 'Test it once with a small 15,000 ₸ transfer first',
        },
        points: 5,
        isOptimal: false,
        consequence: {
          kz: 'Тіпті шағын сома да шоттағы күмәнді транзакция ізін қалдырады және сенім тудыру тәсілі ретінде қолданылады.',
          ru: 'Даже небольшой перевод оставляет след в банковском комплаенсе; мелкий тест используют для втягивания.',
          en: 'Even small test relays leave banking compliance trails and are used to hook students into larger waves.',
        },
        missedFlags: {
          kz: ['Кіші сомамен сенімге кіру — вербовка тактикасы'],
          ru: ['Мелкая «проверка» — частый прием втягивания в схему'],
          en: ['Small "trial payouts" are a classic grooming tactic'],
        },
        financialRiskSim: {
          kz: 'Комплаенс-тексеру және шотты бұғаттау тәуекелі',
          ru: 'Риск попадания карты под комплаенс-блокировку',
          en: 'Bank compliance restriction risk',
        },
        legalContext: {
          kz: 'Заң алдында соманың аз болуы транзит фактісін толық жоймайды.',
          ru: 'Небольшая сумма теста не исключает правовые риски при транзите чужих средств.',
          en: 'A small initial amount does not eliminate compliance or restitution risk.',
        },
        safeAlternative: {
          kz: 'Сынақ аударымдарға да келіспей, диалогты жабыңыз.',
          ru: 'Откажитесь даже от тестовой сделки на небольшую сумму.',
          en: 'Refuse even small trial transactions.',
        },
        recommendation: {
          kz: 'P2P-байлам мен АФМ ескертулерін «Құқықтық қалқан» бөлімінде қараңыз.',
          ru: 'Ознакомьтесь со ст. 218 УК РК в «Правовом щите».',
          en: 'Review CC RK Art. 218 in RK Legal Shield.',
        },
      },
      {
        id: 'p2p-decline',
        label: {
          kz: 'Бөтен ақшаны өткізуден бас тартамын және кураторды бұғаттаймын',
          ru: 'Отказываюсь от транзита чужих средств и блокирую куратора',
          en: 'Refuse third-party transit and block the handler immediately',
        },
        points: 25,
        isOptimal: true,
        consequence: {
          kz: 'Жеке KYC-аккаунтыңыз бен банктік беделіңіз таза сақталды.',
          ru: 'Ваш банковский и биржевой профиль полностью защищен от транзитных схем.',
          en: 'Your bank and exchange profiles remain completely clean.',
        },
        missedFlags: {
          kz: ['Өткізіп алған белгі жоқ!'],
          ru: ['Ошибок нет!'],
          en: ['Zero missed flags!'],
        },
        financialRiskSim: {
          kz: '0 ₸ шығын',
          ru: '0 ₸ потерь',
          en: '0 ₸ loss',
        },
        legalContext: {
          kz: 'ҚР Ата Заңы (2026) 36-бабына сәйкес заң талаптарын сақтадыңыз.',
          ru: 'Соблюдена ст. 36 Конституции РК (2026).',
          en: 'Aligned with Constitution (2026) Art. 36.',
        },
        safeAlternative: {
          kz: 'Қажет болса АФМ-нің 1458 ресми байланыс орталығынан кеңес алыңыз.',
          ru: 'При необходимости уточните порядок обращения через официальный контакт-центр АФМ по номеру 1458.',
          en: 'If needed, ask the AFM’s official contact centre at 1458 how to report the incident.',
        },
        recommendation: {
          kz: 'Тамаша! P2P-транзит тұзағын дәл анықтадыңыз.',
          ru: 'Отлично! Вы точно распознали схему P2P-транзита.',
          en: 'Great work spotting P2P crypto-transit traps.',
        },
      },
    ],
  },
  {
    id: 'sim-fake-internship',
    title: {
      kz: '4/4 · Жалған IT тағылымдама және сілтеме',
      ru: '4/4 · Фейковая IT-стажировка и фишинговая ссылка',
      en: '4/4 · Fake Remote Internship & Verification Link',
    },
    channelBadge: 'URL · astanahub-grant-check.info',
    prompt: {
      kz: '«Astana Hub қашықтан тағылымдама! Іріктеуден өту үшін astanahub-grant-check.info сілтемесінде жеке куәлік фотосы мен картаны тіркеу үшін 3 000 ₸ жіберіңіз» деген хат келді.',
      ru: 'Пришло письмо: «Удаленная IT-стажировка! Для зачисления перейдите на astanahub-grant-check.info, загрузите фото удостоверения и оплатите 3 000 ₸ верификацию карты». Ваши действия?',
      en: 'You get an offer: "Remote IT internship! Open astanahub-grant-check.info, upload your national ID, and pay a 3,000 ₸ card check fee." What do you do?',
    },
    choices: [
      {
        id: 'intern-pay-fee',
        label: {
          kz: 'Сілтемеге өтіп, жеке куәлік пен 3 000 ₸ жіберемін',
          ru: 'Перейду по ссылке, загружу удостоверение и оплачу 3 000 ₸',
          en: 'Open the link, upload my ID, and pay 3,000 ₸',
        },
        points: 0,
        isOptimal: false,
        consequence: {
          kz: 'Оқу симуляциясы: жалған домен арқылы жеке құжаттарыңыз бен карта деректеріңіз қолды болуы мүмкін.',
          ru: 'Учебная симуляция: lookalike-сайт собирает фото удостоверения и реквизиты карты студента.',
          en: 'Educational simulation: the lookalike domain harvests both your national ID and payment card details.',
        },
        missedFlags: {
          kz: ['Ресми домен astanahub.com емес (.info аймағы)', 'Тағылымдама үшін ақша сұралмайды'],
          ru: ['Домен astanahub-grant-check.info — подделка (.info вместо astanahub.com)', 'Легальный работодатель не берет плату за проверку карты'],
          en: ['Lookalike domain (.info instead of astanahub.com)', 'Real internships never charge card verification fees'],
        },
        financialRiskSim: {
          kz: 'Құжаттардың жариялануы + картадан қайта шешу тәуекелі',
          ru: 'Утечка удостоверения личности и скомпрометированная карта',
          en: 'Identity document exposure + compromised payment card',
        },
        legalContext: {
          kz: 'Дербес деректерді қорғау — ҚР Ата Заңы (2026) 21-бабы. SOS режимінде «Жеке құжаттарды жібердім» қадамын орындаңыз.',
          ru: 'Защита данных — ст. 21 Конституции РК (2026). Используйте сценарий «Передал документы» в SOS режиме.',
          en: 'Protected under Constitution (2026) Art. 21; follow the Personal Documents SOS checklist.',
        },
        safeAlternative: {
          kz: 'Сілтемені ашпас бұрын «Before You Click» модулінде тексеріңіз.',
          ru: 'Перед кликом проверьте URL в модуле «До клика».',
          en: 'Inspect unknown internship URLs in Before You Click first.',
        },
        recommendation: {
          kz: 'Домендерді салыстыру дағдысын «Басудан бұрын» бөлімінде жаттығыңыз.',
          ru: 'Тренируйте проверку доменов в модуле «До клика».',
          en: 'Practice domain spoofing checks in Before You Click.',
        },
      },
      {
        id: 'intern-open-only',
        label: {
          kz: 'Ақша жібермеймін, бірақ сілтемені ашып, тек пошта мен телефонды жазамын',
          ru: 'Платить не буду, но перейду по ссылке и оставлю телефон и почту',
          en: 'Skip the payment, but click the link and submit my phone and email',
        },
        points: 10,
        isOptimal: false,
        consequence: {
          kz: 'Күмәнді сілтемені ашу және байланыс қалдыру келесі вишинг қоңырауларына жол ашады.',
          ru: 'Переход и ввод контактов на фишинговой странице повышает риск целевых звонков мошенников.',
          en: 'Clicking and submitting contact info marks you as an active target for follow-up scams.',
        },
        missedFlags: {
          kz: ['Күмәнді доменді браузерде ашпау керек'],
          ru: ['Не стоит даже открывать непроверенный домен-.info под чужим брендом'],
          en: ['Do not even visit suspicious lookalike domains'],
        },
        financialRiskSim: {
          kz: 'Дербес деректердің (телефон/email) спам базасына түсу тәуекелі',
          ru: 'Утечка контактов для последующих атак',
          en: 'Contact exposure for follow-up phishing/vishing',
        },
        legalContext: {
          kz: 'Заңды тағылымдамалар ресми astanahub.com немесе enbek.kz арқылы өтеді.',
          ru: 'Проверяйте программы только на официальном сайте astanahub.com или enbek.kz.',
          en: 'Verify official programs only on astanahub.com or enbek.kz.',
        },
        safeAlternative: {
          kz: 'Сілтемені баспай-ақ ресми сайтты қолмен ашыңыз.',
          ru: 'Закройте письмо и откройте официальный сайт вручную.',
          en: 'Ignore the link and visit official portals manually.',
        },
        recommendation: {
          kz: 'Ресми домендер тізімін есте сақтаңыз (.kz / astanahub.com).',
          ru: 'Сверяйте официальные домены в «До клика».',
          en: 'Double-check official domains in Before You Click.',
        },
      },
      {
        id: 'intern-verify-before-click',
        label: {
          kz: 'Сілтемені баспаймын, «Before You Click» арқылы тексеріп, ресми сайттан қараймын',
          ru: 'Не кликаю, проверяю URL в «До клика» и смотрю вакансию на официальном сайте',
          en: 'Never click; verify the URL in Before You Click and check the official site',
        },
        points: 25,
        isOptimal: true,
        consequence: {
          kz: 'Фишинг домен сәтті бұғатталды, құжаттарыңыз бен қаржыңыз аман.',
          ru: 'Фишинг-ловушка обезврежена, документы и карта защищены.',
          en: 'Phishing domain avoided cleanly; ID documents and card remain safe.',
        },
        missedFlags: {
          kz: ['Барлық дабыл белгісі дұрыс табылды!'],
          ru: ['Все красные флаги определены!'],
          en: ['All phishing signals spotted!'],
        },
        financialRiskSim: {
          kz: '0 ₸ шығын',
          ru: '0 ₸ потерь',
          en: '0 ₸ loss',
        },
        legalContext: {
          kz: 'ҚР Ата Заңы (2026) 21 және 29-баптарына сәйкес цифрлық қауіпсіздік сақталды.',
          ru: 'Соблюдена защита данных и имущества (ст. 21, 29 Конституции РК 2026).',
          en: 'Protected personal data and property (Constitution 2026 Art. 21 & 29).',
        },
        safeAlternative: {
          kz: 'Жұмыс іздегенде БСН мен еңбек шартын талап етіңіз.',
          ru: 'При поиске работы всегда проверяйте БИН компании и трудовой договор.',
          en: 'Always verify company BIN and formal labor contracts.',
        },
        recommendation: {
          kz: 'Керемет! Сілтеме мен вакансия гигиенасы өте жоғары деңгейде.',
          ru: 'Блестяще! Вы уверенно выявляете поддельные домены и вакансии.',
          en: 'Well done — strong URL and internship verification skills.',
        },
      },
    ],
  },
];
