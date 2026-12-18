/* Наполнение приглашения. Личные данные и тексты можно добавить после согласования макета. */
window.WEDDING_CONTENT = {
  couple: { bride: "Полина", groom: "Юрий" },
  date: "2027-08-14",

  // Встреча гостей — 14 августа в 15:00 по московскому времени.
  countdownTo: "2027-08-14T15:00:00+03:00",

  guest: { greeting: "Дорогие", names: "гости" },
  invitation: [
    "Совсем скоро в нашей жизни наступит особенный день — день рождения нашей семьи.",
    "Мы будем счастливы, если вы проведёте его вместе с нами."
  ],

  photo: "assets/wedding-rings.png",
  photoAlt: "Обручальные кольца на свадебном приглашении",
  photoCaption: "Наш день. Наша маленькая вечность.",

  venue: {
    name: "База отдыха «Бригантина»",
    address: "Липецкая область, Грязинский район, Казинский сельсовет, село Казинка",
    photo: "assets/venue-brigantina.png",
    mapUrl: "https://yandex.ru/maps/9/lipetsk/?ll=39.796189%2C52.541198&mode=routes&rtext=~52.563980%2C39.769974&rtt=auto&ruri=~ymapsbm1%3A%2F%2Forg%3Foid%3D1043433623&z=12"
  },

  schedule: [
    { time: "15:00", title: "Сбор гостей и welcome-зона" },
    { time: "15:30", title: "Выездная регистрация" },
    { time: "16:30", title: "Начало банкета" }
  ],

  dresscode: {
    groups: [
      {
        title: "Леди,",
        text: "Мы не задаём определённую палитру — будем рады вашему индивидуальному стилю.",
        emphasis: "Пожалуйста, избегайте красного, белого и чёрного в одежде."
      },
      {
        title: "Джентльмены,",
        text: "Для вас ограничений по цветам нет. Главное — чувствовать себя комфортно."
      }
    ]
  },

  wishes: [
    "Нам будет очень приятно услышать ваши тёплые пожелания. Если хотите поздравить нас иначе, будем благодарны за вклад в бюджет молодой семьи.",
    "Цветы – это прекрасно, но, чтобы не переживать за их судьбу после праздника, мы будем рады, если вместо букета вы подарите бутылочку вашего любимого напитка. Это добавит ещё больше тепла нашему вечеру!"
  ],

  contacts: [
    { role: "Невеста", name: "Полина", phone: "+7 (910) 358-09-08", telegram: "" },
    { role: "Жених", name: "Юрий", phone: "+7 (919) 165-30-87", telegram: "" }
  ],

  music: {
    title: "Perfect",
    artist: "Ed Sheeran",
    // Студийная версия, аудиофайл предоставлен Полиной.
    // Начинаем с начала при первом открытии письма, после паузы продолжаем с того же места.
    src: "assets/perfect.mp3",
    volume: 0.3,
    playOnOpen: true
  }
};

/*
  Изображение assets/wax-seal.png создано встроенным imagegen.
  Промпт генерации:
  Create a single photorealistic cream ivory wax seal for a refined wedding
  invitation website. Straight-on overhead view, perfectly round overall with
  a gently irregular hand-poured wax perimeter and a raised ring. Fine embossed
  olive or wildflower sprig at the center, with a very small embossed heart
  underneath. No text, no letters, no initials. Warm ivory beeswax, subtle
  translucent edges, convincing detailed wax surface, elegant soft natural
  lighting from upper left, delicate realistic shadows confined to the object.
  No envelope, no paper, no frame, no surrounding objects. Isolated object on a
  genuinely transparent background, centered, occupying about 85 percent of
  square canvas. Sophisticated tactile wedding stationery, quiet luxury editorial
  photography. Keep all wax cream ivory, no red or gold.
*/
