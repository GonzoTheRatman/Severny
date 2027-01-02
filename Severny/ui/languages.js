const english={
 "Журнал смены":"Shift log","Сесть в свою машину":"Get in your car","Ваша машина":"Your car",
 "Дозиметр":"Dosimeter","Предел шкалы. Запись сохранена.":"Off the scale. Reading logged.",
 "06:00 · Первая смена":"06:00 · First shift",
 "Первый день на АЭС. Пальто и пропуск у двери.":"First day at the plant. I left my coat and pass by the door.",
 "Ключи в зажигании":"In the car","Надеюсь, ржаной ещё не раскупили.":"I hope they’ve still got some rye left.",
 "Купить ржаной хлеб": "Buy a loaf of rye",
 "Продавщица": "Shopkeeper",
 "Держи. Ещё тёплый, только из пекарни.": "Here you are. Feel that? Still warm.",
 "Отнести хлеб бабушке": "Bring the bread to Grandma",
 "Бабушка": "Grandma",
 "Спасибо, солнышко. Садись, я как раз чай заварила.": "Oh, you got a warm one! Sit down, love. I’ll pour the tea.",
 "Позже, за чаем": "Grandma",
 "«Уже темно. Иди домой через двор, там фонари горят».": "Look how dark it’s got. Go through the courtyard, love. The lamps are on.",
 "Вернуться домой": "Head home",
 "Глава I   /   Хлеб": "Chapter I   /   Bread",
 "Шесть утра. За окном просыпается Северный.": "Six o’clock. Severny is just waking up.",
 "14:30　·　Бабушка по телефону": "14:30　·　Grandma calling",
 "«Забежишь за хлебом? Мне бы буханку ржаного. А я поставлю чайник».": "Sweetheart, could you bring me a loaf of rye? I’ll put the kettle on.",
 "Сначала дело": "First things first",
 "Бабушка ждёт хлеб к ужину.": "I promised Grandma I’d bring her bread for supper.",
 "Возьми в магазине ржаной, ладно?": "A loaf of rye, if they’ve got any left.",
 "Шарф поправь. На улице метёт.": "Here, let me tuck your scarf in. It’s coming down thick out there.",
 "Выйти из квартиры": "Leave the apartment",
 "Бабушка на кухне": "Find Grandma in the kitchen",
 "Кровать у дальней стены слева": "Bed · back left corner",
 "Спуститься на первый этаж": "Go to the ground floor",
 "Выйти во двор": "Go outside",
 "Квартира № ": "Apartment ",
 "Прилавок «Хлеб»": "Bread counter · ХЛЕБ",
 "Выйти из магазина": "Leave the store",
 "Магазин «Продукты»": "Grocery store · ПРОДУКТЫ",
 "Дом 1 · подъезд 1 · этаж 9 · кв. 17": "Block 1 · Entrance 1 · Floor 9 · Apt. 17",
 "Дом 2 · подъезд 2 · кв. 19": "Block 2 · Entrance 2 · Apt. 19",
 "I　/　Хлеб　 ·　": "I　/　Bread　 ·　",
 "Хлеб × 1": "Bread × 1",
 "Вечер": "Evening",
 " м": " m",
 "Купить ржаной хлеб · 30 ₽": "Buy a loaf of rye · 30 ₽",
 "Отдать хлеб бабушке": "Give Grandma the bread",
 "Поговорить с бабушкой": "Talk to Grandma",
 "Войти в школу": "Enter school",
 "Выйти на улицу": "Go outside",
 "Войти в столовую": "Enter canteen",
 "Войти на АЭС": "Enter power plant",
 "Войти на почту": "Enter post office",
 "Войти в аптеку": "Enter pharmacy",
 "Войти в Дом культуры": "Enter the House of Culture",
 "Войти в магазин": "Enter store",
 "Сесть в машину": "Get in the car",
 "Телевизор": "TV",
 "Лечь спать": "Go to sleep",
 "Сначала отнести хлеб": "Deliver the bread first",
 "Ещё не время спать": "It’s too early to sleep",
 "Войти": "Enter",
 "Воспользоваться лифтом": "Use elevator",
 "Открыть дверь": "Open door",
 "Продолжить": "Continue",
 "Начать историю": "Start story",
 "Новая Земля, российская Арктика": "Novaya Zemlya, Russian Arctic",
 "Российская Арктика - Атомград 322": "Russian Arctic - Atomgrad 322",
 "Российская Арктика - Атомград 322　 /　 Декабрь": "Russian Arctic - Atomgrad 322　 /　 December",
 "Северный": "Severny",
 "Движение": "Move",
 "Мышь": "Mouse",
 "Обзор": "Look",
 "Быстрее": "Run",
 "Действие": "Interact",
 "Фонарик": "Flashlight",
 "Карта": "Map",
 "Часы": "Watch",
 "Пауза": "Pause",
 "Язык": "Language",
 "Вы здесь": "You are here",
 "Повторить попытку": "Try again",
 "Хранилище браузера недоступно. Прогресс сохранится только до конца этой сессии.": "Browser storage unavailable. Progress will only last for this session."
};
let titleReady=false,booted=false,language='en',utterance=null;
const tr=text=>language==='en'?(english[text]??text):text;
const languageKey='severny.language';
try{if(localStorage.getItem(languageKey)==='ru')language='ru'}catch{}

