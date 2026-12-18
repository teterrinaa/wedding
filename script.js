(() => {
  "use strict";

  const content = window.WEDDING_CONTENT;
  const byId = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const envelope = byId("envelope");
  const invitation = byId("invitation");
  const openButton = byId("open-invitation");
  const replayButton = byId("replay-envelope");
  const audio = byId("wedding-audio");
  const musicButton = byId("music-toggle");
  let openingTimeout;
  let invitationOpened = false;

  if (!content) return;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  function paragraph(text, className = "") {
    const element = document.createElement("p");
    element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function setPhoto(container, path, alt) {
    if (!path) return;
    const image = new Image();
    image.alt = alt;
    image.loading = "lazy";
    image.decoding = "async";
    image.src = path;
    container.replaceChildren(image);
  }

  function inferGreeting(names, gender) {
    if (/[,;&]|\sи\s|^семья(?:\s|$)/iu.test(names)) return "Дорогие";
    if (gender === "female") return "Дорогая";
    if (gender === "male") return "Дорогой";
    // Для неоднозначных имён (Саша, Женя) в персональной ссылке задаётся greeting или gender.
    const firstName = names.split(/\s+/u)[0].toLocaleLowerCase("ru");
    const masculineExceptions = ["никита", "илья", "кузьма", "фома", "савва", "лука", "добрыня"];
    if (masculineExceptions.includes(firstName)) return "Дорогой";
    if (firstName === "любовь" || /[ая]$/u.test(firstName)) return "Дорогая";
    if (/[бвгджзйклмнпрстфхцчшщь]$/u.test(firstName)) return "Дорогой";
    return content.guest.greeting;
  }

  function fitGuestNames() {
    const heading = byId("guest-names");
    heading.style.removeProperty("font-size");
    const style = getComputedStyle(heading);
    const context = document.createElement("canvas").getContext("2d");
    if (!context || !heading.clientWidth) return;
    context.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
    const widestWord = Math.max(...heading.textContent.split(/\s+/u).map((word) => context.measureText(word).width));
    const availableWidth = heading.clientWidth * 0.88;
    if (widestWord > availableWidth) {
      heading.style.fontSize = Math.floor(parseFloat(style.fontSize) * availableWidth / widestWord) + "px";
    }
  }

  function updateGuest() {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const query = new URLSearchParams(window.location.search);
    const guestNames = fragment.get("to") || query.get("to");
    const fullGreeting = fragment.get("text") || query.get("text");
    const prefix = fragment.get("greeting") || query.get("greeting");
    const gender = fragment.get("gender") || query.get("gender");

    let names = (fullGreeting || guestNames || content.guest.names).trim().slice(0, 180).replace(/!+$/u, "");
    let greeting = prefix || (guestNames ? inferGreeting(names, gender) : content.guest.greeting);
    const complete = names.match(/^(Дорогие|Дорогая|Дорогой|Уважаемые|Уважаемая|Уважаемый|Любимые)\s+(.+)$/iu);
    if (complete) {
      greeting = complete[1];
      names = complete[2];
    } else if (fullGreeting) {
      greeting = "";
    }
    if (!names) return;
    byId("guest-names").textContent = names;
    fitGuestNames();
    byId("guest-greeting").textContent = greeting.slice(0, 60);
    byId("guest-greeting").hidden = !greeting;
  }

  byId("guest-greeting").textContent = content.guest.greeting;
  byId("guest-names").textContent = content.guest.names;
  updateGuest();
  window.addEventListener("hashchange", updateGuest);
  window.addEventListener("resize", fitGuestNames);
  document.fonts.ready.then(fitGuestNames);

  // Внутренние переходы сохраняют персональные данные после # в адресе страницы.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = byId(link.getAttribute("href").slice(1));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
    });
  });

  byId("invitation-copy").replaceChildren(...content.invitation.map((text) => paragraph(text)));
  const conjunction = document.createElement("span");
  conjunction.className = "script";
  conjunction.textContent = "и";
  byId("couple-names").replaceChildren(content.couple.bride + " ", conjunction, " " + content.couple.groom);
  setPhoto(byId("couple-photo"), content.photo, content.photoAlt || content.couple.bride + " и " + content.couple.groom);
  document.querySelector(".photo-frame figcaption").textContent = content.photoCaption;

  function buildCalendar() {
    const [year, month, weddingDay] = content.date.split("-").map(Number);
    const weekday = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
    const numberOfDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const days = document.createDocumentFragment();

    for (let index = 0; index < weekday; index += 1) {
      const blank = document.createElement("span");
      blank.className = "calendar__blank";
      blank.setAttribute("aria-hidden", "true");
      days.append(blank);
    }
    for (let day = 1; day <= numberOfDays; day += 1) {
      const cell = document.createElement("span");
      cell.className = "calendar__day";
      cell.setAttribute("role", "listitem");
      const number = document.createElement("span");
      number.className = "calendar__number";
      number.textContent = day;
      cell.append(number);
      if (day === weddingDay) {
        cell.classList.add("calendar__day--wedding");
        cell.setAttribute("aria-label", "14 августа 2027 года — наша свадьба");
        const heart = document.createElement("span");
        heart.className = "calendar__heart";
        heart.setAttribute("aria-hidden", "true");
        cell.prepend(heart);
      }
      days.append(cell);
    }
    byId("calendar-days").replaceChildren(days);
  }
  buildCalendar();

  const venue = content.venue;
  if (venue.name) byId("venue-name").textContent = venue.name;
  if (venue.address) byId("venue-address").textContent = venue.address;
  if (venue.photo) {
    byId("venue-photo").hidden = false;
    byId("venue-card").classList.remove("location-card--text");
    setPhoto(byId("venue-photo"), venue.photo, "Место проведения свадьбы");
  }
  if (venue.mapUrl) {
    try {
      const mapUrl = new URL(venue.mapUrl);
      if (["https:", "http:"].includes(mapUrl.protocol)) {
        byId("venue-map").href = mapUrl.href;
        byId("venue-map").hidden = false;
      }
    } catch {
      // Некорректный адрес карты оставляет кнопку скрытой.
    }
  }

  if (content.schedule.length) {
    const schedule = byId("schedule-content");
    schedule.className = "schedule-list reveal";
    const rows = content.schedule.map((item) => {
      const row = document.createElement("div");
      row.className = "schedule-item";
      const time = document.createElement("time");
      time.textContent = item.time;
      const title = document.createElement("h3");
      title.textContent = item.title;
      row.append(time, title);
      if (item.description) {
        row.classList.add("schedule-item--with-description");
        row.append(paragraph(item.description));
      }
      return row;
    });
    schedule.replaceChildren(...rows);
  }

  const dresscodeGroups = content.dresscode.groups.map((item) => {
    const group = document.createElement("div");
    group.className = "dresscode-group";
    const title = document.createElement("h3");
    title.textContent = item.title;
    group.append(title, paragraph(item.text));
    if (item.emphasis) {
      const emphasis = paragraph("", "dresscode-group__emphasis");
      const strong = document.createElement("strong");
      strong.textContent = item.emphasis;
      emphasis.append(strong);
      group.append(emphasis);
    }
    return group;
  });
  byId("dresscode-content").replaceChildren(...dresscodeGroups);

  if (content.wishes.length) {
    const closing = document.querySelector(".wishes-section__closing");
    byId("wishes-content").replaceChildren(...content.wishes.map((text) => paragraph(text)), closing);
  }

  const contacts = content.contacts.map((contact) => {
    const card = document.createElement("div");
    card.className = "contact-card";
    const name = document.createElement("h3");
    name.textContent = contact.name;
    card.append(paragraph(contact.role, "eyebrow"), name);
    if (contact.phone) {
      const phone = document.createElement("a");
      phone.href = "tel:" + contact.phone.replace(/[^\d+]/g, "");
      phone.textContent = contact.phone;
      card.append(phone);
    }
    if (contact.telegram) {
      const telegram = document.createElement("a");
      telegram.href = "https://t.me/" + encodeURIComponent(contact.telegram.replace(/^@/, ""));
      telegram.textContent = "Написать в Telegram ↗";
      telegram.target = "_blank";
      telegram.rel = "noopener noreferrer";
      card.append(telegram);
    }
    if (!contact.phone && !contact.telegram) {
      card.append(paragraph("Контакт добавим позже", "contact-card__placeholder"));
    }
    return card;
  });
  byId("contact-list").replaceChildren(...contacts);

  const countdownDate = new Date(content.countdownTo).getTime();
  const timeUnits = [
    ["countdown-days", 86400],
    ["countdown-hours", 3600],
    ["countdown-minutes", 60],
    ["countdown-seconds", 1]
  ];
  let countdownInterval;
  function updateCountdown() {
    let remaining = Math.max(0, Math.floor((countdownDate - Date.now()) / 1000));
    timeUnits.forEach(([id, divisor]) => {
      const value = Math.floor(remaining / divisor);
      byId(id).textContent = String(value).padStart(2, "0");
      remaining %= divisor;
    });
    if (Date.now() >= countdownDate) {
      byId("countdown-message").hidden = false;
      clearInterval(countdownInterval);
    }
  }
  updateCountdown();
  countdownInterval = window.setInterval(updateCountdown, 1000);

  function updateMusicButton() {
    const playing = !audio.paused;
    musicButton.classList.toggle("is-playing", playing);
    musicButton.setAttribute("aria-pressed", String(playing));
    musicButton.setAttribute("aria-label", playing ? "Выключить музыку" : "Включить музыку");
    musicButton.title = playing ? "Выключить музыку" : "Включить музыку";
  }

  async function playMusic() {
    try {
      await audio.play();
    } catch {
      // Браузер может запретить автоматическое воспроизведение: остаётся кнопка включения.
      musicButton.title = "Нажмите, чтобы включить музыку";
    }
    updateMusicButton();
  }

  if (content.music.src) {
    audio.src = content.music.src;
    audio.volume = Math.min(1, Math.max(0, content.music.volume));
    musicButton.disabled = false;
    updateMusicButton();
    musicButton.addEventListener("click", () => {
      if (audio.paused) playMusic();
      else audio.pause();
    });
    audio.addEventListener("play", updateMusicButton);
    audio.addEventListener("pause", updateMusicButton);
    audio.addEventListener("error", () => {
      musicButton.disabled = true;
      musicButton.classList.remove("is-playing");
      musicButton.setAttribute("aria-pressed", "false");
      musicButton.title = "Не удалось загрузить музыку";
      musicButton.setAttribute("aria-label", "Музыка недоступна");
    });
  }

  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    document.body.classList.add("reveal-enabled");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
  }

  function finishOpening() {
    if (envelope.hidden) return;
    clearTimeout(openingTimeout);
    envelope.hidden = true;
    invitation.inert = false;
    document.body.classList.remove("envelope-active");
    window.scrollTo({ top: 0, behavior: "instant" });
    replayButton.hidden = false;
    byId("guest-names").focus({ preventScroll: true });
  }

  function openInvitation() {
    if (envelope.classList.contains("is-opening")) return;
    openButton.disabled = true;
    envelope.classList.add("is-opening");
    // Нажатие на печать разрешает запуск звука в мобильных браузерах.
    // Повторное открытие конверта сохраняет выбранную гостем паузу.
    if (!invitationOpened && content.music.src && content.music.playOnOpen && audio.paused) playMusic();
    invitationOpened = true;
    // Завершение срабатывает и в браузерах, которые не сообщают animationend.
    openingTimeout = window.setTimeout(finishOpening, reducedMotion.matches ? 20 : 4100);
  }

  function showEnvelope() {
    window.scrollTo({ top: 0, behavior: "instant" });
    envelope.classList.remove("is-opening");
    envelope.hidden = false;
    invitation.inert = true;
    document.body.classList.add("envelope-active");
    openButton.disabled = false;
    openButton.focus({ preventScroll: true });
  }

  openButton.addEventListener("click", openInvitation);
  envelope.addEventListener("animationend", (event) => {
    if (event.target === envelope && event.animationName === "envelope-finish") finishOpening();
  });
  replayButton.addEventListener("click", showEnvelope);
  showEnvelope();
})();
