/* ===== Life Map: логіка сторінки home.html =====
   Це вітальна сторінка. Робочий застосунок (профіль, інтереси, карта, збіги) живе в index.html.
   Форма «Створи свій профіль» записує профіль у ТЕ САМЕ сховище, що й index.html (src/storage.js),
   і відкриває розділ профілю. Формат даних:
     localStorage["lifemap-data"] = { current: "Ім'я", profiles: [ { name, tags, weights, info:{city,age,about} } ] }
   Усе, що можна змінити (ключ сховища, адреси розділів), зібране в CONFIG. */

const CONFIG = {
  storageKey: "lifemap-data",            // має збігатися з STORAGE_KEY у src/storage.js
  defaultProfile: "Мій профіль",         // має збігатися з DEFAULT_PROFILE у src/storage.js
  maxName: 30,                           // як у src/storage.js
  links: {
    profile:   "index.html#profile",
    interests: "index.html#interests",
    lifemap:   "index.html#lifemap",
    matches:   "index.html#matches"
  }
};

(function () {
  const $ = id => document.getElementById(id);
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* Меню й кнопки беруть адреси з CONFIG.links */
  document.querySelectorAll("[data-link]").forEach(a => {
    const url = CONFIG.links[a.dataset.link];
    if (url) a.setAttribute("href", url);
  });

  /* ---- читання та запис даних у форматі застосунку ---- */
  function emptyInfo() { return { city: "", age: "", about: "" }; }
  function readData() {
    try {
      const raw = JSON.parse(localStorage.getItem(CONFIG.storageKey));
      if (raw && Array.isArray(raw.profiles)) {
        const profiles = raw.profiles.filter(p => p && typeof p.name === "string" && p.name.trim() !== "");
        if (profiles.length) {
          return { current: profiles.some(p => p.name === raw.current) ? raw.current : profiles[0].name, profiles: profiles, _raw: raw };
        }
      }
    } catch (e) { /* пошкоджені дані вважаємо порожніми */ }
    return { current: null, profiles: [] };
  }
  function writeData(data) {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify({ current: data.current, profiles: data.profiles }));
  }
  function isUntouchedDefault(p) {
    const info = p.info || {};
    return p.name === CONFIG.defaultProfile &&
      (!p.tags || p.tags.length === 0) &&
      (!p.weights || Object.keys(p.weights).length === 0) &&
      !info.city && !info.age && !info.about;
  }

  /* Створює профіль з іменем (або відкриває наявний з таким ім'ям). Повертає текст помилки або "". */
  function createOrOpenProfile(name) {
    const data = readData();
    const existing = data.profiles.find(p => p.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      data.current = existing.name;                       // той самий профіль: нічого не дублюємо
    } else if (data.profiles.length === 1 && isUntouchedDefault(data.profiles[0])) {
      data.profiles[0].name = name;                       // порожній «Мій профіль» перейменовуємо
      data.current = name;
    } else {
      data.profiles.push({ name: name, tags: [], weights: {}, info: emptyInfo() });
      data.current = name;
    }
    try { writeData(data); }
    catch (e) { return "Браузер не дозволяє зберегти профіль. Перевір налаштування пам’яті сайту."; }
    return "";
  }

  function showErrors(errors) {
    ["homeName", "homeEmail"].forEach(f => {
      $("err-" + f).textContent = errors[f] || "";
      $(f).classList.toggle("invalid", !!errors[f]);
    });
  }

  $("signupForm").addEventListener("submit", function (e) {
    e.preventDefault();
    $("err-form").textContent = "";
    const name = $("homeName").value.trim();
    const email = $("homeEmail").value.trim();
    const errors = {};

    if (!name) errors.homeName = "Введи своє ім’я.";
    else if (name.length > CONFIG.maxName) errors.homeName = "Ім’я занадто довге (до " + CONFIG.maxName + " символів).";

    if (email && !emailRe.test(email)) errors.homeEmail = "Схоже, адреса введена неправильно.";

    showErrors(errors);
    const first = Object.keys(errors)[0];
    if (first) { $(first).focus(); return; }

    const problem = createOrOpenProfile(name);
    if (problem) { $("err-form").textContent = problem; return; }
    location.href = CONFIG.links.profile;
  });
})();
