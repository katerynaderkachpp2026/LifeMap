/* ===== Life Map: спільний код (дані, збереження, шапка, підвал) ===== */
(function () {
  const ICON = {
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    bolt:  '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    book:  '<path d="M4 4h11a3 3 0 013 3v13H7a3 3 0 01-3-3z"/><path d="M8 8h6"/>',
    goal:  '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    cup:   '<path d="M4 8h13v6a5 5 0 01-5 5H9a5 5 0 01-5-5z"/><path d="M17 10h2a2 2 0 010 4h-2"/>',
    tech:  '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    art:   '<path d="M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-1.5-1-2.5S14 15 15.5 15H18a3 3 0 003-3c0-5-4-9-9-9z"/>',
    pin:   '<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/>',
    plane: '<path d="M21 3L3 10l7 3 3 7z"/><path d="M10 13l4-4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-8 8"/>'
  };

  /* Категорії та інтереси (єдине місце, де їх можна змінювати) */
  const CATEGORIES = [
    { name: "Музика",       icon: "music", items: ["музика", "рок", "поп", "джаз", "хіп-хоп", "класика", "електроніка", "концерти"] },
    { name: "Хобі",         icon: "spark", items: ["походи", "малювання", "ігри", "фото", "кулінарія", "рукоділля", "садівництво", "танці"] },
    { name: "Спорт",        icon: "bolt",  items: ["футбол", "йога", "біг", "плавання", "велоспорт", "тренажерний зал", "баскетбол", "настільний теніс"] },
    { name: "Кіно і книги", icon: "book",  items: ["кіно", "книги", "серіали", "аніме", "документалки", "фантастика", "детективи", "комікси"] },
    { name: "Цілі",         icon: "goal",  items: ["англійська", "програмування (навчання)", "подорожі (мрія)", "кар'єра", "власна справа", "здоров'я"] },
    { name: "Спосіб життя", icon: "cup",   items: ["кава", "вегетаріанство", "рання пташка", "нічна сова", "волонтерство", "мінімалізм", "домашні улюбленці"] },
    { name: "Подорожі",     icon: "plane", items: ["подорожі", "гори", "море", "міста Європи", "кемпінг", "автостоп", "екскурсії", "пляжний відпочинок"] },
    { name: "Технології",   icon: "tech",  items: ["програмування", "штучний інтелект", "ґаджети", "відеоігри", "кібербезпека", "робототехніка", "веброзробка", "3D-друк"] },
    { name: "Мистецтво",    icon: "image", items: ["живопис", "фотографія", "дизайн", "театр", "музеї", "скульптура", "графіті", "архітектура"] }
  ];

  /* Приклади інших користувачів для сторінки «Збіги» */
  const SAMPLES = [
    { name: "Тарас",   age: 24, city: "Львів",            color: "#7c5ce0", bio: "Люблю гори, джаз і вечори з гітарою.",
      items: ["музика", "походи", "англійська", "фото"] },
    { name: "Олена",   age: 22, city: "Київ",             color: "#d9779b", bio: "Малюю, п'ю забагато кави й шукаю компанію на виставки.",
      items: ["музика", "кава", "малювання"] },
    { name: "Андрій",  age: 27, city: "Львів",            color: "#3f8fd2", bio: "Програміст, вивчаю англійську, по п'ятницях граю у футбол.",
      items: ["англійська", "кава", "футбол", "програмування"] },
    { name: "Соломія", age: 21, city: "Івано-Франківськ", color: "#e0894b", bio: "Йога вранці, книжки ввечері. Мрію про подорож до Японії.",
      items: ["йога", "книги", "подорожі"] },
    { name: "Марта",   age: 23, city: "Одеса",            color: "#2f9e8f", bio: "Фотографую море, слухаю джаз і збираю плейлисти.",
      items: ["фото", "музика", "море", "джаз"] },
    { name: "Богдан",  age: 25, city: "Харків",           color: "#8a6d3b", bio: "Ходжу в походи, варю каву на багатті й люблю документалки.",
      items: ["походи", "кава", "документалки", "кемпінг"] }
  ];

  /* ===== ЗБЕРЕЖЕННЯ: профілі та їхні інтереси =====
     Усе лежить в одному записі localStorage "lifemapProfiles":
       { version: 2, currentId: "p1", profiles: { p1: { id, firstName, ..., interests: [...] } } }
     Інтереси зберігаються ВСЕРЕДИНІ профілю, тому кожен профіль має власний набір.
     Якщо профілю ще немає, вибір тимчасово лежить у "lifemapGuestInterests"
     і переноситься в профіль, щойно його створено. */
  /* Безпечне сховище: якщо браузер забороняє localStorage, дані живуть у пам'яті сторінки */
  const mem = {};
  const store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return k in mem ? mem[k] : null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = String(v); } },
    remove: function (k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };

  const KEYS = {
    profiles: "lifemapProfiles",
    guest: "lifemapGuestInterests",
    oldProfile: "lifemapProfile",      // стара версія (до v2), лише для перенесення
    oldInterests: "lifemapInterests"   // стара версія (до v2), лише для перенесення
  };
  const KNOWN = new Set(CATEGORIES.flatMap(c => c.items));

  function newId() { return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function readStore() {
    let s = null;
    try { s = JSON.parse(store.get(KEYS.profiles)); } catch (e) {}
    if (!s || typeof s !== "object" || !s.profiles || typeof s.profiles !== "object") {
      s = { version: 2, currentId: null, profiles: {} };
    }
    return s;
  }
  function writeStore(s) { store.set(KEYS.profiles, JSON.stringify(s)); }
  function readGuest() {
    try { const a = JSON.parse(store.get(KEYS.guest)); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }

  /* Перенесення даних зі старого формату (один профіль + окремий список інтересів) */
  (function migrate() {
    if (store.get(KEYS.profiles)) return;
    let oldP = null, oldI = null;
    try { oldP = JSON.parse(store.get(KEYS.oldProfile)); } catch (e) {}
    try { oldI = JSON.parse(store.get(KEYS.oldInterests)); } catch (e) {}
    const list = Array.isArray(oldI) ? oldI : [];
    if (oldP && oldP.firstName) {
      const id = newId(), s = { version: 2, currentId: id, profiles: {} };
      s.profiles[id] = Object.assign({}, oldP, { id: id, interests: list, createdAt: Date.now(), updatedAt: Date.now() });
      writeStore(s);
    } else if (list.length) {
      store.set(KEYS.guest, JSON.stringify(list));
    }
    store.remove(KEYS.oldProfile);
    store.remove(KEYS.oldInterests);
  })();

  /* --- профілі --- */
  function currentProfile() {
    const s = readStore();
    return s.currentId && s.profiles[s.currentId] ? s.profiles[s.currentId] : null;
  }
  function loadProfile() { return currentProfile(); }
  function listProfiles() {
    return Object.values(readStore().profiles).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  }
  /* Зберігає дані профілю (ім'я, пошту тощо). Якщо поточного профілю немає, створює новий
     і переносить у нього вибір інтересів, зроблений до створення профілю. */
  function saveProfile(values) {
    const s = readStore();
    let p = s.currentId && s.profiles[s.currentId];
    if (!p) {
      p = { id: newId(), interests: readGuest(), createdAt: Date.now() };
      store.remove(KEYS.guest);
      s.currentId = p.id;
    }
    p = Object.assign({}, p, values, { id: p.id, interests: p.interests || [], updatedAt: Date.now() });
    s.profiles[p.id] = p;
    writeStore(s);
    syncInterests();
    return p;
  }
  function deleteProfile() {
    const s = readStore();
    if (s.currentId) delete s.profiles[s.currentId];
    const rest = Object.keys(s.profiles);
    s.currentId = rest.length ? rest[0] : null;
    writeStore(s);
    syncInterests();
  }
  function switchProfile(id) {
    const s = readStore();
    if (!s.profiles[id]) return false;
    s.currentId = id;
    writeStore(s);
    syncInterests();
    return true;
  }
  /* Починає створення ще одного профілю: поточний не видаляється, а нова форма порожня */
  function startNewProfile() {
    const s = readStore();
    s.currentId = null;
    writeStore(s);
    store.remove(KEYS.guest);
    syncInterests();
  }

  /* --- інтереси поточного профілю --- */
  const interests = new Set();
  function syncInterests() {
    const p = currentProfile();
    const list = p ? (Array.isArray(p.interests) ? p.interests : []) : readGuest();
    interests.clear();
    list.filter(i => KNOWN.has(i)).forEach(i => interests.add(i));
  }
  /* Записує поточний вибір у профіль (або в тимчасове сховище, якщо профілю ще немає) */
  function saveInterests() {
    const list = [...interests];
    const s = readStore();
    const p = s.currentId && s.profiles[s.currentId];
    if (p) { p.interests = list; p.updatedAt = Date.now(); writeStore(s); }
    else store.set(KEYS.guest, JSON.stringify(list));
  }
  function reloadInterests() { syncInterests(); }
  syncInterests();

  function catOf(item) {
    const c = CATEGORIES.find(c => c.items.includes(item));
    return c ? c.name : "";
  }
  /* вибрані інтереси в порядку категорій */
  function orderedInterests() {
    return CATEGORIES.flatMap(c => c.items).filter(i => interests.has(i));
  }

  /* Відмінювання: plural(5, ["інтерес","інтереси","інтересів"]) */
  function plural(n, f) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return f[2];
    if (b > 1 && b < 5) return f[1];
    if (b === 1) return f[0];
    return f[2];
  }

  /* ===== АЛГОРИТМ ПІДБОРУ =====
     Сумісність = (спільні інтереси) / (усі унікальні інтереси обох людей) * 100.
     Це коефіцієнт Жаккара: 100 % означає однакові набори, 0 % означає жодного збігу. */
  function compat(mine, theirs) {
    const shared = theirs.filter(i => mine.has(i));
    const union = new Set([...mine, ...theirs]).size;
    return { shared, union: union, percent: union ? Math.round(shared.length / union * 100) : 0 };
  }


  /* ===== СОРТУВАННЯ ЗБІГІВ =====
     1) більший відсоток сумісності стоїть вище;
     2) якщо відсотки рівні, вище той, у кого більше спільних інтересів;
     3) якщо і це рівне, за алфавітом імен (щоб порядок завжди був однаковий).
     desc = true: від найбільшої сумісності до найменшої; false: навпаки. */
  function compareMatches(a, b) {
    if (b.percent !== a.percent) return b.percent - a.percent;
    if (b.shared.length !== a.shared.length) return b.shared.length - a.shared.length;
    return a.name.localeCompare(b.name, "uk");
  }
  function sortMatches(list, desc) {
    const sorted = list.slice().sort(compareMatches);
    return desc === false ? sorted.reverse() : sorted;
  }
  /* Місце в рейтингу: рівні відсотки мають однакове місце (1, 1, 3 ...) */
  function rankOf(match, list) {
    return 1 + list.filter(m => m.percent > match.percent).length;
  }

  /* Порівнює мої інтереси з кожним профілем і повертає список із відсотками */
  function findMatches(mine, profiles) {
    return profiles.map(p => {
      const r = compat(mine, p.items);
      return Object.assign({}, p, {
        shared: r.shared,
        union: r.union,
        others: p.items.filter(i => !mine.has(i)),
        percent: r.percent
      });
    });
  }

  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + "</svg>";
  }

  const LOGO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4L4 19h16z"/><circle cx="12" cy="4" r="1.6" fill="#fff"/><circle cx="4" cy="19" r="1.6" fill="#fff"/><circle cx="20" cy="19" r="1.6" fill="#fff"/></svg>';

  function toast(msg) {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* Шапка і підвал (однакові на всіх сторінках) */
  let lastChrome = ["", ""];
  function chrome(active, stepText) {
    if (arguments.length === 0) { active = lastChrome[0]; stepText = lastChrome[1]; } else { lastChrome = [active, stepText]; }
    const links = [
      ["home", "home.html", "Головна"],
      ["interests", "interests.html", "Інтереси"],
      ["mymap", "mymap.html", "Моя Life Map"],
      ["matches", "matches.html", "Збіги"]
    ];
    const nav = links.map(l =>
      '<a href="' + l[1] + '"' + (l[0] === active ? ' class="active" aria-current="page"' : "") + ">" + l[2] + "</a>").join("");

    const p = loadProfile();
    let right = "";
    if (p && p.firstName) {
      right += '<a class="avatar-link" href="profile.html" title="Мій профіль"><span class="mini-avatar"></span><span class="pname"></span></a>';
    } else if (active === "home") {
      right += '<a class="btn-small" href="profile.html">Увійти</a>';
    }
    if (stepText) right += '<span class="step">' + stepText + "</span>";

    const h = document.getElementById("site-header");
    if (h) {
      h.innerHTML =
        '<header class="site-header"><div class="container header-inner">' +
        '<a class="brand" href="home.html"><span class="logo">' + LOGO + "</span>Life Map</a>" +
        '<nav class="main-nav" aria-label="Головна навігація">' + nav + "</nav>" +
        '<div class="header-right">' + right + "</div></div></header>";
      if (p && p.firstName) {
        h.querySelector(".mini-avatar").textContent = p.firstName.charAt(0).toUpperCase();
        h.querySelector(".pname").textContent = p.firstName;
      }
    }
    const f = document.getElementById("site-footer");
    if (f) {
      f.innerHTML =
        '<footer class="site-footer"><div class="container footer-inner"><b>Life Map</b><span>Дружба починається зі спільного.</span></div></footer>';
    }
  }

  window.LM = {
    CATEGORIES, SAMPLES, interests, saveInterests, orderedInterests, catOf,
    KEYS, loadProfile, saveProfile, deleteProfile, listProfiles, switchProfile, startNewProfile, plural, compat, findMatches, sortMatches, compareMatches, rankOf, reloadInterests, icon, LOGO, toast, chrome
  };
})();