Object.assign(english,{
 "Загрузка города": "Loading town",
 "Инициализация": "Initializing",
 "Запуск игры": "Starting game",
 "Звуки": "Sound effects",
 "Текстуры": "Textures",
 "Загрузка текстур": "Loading textures",
 "Зерно текстур": "Texture grain",
 "Текстуры атласов": "Atlas textures",
 "Текстуры земли": "Ground textures",
 "Подготовка теней": "Preparing shadows",
 "Салон автомобиля": "Car interior",
 "Буферы улиц": "Street buffers",
 "Компиляция улиц": "Compiling streets",
 "Шейдеры изображения": "Render shaders",
 "Зеркала автомобиля": "Car mirrors",
 "Подготовка кадра": "Preparing frame",
 "Рельеф материалов": "Material relief",
 "Геометрия города": "Town geometry",
 "Материалы": "Materials",
 "Районы и дома": "Districts and buildings",
 "Интерьеры": "Interiors",
 "Оборудование": "Equipment",
 "Строим город": "Building town",
 "Сажаем деревья": "Planting trees",
 "Шейдеры": "Shaders",
 "Улица и транспорт": "Streets and vehicles",
 "Отделка квартир": "Apartment finishes",
 "Мебель и предметы": "Furniture and belongings",
 "Эффекты и снаряжение": "Effects and equipment",
 "Жители и транспорт": "Residents and vehicles",
 "Освещение и тени": "Lighting and shadows",
 "Буферы изображения": "Render buffers",
 "Подготовка изображения": "Preparing rendering",
 "Бумажная карта Северного": "Paper map of Severny",
 "ПЛАН ГОРОДА": "TOWN MAP",
 "Северный    /    План города": "Severny    /    Town map",
 "    /    Дом ": "    /    Block ",
 "    /    Этаж ": "    /    Floor ",
 "    /    Кв. ": "    /    Apt. ",
 "Старое кладбище": "Old cemetery",
 "Северная АЭС": "Severnaya NPP",
 "Железная дорога": "Railway",
 "Берёзовый переулок": "Birch Lane",
 "Гагарина": "Gagarin St.",
 "Высокий берег": "High Bank",
 "Речной посёлок": "Riverside",
 "Школьный переулок": "School Lane",
 "Проспект": "The Avenue",
 "Котельный посёлок": "Boiler District",
 "Сосновый край": "Pine Grove",
 "Школа": "School",
 "Столовая": "Canteen",
 "Почта": "Post office",
 "Аптека": "Pharmacy",
 "Магазин": "Store",
 "Дом культуры": "House of Culture",
 "Мемориал": "Memorial",
 "100 м": "100 m",
 "С Е В Е Р": "N O R T H",
 "КВАРЦ": "QUARTZ",
 "24 Ч": "24 H",
 "ВРЕМЯ": "TIME",
 "Э Л Е К Т Р О Н И К А": "E L E C T R O N I C S",
 "Л И Ф Т": "L I F T",
 "Э Т А Ж": "F L O O R",
 "км/ч": "km/h",
 "Остановитесь, чтобы выйти": "Stop to get out",
 "Переставьте машину на свободное место": "Move the car to an open spot",
 "Начать заново": "Restart story",
 "Начать историю заново?": "Restart the story?",
 "Текущее сохранение будет удалено. Игра начнётся со вступительного ролика.": "This will erase your current save and replay the opening cinematic.",
 "Отмена": "Cancel",
 "Язык": "Language",
 "Прилавок откроется в ": "Bread counter opens at ",
 "Бабушка спит до 07:00": "Grandma sleeps until 07:00",
 "Лечь спать можно с 19:00": "You can sleep from 19:00",
 "Завтра в ": "Tomorrow at ",
 "Хлебный отдел": "Bread counter",
 "Режим сна": "Bedtime",
 "Бабушка на кухне с 07:00": "Grandma is in the kitchen from 07:00",
 "Прилавок работает до ": "Bread counter open until ",
 "Карта города": "Town map",
 "Прилавок «Хлеб»": "Bread counter",
 "Магазин «Продукты»": "Grocery store",
 "ЗАГРУЗКА ГОРОДА": "LOADING TOWN",
 "ИНИЦИАЛИЗАЦИЯ": "INITIALIZING",
 "ТЕКСТУРЫ": "TEXTURES",
 "МАТЕРИАЛЫ": "MATERIALS",
 "РАЙОНЫ И ДОМА": "DISTRICTS AND BUILDINGS",
 "ИНТЕРЬЕРЫ": "INTERIORS",
 "ОБОРУДОВАНИЕ": "EQUIPMENT",
 "СТРОИМ ГОРОД": "BUILDING TOWN",
 "САЖАЕМ ДЕРЕВЬЯ": "PLANTING TREES",
 "ШЕЙДЕРЫ": "SHADERS",
 "УЛИЦА И ТРАНСПОРТ": "STREETS AND VEHICLES",
 "БУМАЖНАЯ КАРТА СЕВЕРНОГО": "PAPER MAP OF СЕВЕРНЫЙ",
 "СЕВЕРНЫЙ    /    ПЛАН ГОРОДА": "СЕВЕРНЫЙ    /    TOWN MAP",
 "    /    ДОМ ": "    /    BLOCK ",
 "    /    ЭТАЖ ": "    /    FLOOR ",
 "    /    КВ. ": "    /    APT. ",
 "СТАРОЕ КЛАДБИЩЕ": "OLD CEMETERY",
 "СЕВЕРНАЯ АЭС": "SEVERNAYA NPP",
 "ЖЕЛЕЗНАЯ ДОРОГА": "RAILWAY",
 "БЕРЁЗОВЫЙ ПЕРЕУЛОК": "BIRCH LANE",
 "ГАГАРИНА": "GAGARIN ST.",
 "ВЫСОКИЙ БЕРЕГ": "HIGH BANK",
 "РЕЧНОЙ ПОСЁЛОК": "RIVERSIDE",
 "ШКОЛЬНЫЙ ПЕРЕУЛОК": "SCHOOL LANE",
 "ПРОСПЕКТ": "THE AVENUE",
 "КОТЕЛЬНЫЙ ПОСЁЛОК": "BOILER DISTRICT",
 "СОСНОВЫЙ КРАЙ": "PINE GROVE",
 "ШКОЛА": "SCHOOL",
 "СТОЛОВАЯ": "CANTEEN",
 "ПОЧТА": "POST OFFICE",
 "АПТЕКА": "PHARMACY",
 "МАГАЗИН": "STORE",
 "ДОМ КУЛЬТУРЫ": "HOUSE OF CULTURE",
 "МЕМОРИАЛ": "MEMORIAL",
 "100 М": "100 M",
 "КМ/Ч": "KM/H",
 "ОСТАНОВИТЕСЬ, ЧТОБЫ ВЫЙТИ": "STOP TO GET OUT",
 "ПЕРЕСТАВЬТЕ МАШИНУ НА СВОБОДНОЕ МЕСТО": "MOVE THE CAR TO AN OPEN SPOT",
 "НАЧАТЬ ЗАНОВО": "RESTART STORY",
 "НАЧАТЬ ИСТОРИЮ ЗАНОВО?": "RESTART THE STORY?",
 "ТЕКУЩЕЕ СОХРАНЕНИЕ БУДЕТ УДАЛЕНО. ИГРА НАЧНЁТСЯ СО ВСТУПИТЕЛЬНОГО РОЛИКА.": "THIS WILL ERASE YOUR CURRENT SAVE AND REPLAY THE OPENING CINEMATIC.",
 "ОТМЕНА": "CANCEL",
 "ЯЗЫК": "LANGUAGE",
 "ПРИЛАВОК ОТКРОЕТСЯ В ": "BREAD COUNTER OPENS AT ",
 "БАБУШКА СПИТ ДО 07:00": "GRANDMA SLEEPS UNTIL 07:00",
 "ЛЕЧЬ СПАТЬ МОЖНО С 19:00": "YOU CAN SLEEP FROM 19:00",
 "ЗАВТРА В ": "TOMORROW AT ",
 "ХЛЕБНЫЙ ОТДЕЛ": "BREAD COUNTER",
 "РЕЖИМ СНА": "BEDTIME",
 "БАБУШКА НА КУХНЕ С 07:00": "GRANDMA IS IN THE KITCHEN FROM 07:00",
 "ПРИЛАВОК РАБОТАЕТ ДО ": "BREAD COUNTER OPEN UNTIL ",
 "КАРТА ГОРОДА": "TOWN MAP",
 "ПРИЛАВОК «ХЛЕБ»": "BREAD COUNTER",
 "МАГАЗИН «ПРОДУКТЫ»": "GROCERY STORE"
});
let progressLabel='Загрузка города',resetting=false,autoFilm=false,redrawGauges=null;
function menuLanguage(){
 document.documentElement.lang=language;document.title=tr('Северный');
 $('languages').setAttribute('aria-label',tr('Язык'));
 $('sheet').setAttribute('aria-label',tr('Бумажная карта Северного'));
 for(const el of document.querySelectorAll('[data-ui]'))el.textContent=tr(el.dataset.ui);

}
function renderSpeech(){
 if(!utterance)return;
 const resolve=value=>Array.isArray(value)?bi(...value):tr(value);
 $('speaker').textContent=resolve(utterance[0]);$('line').textContent=resolve(utterance[1]);
}
function setLanguage(lang){
 language=lang;menuLanguage();
 try{localStorage.setItem(languageKey,lang)}catch{}
 for(const b of document.querySelectorAll('#languages button'))b.setAttribute('aria-pressed',String(b.lang===lang));
 $('region').textContent=tr('Российская Арктика - Атомград 322');
 $('caption').firstChild.textContent=tr('Российская Арктика - Атомград 322　 /　 Декабрь');
 $('caption').lastChild.textContent=document.querySelector('h1').textContent=tr('Северный');
 if(booted)refreshTitle();else if(titleReady)drawTitle();
 if(!booted)return;
 renderSpeech();
 displayMinute=-1;redrawGauges?.();
 if(lift){paintButtons();if(active)liftHint()}
 if(driving&&$('hint').textContent){
  const msg=$('hint').textContent;
  $('hint').textContent=tr(Object.keys(english).find(k=>english[k]===msg)||msg);
 }
 if(saveBlocked)storageUnavailable();
 if(tool==='record')drawRecord();
 if(tool==='workshop')drawOrder();
 if(tool==='gym')drawGymTrainer();
 if(tool==='map')drawMap();
 if(!lift&&!driving){target=null;$('hint').textContent=''}
}
$('languages').onclick=e=>{
 e.stopPropagation();
 if(e.target.matches('button')){setLanguage(e.target.lang);e.target.blur()}
};
setLanguage(language);
const bi=(ru,en)=>language==='en'?en:ru;
