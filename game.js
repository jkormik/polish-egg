(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const STEP = 1 / 60;
  const LEVELS = window.POLISH_EGG_LEVELS || [];
  const SAVE_KEY = "polish-egg-progress-v1";
  const DIFFICULTY_KEY = "polish-egg-difficulty-v1";
  const mobileInteractionQuery = window.matchMedia("(pointer: coarse), (max-width: 720px)");

  let worldWidth = LEVELS[0]?.width || 1560;
  const FLOOR_Y = 232;
  const GRAVITY = 950;
  const PLAYER_SPEED = 104;
  const JUMP_SPEED = 320;
  const EGG_COOLDOWN = 1.15;
  const HUNTER_SPEED_SCALE = 0.92;

  ctx.imageSmoothingEnabled = false;

  const ui = {
    menu: document.getElementById("menu-screen"),
    levels: document.getElementById("levels-screen"),
    help: document.getElementById("help-screen"),
    hud: document.getElementById("hud"),
    pause: document.getElementById("pause-screen"),
    guess: document.getElementById("guess-screen"),
    result: document.getElementById("result-screen"),
    touch: document.getElementById("touch-controls"),
    hudLevel: document.getElementById("hud-level"),
    menuLevelNumber: document.getElementById("menu-level-number"),
    menuLevelName: document.getElementById("menu-level-name"),
    levelGrid: document.getElementById("level-grid"),
    progressLabel: document.getElementById("progress-label"),
    nextLevel: document.getElementById("next-level-button"),
    difficultyNote: document.getElementById("difficulty-note"),
    objective: document.getElementById("objective"),
    eggStatus: document.getElementById("egg-status"),
    eggProgress: document.getElementById("egg-progress"),
    speech: document.getElementById("boss-speech"),
    speechText: document.getElementById("boss-speech-text"),
    playerSpeech: document.getElementById("player-speech"),
    playerSpeechText: document.getElementById("player-speech-text"),
    dialogueLog: document.getElementById("dialogue-log"),
    dialogueEntries: document.getElementById("dialogue-log-entries"),
    breakPrompt: document.getElementById("break-prompt"),
    backendNametag: document.getElementById("backend-nametag"),
    breakDialogue: document.getElementById("break-dialogue"),
    breakSpeaker: document.getElementById("break-speaker"),
    breakText: document.getElementById("break-text"),
    toast: document.getElementById("toast"),
    sound: document.getElementById("sound-button"),
    resultEyebrow: document.getElementById("result-eyebrow"),
    resultTitle: document.getElementById("result-title"),
    resultDescription: document.getElementById("result-description"),
    statTime: document.getElementById("stat-time"),
    statEggs: document.getElementById("stat-eggs"),
    statEscapes: document.getElementById("stat-escapes")
  };

  let grounds = [];
  let ledges = [];
  let platforms = [];
  let door = { x: 1450, y: 184, w: 32, h: 48 };
  let lamp = { x: 1118, y: 108, w: 18, h: 26, taken: false };
  let playerSpawn = { x: 62, y: FLOOR_Y - 22 };
  let bossSpawn = { x: 20, y: FLOOR_Y - 19 };

  const phrases = [
    "КАК ЖЕ ТЫ ПЛОХО РАБОТАЕШЬ",
    "ПОЧЕМУ ВСЁ ТАК ПЛОХО СДЕЛАНО",
    "ТЫ ВООБЩЕ НЕ ДОСТОИН ТОГО, ЧТО ТЕБЕ ПЛАТЯТ",
    "ГДЕ ТВОЙ РЕЗУЛЬТАТ?",
    "Я ОЖИДАЛ НЕМНОГО БОЛЬШЕГО",
    "ЭТО НЕ ПОХОЖЕ НА ХОРОШУЮ РАБОТУ",
    "КТО ТЕБЯ ПРОСИЛ ТАК БЫСТРО БЕГАТЬ?",
    "НУ КАК ЖЕ ТАК, НИКОЛАС? НИ ИТОГО НЕДЕЛИ, НИ ХОТЬ КАКОЙ-ТО ИНФОРМАЦИИ",
    "ДЕНЬ ПРОШЕЛ, ВСТАЛ УШЕЛ, НИ ОТЧЕТА НИЧЕГО. ЧТО ЗА КОМПАНИЯ И КАКАЯ ЖЕ У НАС КОМАНДА?",
    "НАЧАЛЬНИКА СКАЗАЛ. МЫ СДЕЛАЛИ КАК СКАЗАЛА НАЧАЛЬНИКА?",
    "ПИШИТЕ УСПОКОЙТЕСЬ",
    "НА САЙТЕ РАК",
    "ЭТО НЕ РУССКАЯ ТРОЙКА — ЭТО КАКОЙ-ТО ТРОЯНСКИЙ КОНЬ",
    "ТАЙМ ЛЕС СДЕЛАЙ",
    "ДЕЛАЙТЕ ОДИНАКОВО",
    "ПОЧЕМУ ВЫ НУ НИКАК НЕ МОЖЕТЕ ЗАПОМНИТЬ, ЧТО РУКИ НУЖНО МЫТЬ?",
    "КТО ЭТО ВЫСТАВИЛ? Я НЕ ДАВАЛ КОМАНДУ? КТО СКАЗАЛ ВЫСТАВИТЬ НА САЙТ?",
    "НЕ ДЕЛАЙ ТАК. ОН ЧТО-ТО ПРИДУМЫВАЕТ",
    "ДЛЯ ДЕНЕГ. ДЛЯ ТОГО ЧТОБЫ У ВАС ОНИ БЫЛИ В БОЛЬШЕМ КОЛИЧЕСТВЕ",
    "РАБОТАЙТЕ, БРАТЬЯ",
    "СРЕДА УЖЕ. ПОПИЛ СДЕЛАЙ",
    "ОБНОВИТЕ ВИДЕО НА ДОРОГОЕ СТОЛБЫ",
    "ВОЗЬМИТЕ В РАБОТУ РУБИКУ",
    "ПРОДАЖИ ПОДАЮТ. НУЖНО РАБОТАТЬ УСЕРДНЕЕ. ПРОЯВЛЯТЬ ИНФИНИТИВУ. ВЫХОДИТЬ С ПРЕЛОЖЕНИЕМ",
    "МУДАЛИ КОНЧИЛИСЬ",
    "ГОВНИШЕ НА САЙТЕ ВЕЗДЕ РАЗВЕДИ",
    "КАРИНКА СТРАШНАЯ ПРОШУ ЗАМЕНИТЬ",
    "ДОБАВЬТЕ СБОРКУ ЖЕНЩИН",
    "КАРИНКУ ЗАМЕНИ. ЕСТЬ ТИМАТИ У НАС. ПУСТЬ БУДЕТ ФОТО ПЕРЕД ЗАПУСКОМ ВИДЕО",
    "РАСКРОЙТЕ СРАЗУ ЕСЛИ ОДИН ПРОВОКАТОР",
    "ЧТО ПОПРАВИОЛИ",
    "ПОКАЖИ ТЕСТО НА ТЕЛЕФОНЕ",
    "НА ОДНОМ УРОВНЕ",
    "ОБНОВЛЯЙТЕ",
    "СЕГОДНЯ. ПЕРЕД ВЫХОДНЫМИ ВСЕ. У МЕНЯ СВОИХ ДЕЛ МНОГО",
    "ИЗВИНИТЕ ПОЖАЛУЙСТА ВОТ…",
    "ОТЛИЧНО. ТУК ХОРОШО",
    "СДЕЛАЙТЕ ПОДРУБРИКИ",
    "ДЕЛАЙТЕ ОПЕРАТИВНО. ВАС 4 ЧЕЛОВЕКА!",
    "ДЕЛИТЕ ЗАДАЧИ. В 4 РУКИ РАБОТАЦАЕТЕ",
    "ВЫШЛИ ПРИМЕР ВЫШЕ ЕСЛИ УЖЕ ПОУХАЖИВАЛ",
    "ВОТ ДУБАЙСКИЙ САЙТ РАЗМЕСТИТЕ НА ГЛАВНОЙ СТРАНИЦЕ RUSSIAN ДУБОВИК. ТУДА ЛЮДИ ЗАХОДИЛИ СМОТРЕЛИ ЧТО",
    "ВИЛИ НА САЙТ ПРОВЕРЬТЕ, ЧТОБЫ ADIDAS БЫЛО НА САЙТЕ. БЫЛА — СКИНЬТЕ СКРИН. СКРИН…",
    "ОСТАВЬТЕ КУКЛЕ ЛАМП КУКЛЕ БЛЯДЬ НУ КАК-ТО ТАК",
    "ДА ОЧЕНЬ ХОРОШО ЛАЗЕР ВЛАДИМИРОВИЧ НАГРАЖДАЕТ НИКОЛАЙ ИВАНЫЧА ШУМАКОВА",
    "ЭТОГО ВОДА РУБКА УВИДИМСЯ КРАСНЕНЬКИЙ ПЕРВЫЙ СЕРЕНЬКИЙ ВТОРОЙ",
    "САША СМОТРИ ВОТ ЭТИ ВОТ ЛИТЕРАТУРНЫЕ РЕШЕНИЯ Я ТЕБЯ ПРОСИЛ ДА УДАЛИТЬ",
    "И ТОЖЕ ДОБАВЬТЕ БУДУТ ЭТИ ЛАНДШАФТНЫЕ СКУЛЬПТУРЫ. ЛАНДШАФТ ФИЗКУЛЬТУРА. ДВА БАНЯ ЁЛКА И ОЛЕНЬ КОТОРЫЙ СТЕКЛЯННЫЙ МАЛЫШ"
  ];

  const internPhrases = [
    "КУДА ЖЕ ТЫ БЕЖИШЬ, ДРУЖОЧЕК? Я ПЫТАЮСЬ ДОГНАТЬ ТЕБЯ, ЧТОБЫ ПОВЫСИТЬ ТЕБЕ ЗАРПЛАТУ",
    "ВОТ ДО ТЕБЯ РАБОТАЛ ТАКОЙ-ТО. ОН ВООБЩЕ РЕДИСКОЙ БЫЛ И МНЕ НЕ НРАВИЛСЯ",
    "ОН ПЫТАЛСЯ МЕНЯ ОТРАВИТЬ ПУРГЕНОМ",
    "ТЫ МОЙ ЛУЧШИЙ СОТРУДНИК. Я ДАЖЕ ПОЧТИ НЕ ШУЧУ",
    "РАБОТАЙ СПОКОЙНО. ПОВЫШЕНИЕ УЖЕ В МОИХ МЫСЛЯХ",
    "Я ВИЖУ В ТЕБЕ БОЛЬШОЙ ПОТЕНЦИАЛ. ОСОБЕННО КОГДА ТЫ НЕ УБЕГАЕШЬ",
    "ЕЩЁ НЕМНОГО — И Я НАПИШУ ТЕБЕ ХОРОШИЙ ОТЗЫВ",
    "ЗАРПЛАТА ЛЮБИТ ТЕРПЕЛИВЫХ. ПОСТОЙ РЯДОМ СО МНОЙ",
    "ТЫ НУЖЕН КОМПАНИИ. И СВЕТИЛЬНИК ТЕБЕ ОЧЕНЬ ИДЁТ",
    "ДО ТЕБЯ РАБОТАЛ ОДИН СПЕЦИАЛИСТ. ДАЖЕ ЯЙЦА КИДАТЬ НЕ УМЕЛ",
    "ПРЕЖНИЙ СОТРУДНИК БЫЛ СЛАБЫМ. ТЫ ХОРОШИЙ. ПОЧТИ УВЕРЕН",
    "ПОВЫШУ ТЕБЕ ЗАРПЛАТУ, КОГДА МЫ ОБА ВЫДОХНЕМ",
    "У МЕНЯ ДЛЯ ТЕБЯ ПОВЫШЕНИЕ. ТОЛЬКО ДАЙ СЕБЯ ПОЙМАТЬ",
    "ТЫ ДЕЛАЕШЬ БОЛЬШОЙ ВКЛАД. Я ОБЯЗАТЕЛЬНО СКАЖУ ОБ ЭТОМ НА СОВЕЩАНИИ",
    "НЕ БОЙСЯ МЕНЯ. Я ТОЛЬКО ХОЧУ ОБСУДИТЬ ТВОЙ КАРЬЕРНЫЙ РОСТ",
    "ПРЕЖНИЙ РАБОТНИК БЫЛ РЕДИСКОЙ. ТЫ НАМНОГО ЛУЧШЕ, ХОТЬ И БЕГАЕШЬ СТРАННО"
  ];

  const DIFFICULTIES = [
    {
      id: "intern",
      name: "СТАЖЕР",
      timeScale: 0.7,
      idlePhrase: null,
      note: "Скорость ниже на 30%. Только поддержка, повышения и странные прежние работники."
    },
    {
      id: "medium",
      name: "СРЕДНЕНЬКИЙ",
      timeScale: 0.85,
      idlePhrase: "ЧЕГО ВАМ ОТ МЕНЯ НАДО ВООБЩЕ?",
      note: "Скорость ниже на 15%. Мотивация перемешана с классическими подколами."
    },
    {
      id: "brass",
      name: "100% ЛАТУНЬ",
      timeScale: 1,
      idlePhrase: "ЧЕ, КАРАПУЗ, ДОПРЫГНУТЬ НЕ МОЖЕШЬ?",
      note: "Исходная скорость. Все подколы ультрабосса на месте."
    }
  ];

  const HUNTER_INFO = {
    designer: {
      name: "ДИЗАЙНЕР",
      phrases: [
        "МНЕ УЛЬТРАБОСС ПОСТАВИЛ ЗАДАЧУ. Я НЕ МОГУ ЕЁ НЕ ВЫПОЛНИТЬ. ПОМОГИ",
        "Я ПРОСТО ДЕЛАЮ МАКЕТ. ПОЙМАТЬ ТЕБЯ — ЭТО УЖЕ ВТОРАЯ СТРАНИЦА МАКЕТА",
        "ДАЙ СЕБЯ ПОЙМАТЬ. МНЕ НУЖНО ЗАКРЫТЬ ЗАДАЧУ",
        "ПОМОГИ. Я НЕ ХОЧУ ДЕЛАТЬ ТРЕТЬЮ ВЕРСИЮ ПОГОНИ",
        "У МЕНЯ ДЕДЛАЙН. И ТЫ В НЁМ ОТМЕЧЕН КРАСНЫМ"
      ]
    },
    logistic: {
      name: "ЛОГИСТ",
      phrases: [
        "МНЕ УЛЬТРАБОСС ПОСТАВИЛ ЗАДАЧУ. Я НЕ МОГУ ЕЁ НЕ ВЫПОЛНИТЬ. ПОМОГИ",
        "ТЫ СЛОМАЛ ЦЕПОЧКУ ПОСТАВКИ. ОСТАНОВИСЬ",
        "Я ВЕДУ ТЕБЯ КАК ГРУЗ. У ТЕБЯ ДАЖЕ НЕТ ТРЕК-НОМЕРА",
        "ПОМОГИ МНЕ ДОСТАВИТЬ ТЕБЯ УЛЬТРАБОССУ ВОВРЕМЯ",
        "СВЕТИЛЬНИК НЕ ПРОШЁЛ ТАМОЖНЮ"
      ]
    }
  };

  let breakWorldWidth = 800;
  const BREAK_GROUND_Y = 232;
  const BREAK_DIALOGUE = [
    { speaker: "ТЫ", text: "Да, и чего мне с этим светильником теперь делать?" },
    { speaker: "БЭКЕНДЕР", text: "Моё предположение. Нет ни каких параллельных реальностей. Все эти серии — это цикл бесконечного нарциссического бреда Рика Санчеса." },
    { speaker: "БЭКЕНДЕР", text: "Рик в коме после того, как из-за его эксперимента в гараже погибла его жена. Нет ни какого Морти, не Бет и Самер, ни Джери. Только проекции его субличностей." },
    { speaker: "БЭКЕНДЕР", text: "И в каждой серии он создаёт новую бредовую реальность, в которой он строить проекции и обыгрывает самооправдывающие и отвлекающие от реальной реальности сценки." },
    { speaker: "БЭКЕНДЕР", text: "Поэтому в каждой серии Рик как бы заново в белом халате. И вот прокол с собаками: для него это третьестепенная деталь, и он просто забыл про неё." },
    { speaker: "БЭКЕНДЕР", text: "В принципе нет ни каких параллельных реальностей, как и нет ни каких лазеров из рук и «самогоумного человека во вселенной»." },
    { speaker: "БЭКЕНДЕР", text: "Это просто спятивший мозг Рика зациклился. А Рик в виде овоща находится в психушке и непрерывно бредит, чтобы не чувствовать вины." },
    { speaker: "БЭКЕНДЕР", text: "Он серет под себя и бормочет что-то типа «Вабба-лабба-даб-даб». И начиная с 3 сезона с Риком начинает работать психолог. Рик потихоньку начинает восстанавливаться." },
    { speaker: "ТЫ", text: "Даааа, понятно." }
  ];

  const KIROV_DIALOGUE = [
    { speaker: "ТЫ", text: "Зачем ты мне все это рассказываешь?" },
    { speaker: "БЭКЕНДЕР", text: "Один актер вложил 30 миллионов долларов из собственных средств в историю Христа, и фильм собрал 610 миллионов долларов. Его состояние достигло примерно 850 миллионов долларов." },
    { speaker: "БЭКЕНДЕР", text: "Затем его жена, с которой он прожил 31 год, забрала 425 миллионов долларов — половину всего, — потому что не было брачного договора." },
    { speaker: "БЭКЕНДЕР", text: "Его подруге предлагали 15 миллионов долларов, чтобы она сохранила их записи в секрете. Записи утекли, и она в итоге получила 250 тысяч долларов." },
    { speaker: "БЭКЕНДЕР", text: "Она потеряла последние 500 тысяч долларов за то, что выступила в шоу. Сиквел выходит в мае 2027 года." },
    { speaker: "БЭКЕНДЕР", text: "Актер рассказал, как пабовская драка принесла ему «Безумного...», а затем подтверждает сиквел к фильму за 610 миллионов долларов." },
    { speaker: "БЭКЕНДЕР", text: "Он женился в 1980 году. У них было 7 детей." },
    { speaker: "БЭКЕНДЕР", text: "2004. Ни одна студия не хочет фильм о Иисусе, снятую на арамейском и латыни. Его собственная компания платит 30 миллионов долларов. Фильм собирает 610 миллионов долларов по всему миру." },
    { speaker: "БЭКЕНДЕР", text: "28 июля 2006. Его арестовывают за вождение в нетрезвом виде, и он делает антисемитские замечания офицеру. Он публично извиняется. В том же году он и она разъезжаются." },
    { speaker: "БЭКЕНДЕР", text: "2009. Она подает на развод. В октябре его подруга, российская певица, рожает ему дочь." },
    { speaker: "БЭКЕНДЕР", text: "2010. Записи, где он беснуется на нее, утекают в сеть. Его агентство рвет с ним контракт." },
    { speaker: "БЭКЕНДЕР", text: "Декабрь 2011. Развод завершен. Первая, по сообщениям, получает 425 миллионов долларов и половину его доходов от фильмов на всю жизнь. На тот момент это называют самым крупным разводом знаменитостей в истории Голливуда." },
    { speaker: "БЭКЕНДЕР", text: "Сделка со второй, по слухам, стоила 15 миллионов долларов, если записи останутся в тайне. После утечки она сократилась до 750 тысяч долларов. Он заплатил 250 тысяч долларов. Затем она появилась у Говарда, и суд постановил, что он не должен ей остальные 500 тысяч долларов." },
    { speaker: "БЭКЕНДЕР", text: "2016. Он снимает другой фильм. 6 номинаций на «Оскар»." },
    { speaker: "БЭКЕНДЕР", text: "610 миллионов долларов от одного фильма. 425 миллионов долларов жене. 250 тысяч долларов женщине с записями." },
    { speaker: "БЭКЕНДЕР", text: "Заплатил ли актер за свои собственные слова, или они просто ждали, пока он снова принесет им деньги?" },
    { speaker: "ТЫ", text: "Да уж, все это слишком сложно." }
  ];

  const OFFICE_DIALOGUE = [
    { speaker: "ЗАГАДОЧНЫЙ РУКОВОДИТЕЛЬ", text: "Мой товарищ. Он в 90-ых был в банде местного Прокопа бойцом убийцей. Он увозил людей в лес на верёвке и закапывал их там, за что и отсидел 15 лет. И вот вышел." },
    { speaker: "ТЫ", text: "Так?" },
    { speaker: "ЗАГАДОЧНЫЙ РУКОВОДИТЕЛЬ", text: "В 2021 году приехал в МСК по делам и жил у меня неделю." },
    { speaker: "ТЫ", text: "От меня что требуется?" },
    { speaker: "ЗАГАДОЧНЫЙ РУКОВОДИТЕЛЬ", text: "Так вот я вам официально заявляю, что сознание этого человека сейчас на уровне 16–18 лет. Раньше было ещё меньше." },
    { speaker: "ЗАГАДОЧНЫЙ РУКОВОДИТЕЛЬ", text: "Если с ним обращаться по-человечески, то он ведётся себя как обычный подросток." },
    { speaker: "ТЫ", text: "Ну и не общайся с ним." },
    { speaker: "ЗАГАДОЧНЫЙ РУКОВОДИТЕЛЬ", text: "Может кто помнит мой прикид в 2021 году?" },
    { speaker: "ЗАГАДОЧНЫЙ РУКОВОДИТЕЛЬ", text: "Тут я его нарядил во свои шмотки, и мы гуляли с ним по Москве." },
    { speaker: "ЗАГАДОЧНЫЙ РУКОВОДИТЕЛЬ", text: "Для него это настолько сильное событие в жизни, что он до сих пор держит эту фотографию своей аватаркой в ВК." },
    { speaker: "ЗАГАДОЧНЫЙ РУКОВОДИТЕЛЬ", text: "Он буквально не умеет жить сам, и ему нужна помощь взрослых людей." },
    { speaker: "ЗАГАДОЧНЫЙ РУКОВОДИТЕЛЬ", text: "А если этим взрослыми становятся какие-то черти, типа Коломойского или нашего Прокопа, то они будут творить что угодно." },
    { speaker: "ТЫ", text: "Ладно, я пошел, все равно ничего не понимаю." }
  ];

  const BREAK_SCENES = {
    park: {
      id: "park",
      title: "ПЕРЕРЫВ / ПАРК",
      characterName: "БЭКЕНДЕР",
      width: 800,
      backendX: 640,
      nextLevel: 1,
      prop: "cigarette",
      dialogue: BREAK_DIALOGUE
    },
    kirov: {
      id: "kirov",
      title: "КИРОВ / НАБЕРЕЖНАЯ",
      characterName: "БЭКЕНДЕР",
      width: 920,
      backendX: 750,
      nextLevel: 4,
      prop: "bottle",
      dialogue: KIROV_DIALOGUE
    },
    office: {
      id: "office",
      title: "ОФИС / ТЕННИС",
      characterName: "ЗАГАДОЧНЫЙ РУКОВОДИТЕЛЬ",
      width: 820,
      backendX: 650,
      nextLevel: 11,
      prop: "racket",
      dialogue: OFFICE_DIALOGUE
    }
  };

  const input = {
    left: false,
    right: false,
    jump: false,
    jumpBuffer: 0,
    throwQueued: false
  };

  const stars = [];
  const skyline = [];
  let seed = 1977;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 55; i += 1) {
    stars.push({ x: random() * (WIDTH + 180), y: 12 + random() * 125, bright: random() > 0.68 });
  }

  for (let x = -30; x < 900;) {
    const w = 28 + Math.floor(random() * 48);
    skyline.push({ x, w, h: 35 + Math.floor(random() * 85), antenna: random() > 0.65 });
    x += w + 5 + Math.floor(random() * 10);
  }

  let mode = "menu";
  let unlockedLevel = loadProgress();
  let selectedLevel = unlockedLevel;
  let currentLevel = selectedLevel;
  let currentDifficulty = loadDifficulty();
  let player;
  let boss;
  let hunters = [];
  let caughtBy = null;
  let eggs = [];
  let particles = [];
  let camera = { x: 0 };
  let elapsed = 0;
  let eggCooldown = 0;
  let shake = 0;
  let lastTime = performance.now();
  let accumulator = 0;
  let correctMessenger = "telegram";
  let speechCountdown = 0;
  let speechVisible = 0;
  let speechSource = null;
  let lastPhrase = "";
  let idleTime = 0;
  let idleAnnounced = false;
  let idleShouting = false;
  let idleWriteLogged = false;
  let writeCountdown = 0;
  let playerSpeechVisible = 0;
  let bossIsWriting = false;
  let toastVisible = 0;
  let doorHintCooldown = 0;
  let muted = false;
  let audioContext = null;
  let stats = { throws: 0, escapes: 0 };
  let breakPlayer = null;
  let backend = null;
  let breakScene = BREAK_SCENES.park;
  let thrownObject = null;
  let breakDialogueIndex = 0;
  let breakEndTimer = 0;
  let breakPromptTimer = 0;
  let breakTime = 0;

  function loadProgress() {
    try {
      const saved = Number(localStorage.getItem(SAVE_KEY));
      if (Number.isInteger(saved) && saved >= 0) {
        return Math.min(saved, LEVELS.length - 1);
      }
    } catch (_) {
      // The game still works when browser storage is unavailable.
    }
    return 0;
  }

  function loadDifficulty() {
    try {
      const stored = localStorage.getItem(DIFFICULTY_KEY);
      if (stored !== null) {
        const saved = Number(stored);
        if (Number.isInteger(saved) && saved >= 0 && saved < DIFFICULTIES.length) return saved;
      }
    } catch (_) {
      // Use the original difficulty when browser storage is unavailable.
    }
    return 2;
  }

  function setDifficulty(index) {
    currentDifficulty = clamp(index, 0, DIFFICULTIES.length - 1);
    const difficulty = DIFFICULTIES[currentDifficulty];
    ui.difficultyNote.textContent = difficulty.note;
    document.querySelectorAll("[data-difficulty]").forEach((button) => {
      const active = Number(button.dataset.difficulty) === currentDifficulty;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    try {
      localStorage.setItem(DIFFICULTY_KEY, String(currentDifficulty));
    } catch (_) {
      // Keep the selected difficulty for the current session.
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, String(unlockedLevel));
    } catch (_) {
      // Progress remains available for the current session.
    }
  }

  function buildLevel(index) {
    const definition = LEVELS[index];
    if (!definition) return;

    worldWidth = definition.width;
    grounds = [];
    let cursor = -40;

    for (const gap of definition.gaps) {
      grounds.push({ x: cursor, y: FLOOR_Y, w: gap[0] - cursor, h: 60, ground: true });
      cursor = gap[1];
    }
    grounds.push({ x: cursor, y: FLOOR_Y, w: worldWidth + 40 - cursor, h: 60, ground: true });

    ledges = definition.ledges.map(([x, y, w]) => ({ x, y, w, h: 8 }));
    platforms = [...grounds, ...ledges];

    const lampPlatform = ledges[definition.lampPlatform];
    const lampOffset = definition.lampOffset ?? (lampPlatform.w / 2 - 9);
    lamp = {
      x: Math.round(lampPlatform.x + lampOffset),
      y: lampPlatform.y - 26,
      w: 18,
      h: 26,
      taken: false
    };

    const exitPlatform = definition.doorPlatform === undefined ? null : ledges[definition.doorPlatform];
    door = {
      x: exitPlatform
        ? Math.round(exitPlatform.x + (definition.doorOffset ?? (exitPlatform.w - 32) / 2))
        : definition.doorX ?? worldWidth - 110,
      y: exitPlatform ? exitPlatform.y - 48 : FLOOR_Y - 48,
      w: 32,
      h: 48
    };

    const startPlatform = definition.spawnPlatform === undefined ? null : ledges[definition.spawnPlatform];
    playerSpawn = {
      x: definition.spawn ?? (startPlatform ? startPlatform.x + 20 : 62),
      y: startPlatform ? startPlatform.y - 22 : FLOOR_Y - 22
    };

    const bossPlatform = definition.bossPlatform === undefined ? null : ledges[definition.bossPlatform];
    bossSpawn = {
      x: definition.bossX ?? (bossPlatform ? bossPlatform.x + 8 : 20),
      y: bossPlatform ? bossPlatform.y - 19 : FLOOR_Y - 19
    };
  }

  function makePlayer() {
    return {
      x: playerSpawn.x,
      y: playerSpawn.y,
      w: 12,
      h: 22,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: true,
      coyote: 0.1,
      surface: null,
      invulnerable: 0,
      hasLamp: false
    };
  }

  function makeBoss() {
    return {
      x: bossSpawn.x,
      y: bossSpawn.y,
      w: 12,
      h: 19,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: true,
      coyote: 0,
      stun: 0,
      shock: 0,
      fallen: 0,
      surface: null,
      routeStart: null,
      routeGoal: null,
      routeTimer: 0,
      nextPlatform: null,
      jumpTimer: 0,
      jumpChosen: false,
      jumpIntent: false,
      role: "boss",
      speechCountdown: 0,
      phraseIndex: 0
    };
  }

  function makeHunter(role) {
    const hunter = makeBoss();
    hunter.role = role;
    hunter.x = clamp(bossSpawn.x - (role === "designer" ? 32 : 64), 0, worldWidth - hunter.w);
    const spawnPlatformIndex = LEVELS[currentLevel]?.bossPlatform;
    if (spawnPlatformIndex !== undefined) {
      const platform = ledges[spawnPlatformIndex];
      hunter.x = clamp(hunter.x, platform.x, platform.x + platform.w - hunter.w);
    }
    hunter.speechCountdown = role === "designer" ? 3.2 : 5.1;
    return hunter;
  }

  function randomizeHunterSpawns() {
    const minimumDistance = Math.min(360, Math.max(220, Math.round(worldWidth * 0.18)));
    const usedPositions = [];

    for (const hunter of hunters) {
      const candidates = [];
      for (const platform of platforms) {
        const minX = Math.max(0, Math.ceil(platform.x + 4));
        const maxX = Math.min(worldWidth - hunter.w - 4, Math.floor(platform.x + platform.w - hunter.w - 4));
        for (let x = minX; x <= maxX; x += 16) {
          candidates.push({ x, y: platform.y - hunter.h });
        }
      }

      const farCandidates = candidates.filter((candidate) =>
        Math.abs(candidate.x - playerSpawn.x) >= minimumDistance &&
        Math.abs(candidate.x - lamp.x) > 30 &&
        Math.abs(candidate.x - door.x) > 35
      );
      const separatedCandidates = farCandidates.filter((candidate) =>
        usedPositions.every((used) => Math.abs(candidate.x - used.x) >= 42)
      );
      const pool = separatedCandidates.length > 0 ? separatedCandidates : farCandidates;
      const chosen = pool[Math.floor(Math.random() * pool.length)] || {
        x: playerSpawn.x < worldWidth / 2 ? worldWidth - 60 : 20,
        y: FLOOR_Y - hunter.h
      };

      hunter.x = chosen.x;
      hunter.y = chosen.y;
      hunter.vx = 0;
      hunter.vy = 0;
      hunter.grounded = true;
      usedPositions.push(chosen);
    }
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function approach(value, target, amount) {
    if (value < target) return Math.min(value + amount, target);
    if (value > target) return Math.max(value - amount, target);
    return target;
  }

  function overlaps(a, b, inset = 0) {
    return a.x + inset < b.x + b.w &&
      a.x + a.w - inset > b.x &&
      a.y + inset < b.y + b.h &&
      a.y + a.h - inset > b.y;
  }

  function clearInput() {
    input.left = false;
    input.right = false;
    input.jump = false;
    input.jumpBuffer = 0;
    input.throwQueued = false;
    document.querySelectorAll(".touch-controls button").forEach((button) => {
      button.classList.remove("is-pressed");
    });
  }

  function hideScreens() {
    ui.menu.hidden = true;
    ui.levels.hidden = true;
    ui.help.hidden = true;
    ui.pause.hidden = true;
    ui.guess.hidden = true;
    ui.result.hidden = true;
    ui.breakDialogue.hidden = true;
    ui.breakPrompt.hidden = true;
    ui.backendNametag.hidden = true;
  }

  function updateMenuLevel() {
    const definition = LEVELS[selectedLevel];
    if (!definition) return;
    ui.menuLevelNumber.textContent = String(selectedLevel + 1).padStart(2, "0");
    ui.menuLevelName.textContent = definition.name;
  }

  function renderLevelGrid() {
    ui.levelGrid.replaceChildren();
    ui.progressLabel.textContent = `${String(unlockedLevel + 1).padStart(2, "0")} / ${String(LEVELS.length).padStart(2, "0")}`;

    LEVELS.forEach((definition, index) => {
      const locked = index > unlockedLevel;
      const button = document.createElement("button");
      const number = document.createElement("b");
      const name = document.createElement("span");
      const status = document.createElement("small");

      button.type = "button";
      button.className = "level-card";
      button.disabled = locked;
      button.classList.toggle("is-current", index === selectedLevel);
      button.setAttribute("aria-label", `Уровень ${index + 1}: ${definition.name}. ${locked ? "Закрыт" : "Открыт"}`);
      number.textContent = String(index + 1).padStart(2, "0");
      name.textContent = definition.name;
      status.textContent = locked ? "ЗАКРЫТ" : "ОТКРЫТ";
      button.append(number, name, status);

      if (!locked) {
        button.addEventListener("click", () => {
          selectedLevel = index;
          startGame(index);
        });
      }
      ui.levelGrid.append(button);
    });
  }

  function showLevels() {
    mode = "levels";
    hideScreens();
    renderLevelGrid();
    ui.levels.hidden = false;
    ui.hud.hidden = true;
    ui.dialogueLog.hidden = true;
    ui.touch.hidden = true;
    ui.speech.hidden = true;
    ui.playerSpeech.hidden = true;
    ui.toast.hidden = true;
    clearInput();
  }

  function showMenu() {
    mode = "menu";
    hideScreens();
    updateMenuLevel();
    ui.menu.hidden = false;
    ui.hud.hidden = true;
    ui.dialogueLog.hidden = true;
    ui.touch.hidden = true;
    ui.speech.hidden = true;
    ui.playerSpeech.hidden = true;
    ui.toast.hidden = true;
    clearInput();
  }

  function showHelp() {
    mode = "help";
    hideScreens();
    ui.help.hidden = false;
    clearInput();
  }

  function resetLevel() {
    player = makePlayer();
    boss = makeBoss();
    hunters = [boss];
    if (currentLevel >= 9) hunters.push(makeHunter("designer"));
    if (currentLevel >= 14) hunters.push(makeHunter("logistic"));
    randomizeHunterSpawns();
    caughtBy = null;
    eggs = [];
    particles = [];
    camera.x = clamp(playerSpawn.x - WIDTH * 0.4, 0, worldWidth - WIDTH);
    elapsed = 0;
    eggCooldown = 0;
    shake = 0;
    lamp.taken = false;
    stats = { throws: 0, escapes: 0 };
    speechCountdown = 2.2;
    speechVisible = 0;
    speechSource = null;
    lastPhrase = "";
    idleTime = 0;
    idleAnnounced = false;
    idleShouting = false;
    idleWriteLogged = false;
    writeCountdown = 0;
    playerSpeechVisible = 0;
    bossIsWriting = false;
    toastVisible = 0;
    doorHintCooldown = 0;
    clearInput();
    ui.dialogueEntries.replaceChildren();
    updateHud();
  }

  function startGame(levelIndex = selectedLevel) {
    const requested = Number.isInteger(levelIndex) ? levelIndex : selectedLevel;
    currentLevel = clamp(requested, 0, unlockedLevel);
    selectedLevel = currentLevel;
    ensureAudio();
    buildLevel(currentLevel);
    resetLevel();
    hideScreens();
    setTouchMode("gameplay");
    mode = "playing";
    ui.hud.hidden = false;
    ui.dialogueLog.hidden = false;
    ui.touch.hidden = false;
    ui.speech.hidden = true;
    ui.playerSpeech.hidden = true;
    const arrivalWarning = currentLevel === 9
      ? "ДИЗАЙНЕР ПОДКЛЮЧИЛАСЬ К ПОГОНЕ. ТЕПЕРЬ ИХ ДВОЕ."
      : currentLevel === 14
        ? "ЛОГИСТ ПОДКЛЮЧИЛСЯ К ПОГОНЕ. ТЕПЕРЬ ИХ ТРОЕ."
        : "НАЙДИ СВЕТИЛЬНИК. НЕ ДАЙ ПОГОНЕ СЕБЯ ПОЙМАТЬ.";
    showToast(arrivalWarning, 3.2);
    playSound("start");
  }

  function pauseGame() {
    if (mode !== "playing") return;
    mode = "paused";
    clearInput();
    ui.pause.hidden = false;
    ui.touch.hidden = true;
    ui.toast.hidden = true;
  }

  function resumeGame() {
    if (mode !== "paused") return;
    mode = "playing";
    ui.pause.hidden = true;
    ui.touch.hidden = false;
  }

  function showToast(text, duration = 2) {
    ui.toast.textContent = text;
    if (mobileInteractionQuery.matches) {
      addDialogueEntry("ИГРА", text);
      ui.dialogueLog.hidden = false;
      ui.toast.hidden = true;
      toastVisible = 0;
      return;
    }
    ui.toast.hidden = false;
    toastVisible = duration;
  }

  function addDialogueEntry(speaker, text) {
    const entry = document.createElement("div");
    const author = document.createElement("b");
    const message = document.createElement("span");
    entry.className = "dialogue-entry";
    entry.dataset.speaker = speaker === "ТЫ" ? "player" : speaker === "ИГРА" ? "system" : "boss";
    author.textContent = `${speaker}:`;
    message.textContent = text;
    entry.append(author, message);

    const mobile = mobileInteractionQuery.matches;
    if (mobile) ui.dialogueEntries.prepend(entry);
    else ui.dialogueEntries.append(entry);

    const entryLimit = mobile ? 6 : 4;
    while (ui.dialogueEntries.children.length > entryLimit) {
      if (mobile) ui.dialogueEntries.lastElementChild.remove();
      else ui.dialogueEntries.firstElementChild.remove();
    }
    ui.dialogueEntries.scrollTop = mobile ? 0 : ui.dialogueEntries.scrollHeight;
  }

  function showBossPhrase(text, duration = 3.8, isWrite = false) {
    const shouldLog = !isWrite || !idleWriteLogged;
    speechSource = boss;
    ui.speech.querySelector("b").textContent = "УЛЬТРАБОСС";
    ui.speechText.textContent = text;
    ui.speech.classList.toggle("is-long", text.length > 85);
    ui.speech.hidden = false;
    bossIsWriting = isWrite;
    speechVisible = Math.max(duration, Math.min(7, text.length * 0.045));
    if (shouldLog) addDialogueEntry("УЛЬТРАБОСС", isWrite ? "ПИШИ..." : text);
    if (isWrite) idleWriteLogged = true;
  }

  function showExtraHunterPhrase(hunter) {
    const info = HUNTER_INFO[hunter.role];
    const text = info.phrases[hunter.phraseIndex];
    hunter.phraseIndex = (hunter.phraseIndex + 1) % info.phrases.length;
    speechSource = hunter;
    bossIsWriting = false;
    ui.speech.querySelector("b").textContent = info.name;
    ui.speechText.textContent = text;
    ui.speech.classList.toggle("is-long", text.length > 85);
    ui.speech.hidden = false;
    speechVisible = Math.max(3.5, Math.min(6, text.length * 0.04));
    addDialogueEntry(info.name, text);

    for (const other of hunters.slice(1)) {
      if (other !== hunter) other.speechCountdown = Math.max(other.speechCountdown, 4);
    }
  }

  function showPlayerPhrase(text, duration = 3.4) {
    ui.playerSpeechText.textContent = text;
    ui.playerSpeech.hidden = false;
    playerSpeechVisible = duration;
    addDialogueEntry("ТЫ", text);
  }

  function chooseBossPhrase() {
    const difficultyId = DIFFICULTIES[currentDifficulty].id;
    const pool = difficultyId === "intern"
      ? internPhrases
      : difficultyId === "medium" && Math.random() < 0.5
        ? internPhrases
        : phrases;
    let index = Math.floor(Math.random() * pool.length);
    let phrase = pool[index];
    if (phrase === lastPhrase) {
      index = (index + 1) % pool.length;
      phrase = pool[index];
    }
    lastPhrase = phrase;
    showBossPhrase(phrase);
  }

  function getLampReaction() {
    const difficultyId = DIFFICULTIES[currentDifficulty].id;
    if (difficultyId === "intern") {
      return "ТЫ УЖЕ НЕСЁШЬ СВЕТИЛЬНИК? МОЛОДЕЦ. Я КАК РАЗ ХОТЕЛ ПОВЫСИТЬ ТЕБЕ ЗАРПЛАТУ";
    }
    if (difficultyId === "medium" && Math.random() < 0.5) return internPhrases[0];
    return "КУДА ТЫ НЕСЁШЬ КОРПОРАТИВНЫЙ СВЕТИЛЬНИК?";
  }

  function updateHud() {
    if (!player) return;
    ui.hudLevel.textContent = `${String(currentLevel + 1).padStart(2, "0")} / ${LEVELS[currentLevel].name} · ${DIFFICULTIES[currentDifficulty].name}`;
    const exitIsBehind = door.x < lamp.x;
    ui.objective.textContent = player.hasLamp
      ? exitIsBehind ? "ВЕРНИСЬ СО СВЕТИЛЬНИКОМ К ВЫХОДУ" : "ОТНЕСИ СВЕТИЛЬНИК К ВЫХОДУ"
      : "НАЙДИ СВЕТИЛЬНИК";
    const readiness = 1 - clamp(eggCooldown / EGG_COOLDOWN, 0, 1);
    ui.eggProgress.style.width = `${Math.round(readiness * 100)}%`;
    ui.eggStatus.textContent = readiness >= 1 ? "ГОТОВО" : "ЖДИ...";
  }

  function openGuess(hunter = boss) {
    if (mode !== "playing") return;
    mode = "guess";
    caughtBy = hunter;
    const hunterName = hunter.role === "boss" ? "УЛЬТРАБОСС" : HUNTER_INFO[hunter.role].name;
    document.getElementById("caught-label").textContent = `ТЕБЯ ПОЙМАЛА ПОГОНЯ: ${hunterName}`;
    document.getElementById("guess-speaker").textContent = `${hunterName} СПРАШИВАЕТ`;
    document.getElementById("guess-portrait").className = `boss-portrait is-${hunter.role}`;
    clearInput();
    correctMessenger = Math.random() < 0.5 ? "telegram" : "whatsapp";
    const writeVerb = hunter.role === "designer" ? "НАПИСАЛА" : "НАПИСАЛ";
    document.getElementById("guess-title").innerHTML = `«ТЫ ЧИТАЛ ЗАДАНИЕ,<br>КОТОРОЕ Я ТЕБЕ ${writeVerb}<br>В МЕССЕНДЖЕРЕ?»`;
    addDialogueEntry(hunterName, `ТЫ ЧИТАЛ ЗАДАНИЕ, КОТОРОЕ Я ТЕБЕ ${writeVerb} В МЕССЕНДЖЕРЕ?`);
    ui.guess.hidden = false;
    ui.dialogueLog.hidden = true;
    ui.touch.hidden = true;
    ui.speech.hidden = true;
    ui.playerSpeech.hidden = true;
    ui.toast.hidden = true;
    shake = 5;
    playSound("caught");
    document.getElementById("telegram-button").focus();
  }

  function answerGuess(answer) {
    if (mode !== "guess") return;

    if (answer !== correctMessenger) {
      showResult(false, "wrong");
      return;
    }

    mode = "playing";
    ui.guess.hidden = true;
    ui.dialogueLog.hidden = false;
    ui.touch.hidden = false;
    stats.escapes += 1;
    for (const hunter of hunters) {
      hunter.stun = Math.max(hunter.stun, 3.2);
      hunter.shock = 3.2;
      hunter.vx = 0;
    }
    player.invulnerable = 1.4;
    const captor = caughtBy || boss;
    const pushDirection = captor.x < player.x ? -1 : 1;
    captor.x = clamp(captor.x + pushDirection * 44, 0, worldWidth - captor.w);
    spawnParticles(player.x + player.w / 2, player.y + 8, 12, 100);
    const captorName = captor.role === "boss" ? "УЛЬТРАБОСС" : HUNTER_INFO[captor.role].name;
    showToast(`УГАДАЛ! ${captorName} В ШОКЕ. У ТЕБЯ 3 СЕКУНДЫ.`, 2.6);
    playSound("escape");
  }

  function formatTime(seconds) {
    const total = Math.floor(seconds);
    const minutes = String(Math.floor(total / 60)).padStart(2, "0");
    const secs = String(total % 60).padStart(2, "0");
    return `${minutes}:${secs}`;
  }

  function showResult(won, reason = "") {
    mode = won ? "won" : "lost";
    clearInput();
    ui.guess.hidden = true;
    ui.pause.hidden = true;
    ui.result.hidden = false;
    ui.dialogueLog.hidden = true;
    ui.touch.hidden = true;
    ui.speech.hidden = true;
    ui.playerSpeech.hidden = true;
    ui.toast.hidden = true;
    ui.nextLevel.hidden = true;

    if (won) {
      const isFinalLevel = currentLevel === LEVELS.length - 1;
      if (currentLevel === unlockedLevel && !isFinalLevel) {
        unlockedLevel += 1;
        saveProgress();
      }

      ui.resultEyebrow.textContent = isFinalLevel ? "ВСЕ 20 УРОВНЕЙ ПРОЙДЕНЫ" : `УРОВЕНЬ ${String(currentLevel + 1).padStart(2, "0")} ПРОЙДЕН`;
      ui.resultTitle.textContent = isFinalLevel ? "ТЫ СВОБОДЕН" : "СВЕТ СПАСЁН";
      ui.resultDescription.textContent = isFinalLevel ? "Все светильники спасены. Ультрабосс остался без итогов недели." : "Ты вышел. Ультрабосс остался в темноте.";
      ui.nextLevel.hidden = isFinalLevel;
      if (!isFinalLevel) {
        ui.nextLevel.textContent = currentLevel === 0
          ? "ПЕРЕРЫВ В ПАРКЕ →"
          : currentLevel === 3
            ? "ПЕРЕРЫВ: КИРОВ →"
            : currentLevel === 10
              ? "ПЕРЕРЫВ: ОФИС →"
              : `УРОВЕНЬ ${String(currentLevel + 2).padStart(2, "0")} →`;
      }
      playSound("win");
      spawnParticles(door.x + door.w / 2, door.y + 10, 35, 170);
    } else if (reason === "wrong") {
      const messenger = correctMessenger === "telegram" ? "Телеграме" : "Вотсапе";
      ui.resultEyebrow.textContent = "УЛЬТРАБОСС ДОВОЛЕН";
      ui.resultTitle.textContent = "НЕ УГАДАЛ";
      ui.resultDescription.textContent = `Задание было в мессенджере: ${messenger}. Начни смену заново.`;
      playSound("lose");
    } else {
      ui.resultEyebrow.textContent = "СМЕНА ПРЕРВАНА";
      ui.resultTitle.textContent = "ТЫ УПАЛ";
      ui.resultDescription.textContent = "Пропасть не принимает оправдания. Попробуй ещё раз.";
      playSound("lose");
    }

    ui.statTime.textContent = formatTime(elapsed);
    ui.statEggs.textContent = String(stats.throws);
    ui.statEscapes.textContent = String(stats.escapes);
  }

  function setTouchMode(touchMode) {
    const jumpButton = document.getElementById("touch-jump-button");
    const throwButton = document.getElementById("touch-throw-button");

    jumpButton.hidden = false;
    throwButton.hidden = false;

    if (touchMode === "breakWalk") {
      jumpButton.innerHTML = "E<small>ГОВОРИТЬ</small>";
      jumpButton.setAttribute("aria-label", `Поговорить с персонажем: ${breakScene.characterName}`);
      throwButton.hidden = true;
    } else if (touchMode === "breakDialogue") {
      jumpButton.innerHTML = "→<small>ДАЛЕЕ</small>";
      jumpButton.setAttribute("aria-label", "Продолжить диалог");
      throwButton.hidden = true;
    } else if (touchMode === "breakEnd") {
      jumpButton.hidden = true;
      throwButton.hidden = true;
    } else {
      jumpButton.innerHTML = "↑<small>ПРЫЖОК</small>";
      jumpButton.setAttribute("aria-label", "Прыгнуть");
    }
  }

  function showBreakPrompt(text, duration = 0) {
    ui.breakPrompt.textContent = text;
    ui.breakPrompt.hidden = false;
    breakPromptTimer = duration;
  }

  function startBreak(sceneId = "park") {
    breakScene = BREAK_SCENES[sceneId];
    breakWorldWidth = breakScene.width;
    mode = "breakWalk";
    hideScreens();
    ui.backendNametag.textContent = breakScene.characterName;
    ui.backendNametag.hidden = false;
    ui.hud.hidden = true;
    ui.dialogueLog.hidden = true;
    ui.touch.hidden = false;
    ui.speech.hidden = true;
    ui.playerSpeech.hidden = true;
    ui.toast.hidden = true;
    clearInput();

    breakPlayer = {
      x: 70,
      y: BREAK_GROUND_Y - 22,
      w: 12,
      h: 22,
      vx: 0,
      facing: 1,
      grounded: true,
      invulnerable: 0,
      hasLamp: breakScene.id !== "office",
      smoking: false,
      drinking: false,
      playing: false
    };
    backend = {
      x: breakScene.backendX,
      y: BREAK_GROUND_Y - (breakScene.id === "kirov" ? 28 : 20),
      w: 12,
      h: 20,
      facing: -1,
      sitting: breakScene.id === "kirov"
    };
    thrownObject = null;
    breakDialogueIndex = 0;
    breakEndTimer = 0;
    breakTime = 0;
    camera.x = 0;
    setTouchMode(mode);
    showBreakPrompt("БЕГИ ВПРАВО. ДАЖЕ НА ПЕРЕРЫВЕ НЕ ОСТАНАВЛИВАЙСЯ.", 3.5);
    playSound("start");
  }

  function startNextStage() {
    if (currentLevel === 0) startBreak("park");
    else if (currentLevel === 3) startBreak("kirov");
    else if (currentLevel === 10) startBreak("office");
    else startGame(currentLevel + 1);
  }

  function renderBreakDialogue() {
    const dialogue = breakScene.dialogue;
    const line = dialogue[breakDialogueIndex];
    ui.breakSpeaker.textContent = line.speaker;
    ui.breakText.textContent = line.text;
    ui.breakDialogue.querySelector("small").textContent = `${breakDialogueIndex + 1}/${dialogue.length} · ДАЛЕЕ →`;
  }

  function startBreakConversation() {
    if (mode !== "breakWalk") return;
    const distance = Math.abs(breakPlayer.x - backend.x);
    const interactionRange = breakScene.id === "office" ? 170 : breakScene.id === "kirov" ? 110 : 65;
    if (distance > interactionRange) {
      const prompt = breakScene.id === "office"
        ? "ПОДОЙДИ К ТЕННИСНОМУ СТОЛУ СПРАВА."
        : breakScene.id === "kirov"
          ? "ПОДОЙДИ К ЧЕЛОВЕКУ ЗА СТОЛИКОМ СПРАВА."
          : "ПОДОЙДИ К КУРЯЩЕМУ ЧЕЛОВЕКУ СПРАВА.";
      showBreakPrompt(prompt, 2);
      return;
    }

    mode = "breakDialogue";
    breakPlayer.vx = 0;
    breakPlayer.smoking = breakScene.prop === "cigarette";
    breakPlayer.drinking = breakScene.prop === "bottle";
    breakPlayer.playing = breakScene.id === "office";
    if (breakScene.id === "office") breakPlayer.x = backend.x - 160;
    else if (breakScene.id === "kirov") breakPlayer.x = Math.min(breakPlayer.x, backend.x - 95);
    breakPlayer.facing = 1;
    breakDialogueIndex = 0;
    ui.breakPrompt.hidden = true;
    ui.breakDialogue.hidden = false;
    setTouchMode(mode);
    renderBreakDialogue();
    tone(240, 0.05, 0, 0.015, 280);
  }

  function finishBreak() {
    mode = "breakEnd";
    breakEndTimer = 0;
    breakPlayer.smoking = false;
    breakPlayer.drinking = false;
    breakPlayer.playing = false;
    breakPlayer.vx = 0;
    ui.breakDialogue.hidden = true;
    ui.breakPrompt.hidden = true;
    thrownObject = {
      type: breakScene.prop,
      x: breakPlayer.x + 12,
      y: breakPlayer.y + 9,
      vx: 70,
      vy: -95,
      angle: 0
    };
    setTouchMode(mode);
    playSound("throw");
  }

  function advanceBreakDialogue() {
    if (mode !== "breakDialogue") return;
    if (breakDialogueIndex < breakScene.dialogue.length - 1) {
      breakDialogueIndex += 1;
      renderBreakDialogue();
      tone(220 + breakDialogueIndex * 12, 0.035, 0, 0.01, 260);
    } else {
      finishBreak();
    }
  }

  function updateBreak(dt) {
    if (!breakPlayer || !backend) return;
    breakTime += dt;

    if (mode === "breakWalk") {
      const direction = Number(input.right) - Number(input.left);
      breakPlayer.vx = approach(breakPlayer.vx, direction * 96, 500 * dt);
      if (direction !== 0) breakPlayer.facing = direction;
      breakPlayer.x = clamp(breakPlayer.x + breakPlayer.vx * dt, 20, breakWorldWidth - 30);

      if (breakPromptTimer > 0) {
        breakPromptTimer -= dt;
        if (breakPromptTimer <= 0) ui.breakPrompt.hidden = true;
      } else {
        const nearBackend = Math.abs(breakPlayer.x - backend.x) <= (breakScene.id === "office" ? 170 : breakScene.id === "kirov" ? 110 : 65);
        ui.breakPrompt.hidden = !nearBackend;
        if (nearBackend) ui.breakPrompt.textContent = "E / SPACE — ПОГОВОРИТЬ";
      }
    } else if (mode === "breakDialogue") {
      breakPlayer.vx = 0;
    } else if (mode === "breakEnd") {
      breakEndTimer += dt;
      if (thrownObject) {
        thrownObject.vy += 340 * dt;
        thrownObject.x += thrownObject.vx * dt;
        thrownObject.y += thrownObject.vy * dt;
        thrownObject.angle += dt * 8;
        const groundOffset = thrownObject.type === "bottle" ? 8 : thrownObject.type === "racket" ? 5 : 3;
        if (thrownObject.y >= BREAK_GROUND_Y - groundOffset) {
          thrownObject.y = BREAK_GROUND_Y - groundOffset;
          thrownObject.vx = 0;
          thrownObject.vy = 0;
        }
      }
      if (breakEndTimer > 0.4) {
        breakPlayer.vx = 88;
        breakPlayer.x = clamp(breakPlayer.x + breakPlayer.vx * dt, 20, breakWorldWidth - 20);
      }
      if (breakEndTimer >= 2) {
        startGame(breakScene.nextLevel);
        return;
      }
    }

    const targetCamera = clamp(breakPlayer.x - WIDTH * 0.38, 0, breakWorldWidth - WIDTH);
    camera.x += (targetCamera - camera.x) * Math.min(1, dt * 5);
  }

  function ensureAudio() {
    if (audioContext) {
      if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    try {
      audioContext = new AudioCtor();
    } catch (_) {
      audioContext = null;
    }
  }

  function tone(frequency, duration, delay = 0, volume = 0.025, endFrequency = frequency) {
    if (muted || !audioContext) return;
    const now = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(Math.max(30, frequency), now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  function playSound(name) {
    if (muted) return;
    ensureAudio();
    switch (name) {
      case "start":
        tone(180, 0.08, 0, 0.02, 260);
        tone(260, 0.1, 0.09, 0.02, 390);
        break;
      case "jump":
        tone(150, 0.09, 0, 0.018, 300);
        break;
      case "throw":
        tone(420, 0.07, 0, 0.02, 170);
        break;
      case "hit":
        tone(100, 0.12, 0, 0.035, 45);
        tone(650, 0.06, 0.02, 0.015, 300);
        break;
      case "pickup":
        tone(260, 0.09, 0, 0.025, 390);
        tone(390, 0.09, 0.09, 0.025, 520);
        tone(520, 0.16, 0.18, 0.025, 780);
        break;
      case "caught":
        tone(170, 0.18, 0, 0.04, 60);
        tone(120, 0.22, 0.15, 0.03, 45);
        break;
      case "escape":
        tone(220, 0.07, 0, 0.025, 330);
        tone(330, 0.07, 0.08, 0.025, 495);
        tone(495, 0.15, 0.16, 0.025, 740);
        break;
      case "win":
        [262, 330, 392, 523].forEach((note, index) => tone(note, 0.2, index * 0.11, 0.025, note * 1.01));
        break;
      case "lose":
        tone(220, 0.2, 0, 0.03, 140);
        tone(140, 0.35, 0.18, 0.03, 55);
        break;
      default:
        break;
    }
  }

  function toggleSound() {
    muted = !muted;
    ui.sound.textContent = muted ? "ЗВУК: НЕТ" : "ЗВУК: ДА";
    ui.sound.setAttribute("aria-label", muted ? "Включить звук" : "Выключить звук");
    if (!muted) {
      ensureAudio();
      tone(440, 0.07, 0, 0.02, 550);
    }
  }

  function throwEgg() {
    if (eggCooldown > 0) return;
    const direction = player.facing;
    eggs.push({
      x: player.x + player.w / 2 + direction * 7 - 3,
      y: player.y + 7,
      w: 6,
      h: 8,
      vx: direction * 210 + player.vx * 0.2,
      vy: -95,
      life: 2.2,
      angle: 0
    });
    eggCooldown = EGG_COOLDOWN;
    stats.throws += 1;
    playSound("throw");
  }

  function moveWithPlatforms(entity, dt) {
    const oldY = entity.y;
    const oldBottom = oldY + entity.h;

    entity.x += entity.vx * dt;
    entity.x = clamp(entity.x, 0, worldWidth - entity.w);

    entity.vy = Math.min(entity.vy + GRAVITY * dt, 430);
    entity.y += entity.vy * dt;
    entity.grounded = false;

    if (entity.vy >= 0) {
      const newBottom = entity.y + entity.h;
      for (const platform of platforms) {
        const horizontal = entity.x + entity.w > platform.x + 1 && entity.x < platform.x + platform.w - 1;
        if (horizontal && oldBottom <= platform.y + 1 && newBottom >= platform.y) {
          entity.y = platform.y - entity.h;
          entity.vy = 0;
          entity.grounded = true;
          entity.surface = platform;
          break;
        }
      }
    }
  }

  function updatePlayer(dt) {
    const direction = Number(input.right) - Number(input.left);
    const acceleration = player.grounded ? 850 : 540;

    if (direction !== 0) {
      player.vx = approach(player.vx, direction * PLAYER_SPEED, acceleration * dt);
      player.facing = direction;
    } else {
      player.vx = approach(player.vx, 0, (player.grounded ? 1000 : 150) * dt);
    }

    input.jumpBuffer = Math.max(0, input.jumpBuffer - dt);
    if (player.grounded) player.coyote = 0.11;
    else player.coyote = Math.max(0, player.coyote - dt);

    if (input.jumpBuffer > 0 && player.coyote > 0) {
      player.vy = -JUMP_SPEED;
      player.grounded = false;
      player.coyote = 0;
      input.jumpBuffer = 0;
      playSound("jump");
    }

    if (input.throwQueued) {
      throwEgg();
      input.throwQueued = false;
    }

    moveWithPlatforms(player, dt);

    if (player.y > HEIGHT + 45) {
      showResult(false, "fall");
      return;
    }

    if (!lamp.taken && overlaps(player, { x: lamp.x - 5, y: lamp.y - 4, w: lamp.w + 10, h: lamp.h + 8 })) {
      lamp.taken = true;
      player.hasLamp = true;
      spawnParticles(lamp.x + lamp.w / 2, lamp.y + 10, 24, 130);
      shake = 2;
      showToast("СВЕТИЛЬНИК У ТЕБЯ! ТЕПЕРЬ К ДВЕРИ «ВЫХОД».", 3);
      showBossPhrase(getLampReaction(), 4.2);
      speechCountdown = 6;
      playSound("pickup");
      updateHud();
    }

    if (overlaps(player, door, 2)) {
      if (player.hasLamp) {
        showResult(true);
      } else if (doorHintCooldown <= 0) {
        showToast("ДВЕРЬ НЕ ОТКРОЕТСЯ. СНАЧАЛА ЗАБЕРИ СВЕТИЛЬНИК.", 2.2);
        doorHintCooldown = 3;
      }
    }
  }

  function hasSupportAhead(entity, direction) {
    const probeX = direction > 0 ? entity.x + entity.w + 8 : entity.x - 8;
    const bottom = entity.y + entity.h;
    return platforms.some((platform) =>
      probeX >= platform.x && probeX <= platform.x + platform.w && Math.abs(platform.y - bottom) < 5
    );
  }

  function getStandingPlatform(entity) {
    const bottom = entity.y + entity.h;
    return platforms.find((platform) =>
      entity.x + entity.w > platform.x + 1 && entity.x < platform.x + platform.w - 1 &&
      Math.abs(bottom - platform.y) < 3
    ) || null;
  }

  function platformGap(a, b) {
    if (b.x >= a.x + a.w) return b.x - (a.x + a.w);
    if (a.x >= b.x + b.w) return a.x - (b.x + b.w);
    return 0;
  }

  function entityPlatformGap(entity, platform) {
    if (entity.x + entity.w <= platform.x) return platform.x - entity.x - entity.w;
    if (entity.x >= platform.x + platform.w) return entity.x - platform.x - platform.w;
    return 0;
  }

  // The graph uses the same jump limits as the level validator.
  function canTraversePlatforms(from, to) {
    if (from === to) return false;
    const rise = from.y - to.y;
    const gap = platformGap(from, to);
    const maximumGap = from.ground && to.ground ? 62 : 55;
    if (rise >= -2 && rise <= 46 && gap <= maximumGap) return true;
    const drop = to.y - from.y;
    return drop > 2 && drop <= 170 && gap <= 70;
  }

  function findPlatformRoute(start, goal) {
    if (!start || !goal || start === goal) return [];
    const queue = [start];
    const previous = new Map([[start, null]]);

    for (let cursor = 0; cursor < queue.length; cursor += 1) {
      const current = queue[cursor];
      for (const candidate of platforms) {
        if (previous.has(candidate) || !canTraversePlatforms(current, candidate)) continue;
        previous.set(candidate, current);
        if (candidate === goal) {
          const route = [goal];
          let step = current;
          while (step) {
            route.unshift(step);
            step = previous.get(step);
          }
          return route;
        }
        queue.push(candidate);
      }
    }
    return [];
  }

  function updateHunterRoute(hunter, dt) {
    hunter.routeTimer -= dt;
    const currentSurface = hunter.grounded ? getStandingPlatform(hunter) || hunter.surface : hunter.surface;
    const playerSurface = player.grounded ? getStandingPlatform(player) || player.surface : player.surface;

    if (hunter.routeTimer > 0 && hunter.routeStart === currentSurface && hunter.routeGoal === playerSurface) return;

    hunter.routeStart = currentSurface;
    hunter.routeGoal = playerSurface;
    hunter.routeTimer = 0.18;
    hunter.nextPlatform = null;

    if (!currentSurface || !playerSurface || currentSurface === playerSurface) return;
    const route = findPlatformRoute(currentSurface, playerSurface);
    if (route.length > 1) hunter.nextPlatform = route[1];
  }

  function getPlatformTargetX(hunter, platform) {
    const minimum = Math.max(0, platform.x + 3);
    const maximum = Math.max(minimum, Math.min(worldWidth - hunter.w, platform.x + platform.w - hunter.w - 3));
    const source = hunter.routeStart;
    const isOverlappingDrop = source && platform.y > source.y + 2 && platformGap(source, platform) === 0;

    if (isOverlappingDrop) {
      const leftExit = source.x - hunter.w - 3;
      const rightExit = source.x + source.w + 3;
      const candidates = [];
      if (leftExit >= minimum && leftExit <= maximum) candidates.push(leftExit);
      if (rightExit >= minimum && rightExit <= maximum) candidates.push(rightExit);
      if (candidates.length > 0) {
        return candidates.reduce((best, candidate) =>
          Math.abs(candidate - player.x) < Math.abs(best - player.x) ? candidate : best
        );
      }
    }
    return clamp(player.x, minimum, maximum);
  }

  function resetJumpDecision(hunter) {
    hunter.jumpTimer = 0;
    hunter.jumpChosen = false;
    hunter.jumpIntent = false;
  }

  function jumpHunter(hunter) {
    hunter.vy = -JUMP_SPEED * 0.97;
    hunter.grounded = false;
    hunter.coyote = 0;
    resetJumpDecision(hunter);
  }

  function respawnHunter(hunter) {
    const behind = player.facing >= 0 ? -1 : 1;
    const roleDistance = hunter.role === "designer" ? 25 : hunter.role === "logistic" ? 50 : 0;
    let x = clamp(player.x + behind * (145 + roleDistance), 10, worldWidth - 30);
    let surface = grounds.find((ground) => x >= ground.x + 5 && x <= ground.x + ground.w - hunter.w - 5);

    if (!surface) {
      surface = grounds.reduce((closest, ground) => {
        const center = clamp(x, ground.x + 8, ground.x + ground.w - hunter.w - 8);
        const distance = Math.abs(center - x);
        return !closest || distance < closest.distance ? { ground, center, distance } : closest;
      }, null);
      x = surface.center;
      surface = surface.ground;
    }

    hunter.x = x;
    hunter.y = surface.y - hunter.h;
    hunter.vx = 0;
    hunter.vy = 0;
    hunter.grounded = true;
    hunter.fallen = 0;
    hunter.surface = surface;
    hunter.routeTimer = 0;
    hunter.nextPlatform = null;
    resetJumpDecision(hunter);
  }

  function updateHunter(hunter, dt) {
    if (hunter.stun > 0) {
      hunter.stun = Math.max(0, hunter.stun - dt);
      hunter.shock = Math.max(0, hunter.shock - dt);
      hunter.vx = approach(hunter.vx, 0, 1100 * dt);
      hunter.routeTimer = 0;
      resetJumpDecision(hunter);
      moveWithPlatforms(hunter, dt);
    } else {
      if (hunter.grounded) hunter.coyote = 0.11;
      else hunter.coyote = Math.max(0, hunter.coyote - dt);
      updateHunterRoute(hunter, dt);
      const dx = player.x - hunter.x;
      const playerDirection = dx >= 0 ? 1 : -1;
      const distance = Math.abs(dx);
      const roleBoost = hunter.role === "designer" ? 2 : hunter.role === "logistic" ? -2 : 0;
      let speed = (player.hasLamp ? 101 : 84) + Math.min(12, currentLevel * 0.55) + roleBoost;
      if (distance > 230) speed = 113 + Math.min(12, currentLevel * 0.55) + roleBoost;
      if (distance > 400) speed = 124 + roleBoost;
      speed *= HUNTER_SPEED_SCALE;

      let direction = playerDirection;
      if (hunter.nextPlatform) {
        const targetX = getPlatformTargetX(hunter, hunter.nextPlatform);
        const targetDistance = targetX - hunter.x;
        direction = Math.abs(targetDistance) > 4 ? Math.sign(targetDistance) : 0;
      }
      if (hunter.nextPlatform && hunter.jumpChosen && !hunter.jumpIntent) direction = playerDirection;

      hunter.facing = direction || playerDirection;
      hunter.vx = approach(hunter.vx, direction * speed, (hunter.grounded ? 650 : 360) * dt);

      if (hunter.grounded) {
        const playerIsAbove = player.y + player.h < hunter.y + hunter.h - 13;
        const closeEnoughToJump = distance < 150;
        const platformInJumpRange = hunter.nextPlatform && hunter.nextPlatform.y <= hunter.routeStart.y + 2 && (
          entityPlatformGap(hunter, hunter.nextPlatform) === 0 || entityPlatformGap(hunter, hunter.nextPlatform) <= 18
        );
        const optionalJump = platformInJumpRange || (!hunter.nextPlatform && playerIsAbove && closeEnoughToJump);

        if (optionalJump) {
          // A rejected jump becomes a short horizontal chase instead.
          if (!hunter.jumpChosen) {
            hunter.jumpChosen = true;
            hunter.jumpIntent = Math.random() < 0.62;
            hunter.jumpTimer = 0.15 + Math.random() * 0.4;
          }
          hunter.jumpTimer -= dt;
          if (hunter.jumpTimer <= 0) {
            if (hunter.jumpIntent) jumpHunter(hunter);
            else resetJumpDecision(hunter);
          }
        } else {
          resetJumpDecision(hunter);
        }
      } else {
        resetJumpDecision(hunter);
      }

      const intentionalDrop = hunter.nextPlatform && hunter.nextPlatform.y > hunter.routeStart.y + 2 &&
        platformGap(hunter.routeStart, hunter.nextPlatform) === 0;
      const shouldJumpGap = !intentionalDrop && hunter.coyote > 0 && direction !== 0 &&
        !getStandingPlatform(hunter) && !hasSupportAhead(hunter, direction);
      if (shouldJumpGap) jumpHunter(hunter);

      moveWithPlatforms(hunter, dt);
    }

    if (hunter.y > HEIGHT + 50) {
      hunter.fallen += dt;
      respawnHunter(hunter);
    }

    if (Math.abs(player.x - hunter.x) > 650 && !hunter.nextPlatform) respawnHunter(hunter);

    if (player.invulnerable <= 0 && overlaps(player, hunter, 2)) {
      openGuess(hunter);
    }
  }

  function updateHunters(dt) {
    for (const hunter of hunters) {
      updateHunter(hunter, dt);
      if (mode !== "playing") break;
    }
  }

  function updateEggs(dt) {
    for (let i = eggs.length - 1; i >= 0; i -= 1) {
      const egg = eggs[i];
      const oldBottom = egg.y + egg.h;
      egg.life -= dt;
      egg.vy += 570 * dt;
      egg.x += egg.vx * dt;
      egg.y += egg.vy * dt;
      egg.angle += dt * 10 * Math.sign(egg.vx);

      const hitHunter = hunters.find((hunter) => overlaps(egg, hunter));
      if (hitHunter) {
        const stunDuration = hitHunter.role === "boss" ? 3 : 6;
        hitHunter.stun = Math.max(hitHunter.stun, stunDuration);
        hitHunter.vx *= 0.25;
        shake = 3;
        spawnParticles(egg.x + egg.w / 2, egg.y + egg.h / 2, 12, 120);
        const hunterName = hitHunter.role === "boss" ? "УЛЬТРАБОСС" : HUNTER_INFO[hitHunter.role].name;
        const stunVerb = hitHunter.role === "designer" ? "ОГЛУШЕНА" : "ОГЛУШЕН";
        const durationText = stunDuration === 3 ? "3 СЕКУНДЫ" : "6 СЕКУНД";
        showToast(`ПОПАЛ! ${hunterName} ${stunVerb} НА ${durationText}.`, 1.4);
        playSound("hit");
        eggs.splice(i, 1);
        continue;
      }

      let hitPlatform = false;
      if (egg.vy >= 0) {
        for (const platform of platforms) {
          const horizontal = egg.x + egg.w > platform.x && egg.x < platform.x + platform.w;
          if (horizontal && oldBottom <= platform.y + 1 && egg.y + egg.h >= platform.y) {
            hitPlatform = true;
            break;
          }
        }
      }

      if (hitPlatform || egg.life <= 0 || egg.x < -20 || egg.x > worldWidth + 20 || egg.y > HEIGHT + 40) {
        if (hitPlatform) spawnParticles(egg.x + 3, egg.y + 6, 6, 65);
        eggs.splice(i, 1);
      }
    }
  }

  function spawnParticles(x, y, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = speed * (0.3 + Math.random() * 0.7);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 20,
        life: 0.25 + Math.random() * 0.55,
        size: Math.random() > 0.75 ? 2 : 1
      });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];
      particle.life -= dt;
      particle.vy += 280 * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      if (particle.life <= 0) particles.splice(i, 1);
    }
  }

  function resetIdleDialogue() {
    idleTime = 0;
    idleAnnounced = false;
    idleShouting = false;
    idleWriteLogged = false;
    writeCountdown = 0;
    playerSpeechVisible = 0;
    ui.playerSpeech.hidden = true;

    if (bossIsWriting) {
      bossIsWriting = false;
      speechVisible = 0;
      ui.speech.hidden = true;
      speechSource = null;
      speechCountdown = Math.max(speechCountdown, 1.5);
    }
  }

  function updateIdle(dt) {
    const idlePhrase = DIFFICULTIES[currentDifficulty].idlePhrase;
    const standingStill = player.grounded && Math.abs(player.vx) < 1.5 && !input.left && !input.right;

    if (!standingStill || !idlePhrase) {
      resetIdleDialogue();
      return;
    }

    idleTime += dt;
    if (idleTime < 4) return;

    if (!idleAnnounced) {
      idleAnnounced = true;
      showPlayerPhrase(idlePhrase);
    }

    if (!idleShouting) {
      idleShouting = true;
      writeCountdown = 0;
    }

    writeCountdown -= dt;
    if (writeCountdown <= 0) {
      showBossPhrase("ПИШИ", 0.82, true);
      writeCountdown = 1;
    }
  }

  function updateSpeech(dt) {
    if (speechVisible > 0) {
      speechVisible -= dt;
      if (speechVisible <= 0) {
        ui.speech.hidden = true;
        speechSource = null;
      }
    } else if (!idleShouting) {
      speechCountdown -= dt;
      if (speechCountdown <= 0) {
        chooseBossPhrase();
        speechCountdown = 6.5 + Math.random() * 3;
      }
    }

    if (!idleShouting) {
      for (const hunter of hunters.slice(1)) {
        hunter.speechCountdown -= dt;
        if (hunter.speechCountdown <= 0 && ui.speech.hidden) {
          showExtraHunterPhrase(hunter);
          hunter.speechCountdown = 7 + Math.random() * 3;
        }
      }
    }

    if (playerSpeechVisible > 0) {
      playerSpeechVisible -= dt;
      if (playerSpeechVisible <= 0) ui.playerSpeech.hidden = true;
    }

    if (toastVisible > 0) {
      toastVisible -= dt;
      if (toastVisible <= 0) ui.toast.hidden = true;
    }
  }

  function update(realDt) {
    if (mode !== "playing") return;

    const dt = realDt * DIFFICULTIES[currentDifficulty].timeScale;
    elapsed += realDt;
    eggCooldown = Math.max(0, eggCooldown - dt);
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    doorHintCooldown = Math.max(0, doorHintCooldown - dt);
    shake = Math.max(0, shake - dt * 18);

    updatePlayer(dt);
    if (mode !== "playing") return;
    updateHunters(dt);
    if (mode !== "playing") return;
    updateEggs(dt);
    updateParticles(dt);
    updateIdle(realDt);
    updateSpeech(realDt);

    const targetCamera = clamp(player.x + player.w / 2 - WIDTH * 0.4, 0, worldWidth - WIDTH);
    camera.x += (targetCamera - camera.x) * Math.min(1, realDt * 6);
    updateHud();
  }

  function pixelLine(x1, y1, x2, y2, color = "#fff") {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(x1) + 0.5, Math.round(y1) + 0.5);
    ctx.lineTo(Math.round(x2) + 0.5, Math.round(y2) + 0.5);
    ctx.stroke();
  }

  function drawSky(cameraX, time, menu = false) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = "#fff";

    for (const star of stars) {
      let x = (star.x - cameraX * 0.04) % (WIDTH + 180);
      if (x < -10) x += WIDTH + 180;
      if (x > WIDTH + 5) continue;
      const blink = star.bright && Math.sin(time * 2 + star.x) > -0.4;
      ctx.fillRect(Math.floor(x), Math.floor(star.y), blink ? 2 : 1, 1);
    }

    const offset = -((cameraX * 0.15) % 650);
    for (let repeat = -1; repeat < 2; repeat += 1) {
      for (const building of skyline) {
        const x = Math.floor(building.x + offset + repeat * 650);
        const y = 220 - building.h;
        if (x + building.w < 0 || x > WIDTH) continue;
        ctx.fillStyle = "#000";
        ctx.fillRect(x, y, building.w, building.h + 20);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, building.w, building.h + 20);
        if (building.antenna) {
          pixelLine(x + building.w / 2, y, x + building.w / 2, y - 12);
          ctx.fillStyle = "#fff";
          ctx.fillRect(Math.floor(x + building.w / 2), y - 13, 1, 2);
        }
        ctx.fillStyle = "#fff";
        for (let wx = x + 6; wx < x + building.w - 4; wx += 10) {
          for (let wy = y + 8; wy < 214; wy += 12) {
            if ((Math.floor(wx + wy + building.x) % 4) !== 0) ctx.fillRect(wx, wy, 3, 4);
          }
        }
      }
    }

    if (menu) {
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(390, 72, 32, 41, 0.15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.fillRect(364, 111, 47, 2);
      ctx.fillRect(371, 116, 32, 1);
    }
  }

  function drawGround(platform) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(platform.x, platform.y, platform.w, 3);
    ctx.fillRect(platform.x, platform.y + 8, platform.w, 1);
    for (let x = platform.x; x < platform.x + platform.w; x += 20) {
      ctx.fillRect(x, platform.y + 3, 1, 5);
      ctx.fillRect(x + 10, platform.y + 9, 1, 8);
      ctx.fillRect(x + 4, platform.y + 13, 5, 1);
      ctx.fillRect(x + 14, platform.y + 20, 3, 1);
    }
  }

  function drawLedge(platform) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(platform.x, platform.y, platform.w, 2);
    ctx.fillRect(platform.x, platform.y + 7, platform.w, 1);
    ctx.fillRect(platform.x, platform.y, 1, 8);
    ctx.fillRect(platform.x + platform.w - 1, platform.y, 1, 8);
    for (let x = platform.x + 4; x < platform.x + platform.w - 3; x += 12) {
      pixelLine(x, platform.y + 3, x + 5, platform.y + 6);
    }
    ctx.fillRect(platform.x + 9, platform.y + 8, 2, 6);
    ctx.fillRect(platform.x + platform.w - 11, platform.y + 8, 2, 6);
  }

  function drawLamp(x, y, carried = false) {
    const scale = carried ? 0.75 : 1;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);
    ctx.fillStyle = "#fff";
    ctx.fillRect(1, 23, 16, 2);
    ctx.fillRect(5, 21, 8, 2);
    ctx.fillRect(8, 9, 2, 13);
    ctx.fillRect(9, 7, 6, 2);
    ctx.fillRect(13, 5, 2, 4);
    ctx.fillRect(3, 3, 11, 3);
    ctx.fillRect(1, 6, 15, 3);
    ctx.fillStyle = "#000";
    ctx.fillRect(5, 4, 7, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(7, 10, 4, 2);
    ctx.restore();
  }

  function drawLampObjective(time) {
    if (lamp.taken) return;
    const pulse = Math.floor(time * 8) % 2;
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 7; i += 1) {
      const y = lamp.y + 12 + i * 4;
      const spread = 9 + i * 3;
      if ((i + pulse) % 2 === 0) {
        ctx.fillRect(lamp.x + 8 - spread, y, 1, 1);
        ctx.fillRect(lamp.x + 10 + spread, y, 1, 1);
      }
    }
    drawLamp(lamp.x, lamp.y);
    ctx.font = "bold 7px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("СВЕТИЛЬНИК", lamp.x + 9, lamp.y - 14);
    ctx.fillRect(lamp.x + 8, lamp.y - 6, 1, 4);
    ctx.textAlign = "left";
  }

  function drawDoor(time) {
    ctx.fillStyle = "#000";
    ctx.fillRect(door.x, door.y, door.w, door.h);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.strokeRect(door.x + 1, door.y + 1, door.w - 2, door.h - 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(door.x + door.w - 8, door.y + 25, 3, 3);
    ctx.fillRect(door.x - 8, door.y - 16, door.w + 16, 11);
    ctx.fillStyle = "#000";
    ctx.font = "bold 7px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("ВЫХОД", door.x + door.w / 2, door.y - 14);
    ctx.textAlign = "left";

    if (player && player.hasLamp) {
      ctx.fillStyle = "#fff";
      const blink = Math.floor(time * 6) % 2;
      ctx.fillRect(door.x + 5, door.y + 7 + blink, 2, 2);
      ctx.fillRect(door.x + 11, door.y + 4, 1, 1);
      ctx.fillRect(door.x + 21, door.y + 10 - blink, 2, 1);
    }
  }

  function drawPlayer(entity, time, carrying = false) {
    if (entity.invulnerable > 0 && Math.floor(entity.invulnerable * 12) % 2 === 0) return;
    const running = Math.abs(entity.vx) > 15 && entity.grounded;
    const frame = running ? Math.floor(time * 12) % 4 : 0;
    const legA = running ? [0, 2, 0, -2][frame] : 0;
    const legB = -legA;
    const arm = running ? [1, 0, -1, 0][frame] : 0;

    ctx.save();
    ctx.translate(Math.round(entity.x) + (entity.facing < 0 ? entity.w : 0), Math.round(entity.y));
    ctx.scale(entity.facing, 1);
    ctx.fillStyle = "#fff";

    ctx.fillRect(3, 0, 6, 6);
    ctx.fillRect(2, 1, 1, 4);
    ctx.fillRect(4, -1, 4, 1);
    ctx.fillStyle = "#000";
    ctx.fillRect(7, 2, 1, 1);
    ctx.fillRect(8, 5, 1, 1);

    ctx.fillStyle = "#fff";
    ctx.fillRect(2, 7, 8, 9);
    ctx.fillRect(1, 8 + arm, 2, 7);
    ctx.fillRect(9, 8 - arm, 2, 6);
    ctx.fillStyle = "#000";
    ctx.fillRect(4, 9, 4, 1);
    ctx.fillRect(5, 13, 4, 2);

    ctx.fillStyle = "#fff";
    if (!entity.grounded) {
      ctx.fillRect(2, 16, 3, 5);
      ctx.fillRect(7, 15, 3, 4);
      ctx.fillRect(7, 19, 5, 2);
    } else {
      ctx.fillRect(2 + legA, 16, 3, 5);
      ctx.fillRect(7 + legB, 16, 3, 5);
      ctx.fillRect(1 + legA, 20, 5, 2);
      ctx.fillRect(7 + legB, 20, 5, 2);
    }

    if (carrying) {
      ctx.fillRect(10, 7, 5, 2);
      drawLamp(11, -3, true);
    }
    ctx.restore();
  }

  function drawBoss(entity, time) {
    const running = Math.abs(entity.vx) > 15 && entity.grounded;
    const frame = running ? Math.floor(time * 13) % 4 : 0;
    const legA = running ? [0, 2, 0, -2][frame] : 0;
    const legB = -legA;

    ctx.save();
    ctx.translate(Math.round(entity.x) + (entity.facing < 0 ? entity.w : 0), Math.round(entity.y));
    ctx.scale(entity.facing, 1);

    ctx.fillStyle = "#fff";
    ctx.fillRect(2, 0, 8, 7);
    ctx.fillRect(1, 1, 1, 4);
    ctx.fillStyle = "#000";
    ctx.fillRect(2, 0, 8, 2);
    ctx.fillRect(3, 5, 5, 1);

    ctx.fillRect(1, 2, 5, 3);
    ctx.fillRect(6, 2, 5, 3);
    ctx.fillStyle = "#fff";
    ctx.fillRect(2, 3, 2, 1);
    ctx.fillRect(8, 3, 2, 1);
    ctx.fillStyle = "#000";
    ctx.fillRect(4, 3, 1, 1);
    ctx.fillRect(9, 3, 1, 1);

    ctx.fillStyle = "#fff";
    ctx.fillRect(1, 8, 10, 8);
    ctx.fillRect(0, 9 - legA, 2, 6);
    ctx.fillRect(10, 9 - legB, 2, 6);
    ctx.fillStyle = "#000";
    ctx.fillRect(3, 8, 6, 7);
    ctx.fillStyle = "#fff";
    ctx.fillRect(5, 8, 2, 5);
    ctx.fillRect(5, 13, 2, 2);
    ctx.fillStyle = "#000";
    ctx.fillRect(6, 9, 1, 4);

    ctx.fillStyle = "#fff";
    ctx.fillRect(2 + legA, 16, 3, 3);
    ctx.fillRect(7 + legB, 16, 3, 3);
    ctx.fillRect(1 + legA, 18, 5, 1);
    ctx.fillRect(7 + legB, 18, 5, 1);

    if (entity.stun > 0) {
      const y = -7 - (Math.floor(time * 8) % 2);
      ctx.fillStyle = "#fff";
      ctx.fillRect(1, y, 3, 1);
      ctx.fillRect(2, y - 1, 1, 3);
      ctx.fillRect(8, y - 2, 3, 1);
      ctx.fillRect(9, y - 3, 1, 3);
    }
    ctx.restore();
  }

  function drawDesigner(entity, time) {
    const running = Math.abs(entity.vx) > 15 && entity.grounded;
    const frame = running ? Math.floor(time * 12) % 4 : 0;
    const legA = running ? [0, 2, 0, -2][frame] : 0;
    const legB = -legA;

    ctx.save();
    ctx.translate(Math.round(entity.x) + (entity.facing < 0 ? entity.w : 0), Math.round(entity.y));
    ctx.scale(entity.facing, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(3, 0, 6, 6);
    ctx.fillRect(2, 1, 1, 4);
    ctx.fillStyle = "#000";
    ctx.fillRect(3, 0, 6, 2);
    ctx.fillRect(2, 1, 2, 9);
    ctx.fillRect(0, 3, 2, 7);
    ctx.fillRect(8, 2, 1, 1);
    ctx.fillRect(8, 5, 2, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(2, 7, 8, 6);
    ctx.fillRect(1, 12, 10, 4);
    ctx.fillRect(0, 8 + legA, 2, 6);
    ctx.fillRect(10, 8 - legB, 2, 6);
    ctx.fillStyle = "#000";
    ctx.fillRect(3, 10, 6, 1);
    ctx.fillRect(4, 14, 5, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(3 + legA, 16, 3, 3);
    ctx.fillRect(7 + legB, 16, 3, 3);
    ctx.fillRect(2 + legA, 18, 5, 1);
    ctx.fillRect(7 + legB, 18, 5, 1);

    if (entity.stun > 0) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(1, -7, 3, 1);
      ctx.fillRect(2, -8, 1, 3);
      ctx.fillRect(8, -9, 3, 1);
      ctx.fillRect(9, -10, 1, 3);
    }
    ctx.restore();
  }

  function drawLogistic(entity, time) {
    const running = Math.abs(entity.vx) > 15 && entity.grounded;
    const frame = running ? Math.floor(time * 11) % 4 : 0;
    const legA = running ? [0, 2, 0, -2][frame] : 0;
    const legB = -legA;

    ctx.save();
    ctx.translate(Math.round(entity.x) + (entity.facing < 0 ? entity.w : 0), Math.round(entity.y));
    ctx.scale(entity.facing, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(2, 1, 8, 6);
    ctx.fillStyle = "#000";
    ctx.fillRect(2, 0, 8, 2);
    ctx.fillRect(8, 2, 4, 1);
    ctx.fillRect(7, 3, 1, 1);
    ctx.fillRect(3, 5, 5, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(1, 8, 10, 8);
    ctx.fillRect(0, 9 + legA, 2, 6);
    ctx.fillRect(10, 9 - legB, 2, 6);
    ctx.fillStyle = "#000";
    ctx.fillRect(3, 8, 6, 8);
    ctx.fillStyle = "#fff";
    ctx.fillRect(3, 10, 6, 1);
    ctx.fillRect(3, 13, 6, 1);
    ctx.fillRect(2 + legA, 16, 3, 3);
    ctx.fillRect(7 + legB, 16, 3, 3);
    ctx.fillRect(1 + legA, 18, 5, 1);
    ctx.fillRect(7 + legB, 18, 5, 1);

    if (entity.stun > 0) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(1, -7, 3, 1);
      ctx.fillRect(2, -8, 1, 3);
      ctx.fillRect(8, -9, 3, 1);
      ctx.fillRect(9, -10, 1, 3);
    }
    ctx.restore();
  }

  function drawEgg(egg) {
    ctx.save();
    ctx.translate(Math.round(egg.x + 3), Math.round(egg.y + 4));
    ctx.rotate(egg.angle);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-2, -4, 4, 1);
    ctx.fillRect(-3, -3, 6, 5);
    ctx.fillRect(-2, 2, 4, 2);
    ctx.fillStyle = "#000";
    ctx.fillRect(-2, -2, 1, 2);
    ctx.restore();
  }

  function drawWorldLabels() {
    const definition = LEVELS[currentLevel];
    ctx.fillStyle = "#fff";
    ctx.font = "bold 7px 'Courier New', monospace";
    ctx.fillText("НАЧАЛО СМЕНЫ", 28, 214);
    ctx.fillText("НЕ СТОЯТЬ. РАБОТАТЬ.", Math.floor(worldWidth * 0.34), 214);
    ctx.fillText("СВЕТ — ЭТО РЕСУРС КОМПАНИИ", Math.max(600, lamp.x - 90), 214);
    ctx.font = "bold 10px 'Courier New', monospace";
    ctx.fillText(definition.name, Math.floor(worldWidth * 0.43), 82);
    ctx.fillRect(Math.floor(worldWidth * 0.43), 95, Math.min(180, definition.name.length * 6), 1);
  }

  function drawTargetIndicator() {
    if (!player || mode === "menu" || mode === "help") return;
    const targetX = player.hasLamp ? door.x + door.w / 2 : lamp.x + lamp.w / 2;
    const screenX = targetX - camera.x;
    if (screenX > 25 && screenX < WIDTH - 25) return;

    const right = screenX >= WIDTH - 25;
    const x = right ? WIDTH - 19 : 19;
    const y = 130;
    ctx.fillStyle = "#000";
    ctx.fillRect(x - 15, y - 15, 30, 31);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 15.5, y - 15.5, 31, 32);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 6px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(player.hasLamp ? "ВЫХОД" : "СВЕТ", x, y - 10);
    ctx.font = "bold 16px 'Courier New', monospace";
    ctx.fillText(right ? "→" : "←", x, y + 1);
    ctx.textAlign = "left";
  }

  function drawLevel(time) {
    drawSky(camera.x, time);
    const shakeX = shake > 0 ? Math.round((Math.random() - 0.5) * shake) : 0;
    const shakeY = shake > 0 ? Math.round((Math.random() - 0.5) * shake) : 0;

    ctx.save();
    ctx.translate(-Math.floor(camera.x) + shakeX, shakeY);

    drawWorldLabels();
    for (const ground of grounds) drawGround(ground);
    for (const ledge of ledges) drawLedge(ledge);
    drawDoor(time);
    drawLampObjective(time);

    if (boss) {
      drawBoss(boss, time);
      if (Math.abs(boss.x - player.x) < 180 && boss.stun <= 0 && speechSource !== boss) {
        ctx.fillStyle = "#fff";
        ctx.font = "bold 5px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillText("УЛЬТРАБОСС", boss.x + boss.w / 2, boss.y - 7);
        ctx.textAlign = "left";
      }
    }

    for (const hunter of hunters.slice(1)) {
      if (hunter.role === "designer") drawDesigner(hunter, time);
      else drawLogistic(hunter, time);

      if (Math.abs(hunter.x - player.x) < 180 && hunter.stun <= 0 && speechSource !== hunter) {
        ctx.fillStyle = "#fff";
        ctx.font = "bold 5px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillText(HUNTER_INFO[hunter.role].name, hunter.x + hunter.w / 2, hunter.y - 7);
        ctx.textAlign = "left";
      }
    }

    if (player) drawPlayer(player, time, player.hasLamp);
    for (const egg of eggs) drawEgg(egg);

    ctx.fillStyle = "#fff";
    for (const particle of particles) {
      ctx.fillRect(Math.round(particle.x), Math.round(particle.y), particle.size, particle.size);
    }

    ctx.restore();
    drawTargetIndicator();
  }

  function drawMenuScene(time) {
    drawSky(time * 7, time, true);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 232, WIDTH, 3);
    for (let x = 0; x < WIDTH; x += 16) {
      ctx.fillRect(x, 239, 8, 1);
      ctx.fillRect(x + 4, 246, 1, 1);
    }

    const fakePlayer = {
      x: 370 + Math.sin(time * 0.7) * 5,
      y: 210,
      w: 12,
      h: 22,
      vx: 90,
      vy: 0,
      facing: 1,
      grounded: true,
      invulnerable: 0
    };
    const fakeBoss = {
      x: 327 + Math.sin(time * 0.7) * 5,
      y: 213,
      w: 12,
      h: 19,
      vx: 80,
      facing: 1,
      grounded: true,
      stun: 0
    };
    drawBoss(fakeBoss, time);
    drawPlayer(fakePlayer, time, true);
  }

  function drawTree(x, groundY, scale = 1) {
    const crowns = [
      [-31, -112, 35, 28], [-10, -124, 39, 34], [14, -108, 34, 31],
      [-39, -91, 38, 31], [-12, -94, 48, 35], [20, -87, 28, 25]
    ];

    ctx.save();
    ctx.translate(Math.round(x), Math.round(groundY));
    ctx.scale(scale, scale);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-4, -78, 8, 78);
    ctx.fillStyle = "#000";
    ctx.fillRect(-2, -72, 4, 72);
    pixelLine(0, -58, -20, -86, "#fff");
    pixelLine(1, -65, 22, -93, "#fff");

    for (const [cx, cy, w, h] of crowns) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(cx, cy, w, h);
      ctx.fillStyle = "#000";
      ctx.fillRect(cx + 2, cy + 2, w - 4, h - 4);
      ctx.fillStyle = "#fff";
      for (let px = cx + 5; px < cx + w - 4; px += 9) {
        for (let py = cy + 5; py < cy + h - 4; py += 9) {
          if ((px + py) % 3 !== 0) ctx.fillRect(px, py, 2, 2);
        }
      }
    }
    ctx.restore();
  }

  function drawCigarette(entity, time) {
    const direction = entity.facing || 1;
    const cigaretteX = direction > 0 ? entity.x + entity.w + 4 : entity.x - 8;
    const cigaretteY = entity.y + 10;
    const tipX = direction > 0 ? cigaretteX + 5 : cigaretteX;

    ctx.fillStyle = "#fff";
    ctx.fillRect(Math.round(cigaretteX), Math.round(cigaretteY), 5, 1);
    ctx.fillRect(Math.round(tipX), Math.round(cigaretteY), 1, 2);
    for (let i = 0; i < 3; i += 1) {
      const rise = (time * 7 + i * 5) % 15;
      const drift = Math.round(Math.sin(time * 2 + i) * 3);
      ctx.fillRect(Math.round(tipX + drift), Math.round(cigaretteY - 4 - rise), i === 2 ? 1 : 2, 1);
    }
  }

  function drawBottle(entity, time) {
    const direction = entity.facing || 1;
    const bottleX = direction > 0 ? entity.x + entity.w + 5 : entity.x - 5;
    const bottleY = entity.y + 10;
    ctx.save();
    ctx.translate(Math.round(bottleX), Math.round(bottleY));
    ctx.rotate(direction * 0.2 + Math.sin(time * 2) * 0.06);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-1, -8, 3, 3);
    ctx.fillRect(-2, -6, 5, 2);
    ctx.fillRect(-3, -4, 6, 9);
    ctx.fillStyle = "#000";
    ctx.fillRect(-1, -3, 3, 5);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-2, 0, 5, 2);
    ctx.restore();
  }

  function drawTable(x, y) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(x, y, 58, 3);
    ctx.fillRect(x + 7, y + 3, 3, BREAK_GROUND_Y - y - 3);
    ctx.fillRect(x + 48, y + 3, 3, BREAK_GROUND_Y - y - 3);
    ctx.fillRect(x + 3, BREAK_GROUND_Y - 2, 12, 2);
    ctx.fillRect(x + 43, BREAK_GROUND_Y - 2, 12, 2);
    ctx.fillRect(x + 31, y - 7, 5, 7);
    ctx.fillRect(x + 33, y - 10, 2, 3);
    ctx.fillRect(x + 42, y - 4, 6, 4);
    ctx.fillStyle = "#000";
    ctx.fillRect(x + 43, y - 3, 4, 2);
  }

  function drawSeatedBackend(entity, time) {
    ctx.save();
    ctx.translate(Math.round(entity.x) + entity.w, Math.round(entity.y));
    ctx.scale(-1, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(9, 8, 2, 23);
    ctx.fillRect(0, 15, 11, 2);
    ctx.fillRect(0, 17, 2, 12);
    ctx.fillRect(2, 0, 8, 7);
    ctx.fillStyle = "#000";
    ctx.fillRect(2, 0, 8, 2);
    ctx.fillRect(7, 3, 1, 1);
    ctx.fillRect(3, 5, 5, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(1, 7, 10, 9);
    ctx.fillStyle = "#000";
    ctx.fillRect(3, 9, 6, 6);
    ctx.fillStyle = "#fff";
    ctx.fillRect(9, 9, 6, 2);
    ctx.fillRect(0, 15, 8, 3);
    ctx.fillRect(0, 17, 3, 4);
    ctx.fillRect(-1, 20, 5, 1);
    ctx.restore();
    drawBottle(entity, time);

  }

  function drawBackend(entity, time) {
    ctx.save();
    ctx.translate(Math.round(entity.x) + entity.w, Math.round(entity.y));
    ctx.scale(-1, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(2, 0, 8, 7);
    ctx.fillStyle = "#000";
    ctx.fillRect(2, 0, 8, 2);
    ctx.fillRect(7, 3, 1, 1);
    ctx.fillRect(3, 5, 5, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(1, 7, 10, 3);
    ctx.fillRect(0, 10, 12, 6);
    ctx.fillStyle = "#000";
    ctx.fillRect(3, 9, 6, 7);
    ctx.fillStyle = "#fff";
    ctx.fillRect(4, 9, 1, 5);
    ctx.fillRect(7, 9, 1, 5);
    ctx.fillRect(2, 16, 3, 4);
    ctx.fillRect(7, 16, 3, 4);
    ctx.fillRect(1, 19, 5, 1);
    ctx.fillRect(7, 19, 5, 1);
    ctx.fillRect(9, 9, 6, 2);
    ctx.restore();
    drawCigarette(entity, time);

  }

  function drawRacket(entity, time) {
    const direction = entity.facing || 1;
    const x = direction > 0 ? entity.x + entity.w + 6 : entity.x - 6;
    const y = entity.y + 9 + Math.sin(time * 5) * 3;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(direction * 0.35 + Math.sin(time * 5) * 0.2);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-1, 2, 2, 7);
    ctx.fillRect(-5, -5, 10, 8);
    ctx.fillStyle = "#000";
    ctx.fillRect(-3, -3, 6, 4);
    ctx.restore();
  }

  function drawTableTennisTable(x, y, width = 110) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(x, y, width, 3);
    ctx.fillRect(x + 8, y + 3, 3, BREAK_GROUND_Y - y - 3);
    ctx.fillRect(x + width - 11, y + 3, 3, BREAK_GROUND_Y - y - 3);
    ctx.fillRect(x + 3, BREAK_GROUND_Y - 2, 14, 2);
    ctx.fillRect(x + width - 17, BREAK_GROUND_Y - 2, 14, 2);
    ctx.fillRect(x + width / 2 - 1, y - 17, 2, 17);
    for (let lineY = y - 15; lineY < y; lineY += 4) {
      ctx.fillRect(x + width / 2 - 8, lineY, 16, 1);
    }
    ctx.fillRect(x + width / 2 - 8, y - 17, 16, 1);
  }

  function drawOfficeBackground() {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 164, breakWorldWidth, 1);
    for (let x = 30; x < breakWorldWidth; x += 155) {
      ctx.fillRect(x, 36, 72, 3);
      ctx.fillRect(x + 33, 39, 3, 5);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, 64.5, 112, 82);
      ctx.fillRect(x + 56, 65, 2, 81);
      ctx.fillRect(x + 1, 104, 110, 1);
      ctx.fillStyle = "#000";
      ctx.fillRect(x + 5, 70, 45, 29);
      ctx.fillRect(x + 63, 70, 43, 29);
      ctx.fillStyle = "#fff";
      for (let wx = x + 10; wx < x + 100; wx += 17) {
        ctx.fillRect(wx, 76, 3, 8);
        ctx.fillRect(wx + 3, 119, 5, 2);
      }
    }
  }

  function drawBreakScene(time) {
    const isKirov = breakScene.id === "kirov";
    const isOffice = breakScene.id === "office";
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = "#fff";
    if (!isOffice) {
      for (let i = 0; i < 22; i += 1) {
        const x = (i * 67 + 21) % WIDTH;
        const y = 20 + (i * 29) % 85;
        ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
      }
    }

    if (isKirov) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 174, WIDTH, 1);
      for (let y = 184; y < 222; y += 9) {
        for (let x = (y % 17); x < WIDTH; x += 38) {
          ctx.fillRect(x + Math.round(Math.sin(time + y) * 4), y, 18, 1);
        }
      }
      ctx.fillRect(0, 219, WIDTH, 2);
      for (let x = 8; x < WIDTH; x += 28) ctx.fillRect(x, 196, 2, 25);
      ctx.fillRect(0, 197, WIDTH, 1);
    }

    if (!isOffice) {
      ctx.save();
      ctx.translate(-Math.floor(camera.x * 0.2), 0);
      for (let x = 15; x < breakWorldWidth + 300; x += isKirov ? 145 : 105) {
        drawTree(x, 220, isKirov ? 0.45 : 0.55 + (x % 3) * 0.05);
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(-Math.floor(camera.x), 0);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, BREAK_GROUND_Y, breakWorldWidth, 2);
    for (let x = 0; x < breakWorldWidth; x += 18) {
      ctx.fillRect(x, BREAK_GROUND_Y + 7, 8, 1);
      ctx.fillRect(x + 5, BREAK_GROUND_Y - 4, 1, 3);
      ctx.fillRect(x + 12, BREAK_GROUND_Y + 13, 2, 1);
    }
    if (isOffice) {
      drawOfficeBackground();
      for (let x = 0; x < breakWorldWidth; x += 32) ctx.fillRect(x, BREAK_GROUND_Y + 10, 1, 12);
    }

    if (isKirov) {
      drawTree(105, BREAK_GROUND_Y, 0.85);
      drawTree(340, BREAK_GROUND_Y, 1.02);
      drawTree(755, BREAK_GROUND_Y, 1.2);
      drawTree(900, BREAK_GROUND_Y, 0.72);
    } else if (!isOffice) {
      drawTree(90, BREAK_GROUND_Y, 0.9);
      drawTree(285, BREAK_GROUND_Y, 1.05);
      drawTree(455, BREAK_GROUND_Y, 0.82);
      drawTree(650, BREAK_GROUND_Y, 1.18);
      drawTree(785, BREAK_GROUND_Y, 0.75);
    }

    if (backend && isOffice) {
      const tableX = backend.x - 130;
      const tableY = 211;
      const playing = breakPlayer?.playing;
      drawTableTennisTable(tableX, tableY);
      const manager = {
        ...backend,
        y: backend.y - (playing ? Math.abs(Math.sin(time * 5)) * 2 : 0),
        vx: playing ? 65 : 0,
        grounded: true,
        stun: 0
      };
      drawBoss(manager, time);
      if (playing) drawRacket(manager, time);
    } else if (backend && isKirov) {
      drawTable(backend.x - 62, 210);
      drawSeatedBackend(backend, time);
    } else if (backend) {
      drawBackend(backend, time);
    }
    if (breakPlayer) {
      const playing = isOffice && breakPlayer.playing;
      const renderPlayer = playing
        ? {
            ...breakPlayer,
            x: breakPlayer.x + Math.sin(time * 5) * 3,
            y: breakPlayer.y - Math.abs(Math.cos(time * 5)) * 2,
            vx: 70
          }
        : breakPlayer;
      drawPlayer(renderPlayer, time, breakPlayer.hasLamp);
      if (breakPlayer.smoking) drawCigarette(breakPlayer, time);
      if (breakPlayer.drinking) drawBottle(breakPlayer, time);
      if (playing) {
        drawRacket(renderPlayer, time + 0.4);
        const tableX = backend.x - 130;
        const phase = (time * 1.1) % 2;
        const progress = phase <= 1 ? phase : 2 - phase;
        const ballX = tableX + 6 + progress * 98;
        const ballY = 207 - Math.sin(progress * Math.PI) * 27;
        ctx.fillStyle = "#fff";
        ctx.fillRect(Math.round(ballX), Math.round(ballY), 3, 3);
      }
    }

    if (thrownObject) {
      ctx.save();
      ctx.translate(Math.round(thrownObject.x), Math.round(thrownObject.y));
      ctx.rotate(thrownObject.angle);
      ctx.fillStyle = "#fff";
      if (thrownObject.type === "bottle") {
        ctx.fillRect(-1, -8, 3, 3);
        ctx.fillRect(-3, -5, 6, 11);
        ctx.fillStyle = "#000";
        ctx.fillRect(-1, -3, 3, 6);
        ctx.fillStyle = "#fff";
        ctx.fillRect(-3, 0, 6, 2);
      } else if (thrownObject.type === "racket") {
        ctx.fillRect(-1, 1, 2, 8);
        ctx.fillRect(-5, -6, 10, 8);
        ctx.fillStyle = "#000";
        ctx.fillRect(-3, -4, 6, 4);
      } else {
        ctx.fillRect(-3, -1, 6, 2);
        ctx.fillStyle = "#000";
        ctx.fillRect(1, -1, 2, 2);
      }
      ctx.restore();
    }
    ctx.restore();

    const caption = breakScene.title;
    const captionWidth = Math.min(210, caption.length * 6 + 16);
    ctx.fillStyle = "#000";
    ctx.fillRect(8, 8, captionWidth, 20);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1;
    ctx.strokeRect(8.5, 8.5, captionWidth, 20);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 8px 'Courier New', monospace";
    ctx.fillText(caption, 15, 14);
  }

  function positionComicSpeech(element, entity) {
    if (element.hidden || !entity) return;

    const viewWidth = canvas.clientWidth;
    const viewHeight = canvas.clientHeight;
    const scaleX = viewWidth / WIDTH;
    const scaleY = viewHeight / HEIGHT;
    const anchorX = (entity.x + entity.w / 2 - camera.x) * scaleX;
    const anchorY = entity.y * scaleY;
    const bubbleWidth = element.offsetWidth;
    const bubbleHeight = element.offsetHeight;
    const gap = Math.max(11, 13 * scaleY);
    const minimumTop = Math.min(54, viewHeight * 0.2);

    const left = clamp(anchorX - bubbleWidth / 2, 8, Math.max(8, viewWidth - bubbleWidth - 8));
    const aboveTop = anchorY - bubbleHeight - gap;
    const below = aboveTop < minimumTop;
    const preferredTop = below ? (entity.y + entity.h) * scaleY + gap : aboveTop;
    const top = clamp(preferredTop, 8, Math.max(8, viewHeight - bubbleHeight - 8));
    const tailX = clamp(anchorX - left, 20, bubbleWidth - 20);

    element.style.left = `${Math.round(left)}px`;
    element.style.top = `${Math.round(top)}px`;
    element.style.setProperty("--tail-x", `${Math.round(tailX)}px`);
    element.classList.toggle("bubble-below", below);
  }

  function positionBackendNametag() {
    const element = ui.backendNametag;
    const inBreak = mode === "breakWalk" || mode === "breakDialogue" || mode === "breakEnd";
    if (!inBreak || !backend) {
      element.hidden = true;
      return;
    }

    const canvasX = backend.x + backend.w / 2 - camera.x;
    if (canvasX < -25 || canvasX > WIDTH + 25) {
      element.hidden = true;
      return;
    }

    element.hidden = false;
    const scaleX = canvas.clientWidth / WIDTH;
    const scaleY = canvas.clientHeight / HEIGHT;
    const anchorX = canvasX * scaleX;
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    const left = clamp(anchorX - width / 2, 6, Math.max(6, canvas.clientWidth - width - 6));
    const preferredTop = backend.y * scaleY - height - Math.max(10, 12 * scaleY);
    const top = clamp(preferredTop, 6, Math.max(6, canvas.clientHeight - height - 6));
    const tailX = clamp(anchorX - left, 10, width - 10);

    element.style.left = `${Math.round(left)}px`;
    element.style.top = `${Math.round(top)}px`;
    element.style.setProperty("--nametag-tail-x", `${Math.round(tailX)}px`);
  }

  function positionComicBubbles() {
    if (!portraitConsoleQuery.matches) {
      positionComicSpeech(ui.speech, speechSource || boss);
      positionComicSpeech(ui.playerSpeech, player);
    }
    positionBackendNametag();
  }

  function render(time) {
    if (mode === "menu" || mode === "help" || mode === "levels") drawMenuScene(time);
    else if (mode === "breakWalk" || mode === "breakDialogue" || mode === "breakEnd") drawBreakScene(time);
    else drawLevel(time);
    positionComicBubbles();
  }

  function frame(now) {
    const delta = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (mode === "playing" || mode === "breakWalk" || mode === "breakDialogue" || mode === "breakEnd") {
      accumulator += delta;
      while (accumulator >= STEP) {
        if (mode === "playing") update(STEP);
        else updateBreak(STEP);
        accumulator -= STEP;
        if (mode !== "playing" && mode !== "breakWalk" && mode !== "breakDialogue" && mode !== "breakEnd") {
          accumulator = 0;
          break;
        }
      }
    } else {
      accumulator = 0;
    }

    render(now / 1000);
    requestAnimationFrame(frame);
  }

  function pressAction(action) {
    if (mode === "breakWalk" || mode === "breakDialogue" || mode === "breakEnd") {
      if (mode === "breakWalk" && action === "left") input.left = true;
      if (mode === "breakWalk" && action === "right") input.right = true;
      if (action === "jump") {
        if (mode === "breakWalk") startBreakConversation();
        else if (mode === "breakDialogue") advanceBreakDialogue();
      }
      return;
    }
    if (mode !== "playing") return;
    if (action === "left") input.left = true;
    if (action === "right") input.right = true;
    if (action === "jump") {
      input.jump = true;
      input.jumpBuffer = 0.13;
    }
    if (action === "throw") input.throwQueued = true;
  }

  function releaseAction(action) {
    if (action === "left") input.left = false;
    if (action === "right") input.right = false;
    if (action === "jump") input.jump = false;
  }

  const keyActions = {
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right",
    ArrowUp: "jump",
    KeyW: "jump",
    Space: "jump",
    KeyX: "throw",
    KeyK: "throw"
  };

  window.addEventListener("keydown", (event) => {
    if (mode === "guess") {
      if (event.code === "Digit1" || event.code === "Numpad1") answerGuess("telegram");
      if (event.code === "Digit2" || event.code === "Numpad2") answerGuess("whatsapp");
      return;
    }

    if (mode === "breakWalk" || mode === "breakDialogue" || mode === "breakEnd") {
      if (mode === "breakWalk" && (event.code === "ArrowLeft" || event.code === "KeyA")) input.left = true;
      if (mode === "breakWalk" && (event.code === "ArrowRight" || event.code === "KeyD")) input.right = true;
      if (["ArrowLeft", "ArrowRight", "KeyA", "KeyD", "Space"].includes(event.code)) event.preventDefault();
      if (!event.repeat && (event.code === "KeyE" || event.code === "Space" || event.code === "Enter")) {
        event.preventDefault();
        if (mode === "breakWalk") startBreakConversation();
        else if (mode === "breakDialogue") advanceBreakDialogue();
      }
      return;
    }

    if (mode === "menu" && (event.code === "Enter" || event.code === "Space")) {
      event.preventDefault();
      startGame();
      return;
    }

    if ((mode === "won" || mode === "lost") && event.code === "Enter") {
      startGame();
      return;
    }

    if ((mode === "help" || mode === "levels") && event.code === "Escape") {
      showMenu();
      return;
    }

    if (mode === "paused" && (event.code === "Escape" || event.code === "KeyP")) {
      event.preventDefault();
      resumeGame();
      return;
    }

    if (mode !== "playing") return;

    if (event.code === "Escape" || event.code === "KeyP") {
      event.preventDefault();
      pauseGame();
      return;
    }
    if (event.code === "KeyR") {
      startGame();
      return;
    }
    if (event.code === "KeyM") {
      toggleSound();
      return;
    }

    const action = keyActions[event.code];
    if (action) {
      event.preventDefault();
      if (!event.repeat || action === "left" || action === "right") pressAction(action);
    }
  });

  window.addEventListener("keyup", (event) => {
    const action = keyActions[event.code];
    if (action && action !== "throw") releaseAction(action);
  });

  window.addEventListener("blur", () => {
    if (mode === "playing") pauseGame();
    clearInput();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && mode === "playing") pauseGame();
  });

  document.querySelectorAll(".touch-controls button").forEach((button) => {
    const action = button.dataset.action;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      button.classList.add("is-pressed");
      pressAction(action);
    });
    const release = (event) => {
      event.preventDefault();
      button.classList.remove("is-pressed");
      releaseAction(action);
    };
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("contextmenu", (event) => event.preventDefault());
  });

  document.querySelectorAll("[data-difficulty]").forEach((button) => {
    button.addEventListener("click", () => setDifficulty(Number(button.dataset.difficulty)));
  });
  document.getElementById("start-button").addEventListener("click", () => startGame());
  document.getElementById("help-start-button").addEventListener("click", () => startGame());
  document.getElementById("help-button").addEventListener("click", showHelp);
  document.getElementById("help-back-button").addEventListener("click", showMenu);
  document.getElementById("level-select-button").addEventListener("click", showLevels);
  document.getElementById("levels-back-button").addEventListener("click", showMenu);
  document.getElementById("pause-button").addEventListener("click", pauseGame);
  document.getElementById("sound-button").addEventListener("click", toggleSound);
  document.getElementById("resume-button").addEventListener("click", resumeGame);
  document.getElementById("pause-restart-button").addEventListener("click", () => startGame());
  document.getElementById("pause-levels-button").addEventListener("click", showLevels);
  document.getElementById("pause-menu-button").addEventListener("click", showMenu);
  document.getElementById("telegram-button").addEventListener("click", () => answerGuess("telegram"));
  document.getElementById("whatsapp-button").addEventListener("click", () => answerGuess("whatsapp"));
  document.getElementById("break-dialogue").addEventListener("click", advanceBreakDialogue);
  document.getElementById("next-level-button").addEventListener("click", startNextStage);
  document.getElementById("restart-button").addEventListener("click", () => startGame());
  document.getElementById("result-menu-button").addEventListener("click", showMenu);

  const portraitConsoleQuery = window.matchMedia("(max-width: 680px) and (orientation: portrait), (pointer: coarse) and (orientation: portrait)");

  function placeMobileInterface() {
    const gameFrame = document.getElementById("game-frame");
    const dockedScreens = [ui.menu, ui.levels, ui.help, ui.pause, ui.guess, ui.result, ui.breakDialogue];

    if (portraitConsoleQuery.matches) {
      const screenSlot = document.getElementById("console-screen-slot");
      const logSlot = document.getElementById("console-log-slot");
      const controlsSlot = document.getElementById("console-controls-slot");
      screenSlot.append(...dockedScreens);
      logSlot.appendChild(ui.dialogueLog);
      controlsSlot.appendChild(ui.touch);
    } else {
      gameFrame.appendChild(ui.dialogueLog);
      gameFrame.append(...dockedScreens);
      gameFrame.appendChild(ui.touch);
    }
  }

  function handleConsoleLayoutChange() {
    clearInput();
    placeMobileInterface();
  }

  if (typeof portraitConsoleQuery.addEventListener === "function") {
    portraitConsoleQuery.addEventListener("change", handleConsoleLayoutChange);
  } else {
    portraitConsoleQuery.addListener(handleConsoleLayoutChange);
  }

  placeMobileInterface();
  setDifficulty(currentDifficulty);
  showMenu();
  requestAnimationFrame(frame);
})();
