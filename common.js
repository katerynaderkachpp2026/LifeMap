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
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/>'
  };

  /* Категорії та інтереси (єдине місце, де їх можна змінювати) */
  const CATEGORIES = [
    { name: "Музика",       icon: "music", items: ["музика", "рок", "джаз", "поп", "хіп-хоп", "класика", "електроніка", "концерти"] },
    { name: "Хобі",         icon: "spark", items: ["походи", "малювання", "ігри", "фото", "кулінарія", "танці", "співи", "рукоділля", "садівництво", "настолки"] },
    { name: "Спорт",        icon: "bolt",  items: ["футбол", "йога", "біг", "плавання", "велосипед", "теніс", "баскетбол", "волейбол", "спортзал", "лижі"] },
    { name: "Кіно і книги", icon: "book",  items: ["кіно", "книги", "серіали", "аніме", "фантастика", "детективи", "документалки", "комікси"] },
    { name: "Цілі",         icon: "goal",  items: ["англійська", "програмування", "подорожі", "нові мови", "саморозвиток", "кар'єра", "власна справа", "волонтерство"] },
    { name: "Спосіб життя", icon: "cup",   items: ["кава", "вегетаріанство", "чай", "здорове харчування", "ранкові звички", "нічне життя", "мінімалізм", "міські прогулянки"] },
    { name: "Технології",   icon: "tech",  items: ["штучний інтелект", "ґаджети", "веброзробка", "кібербезпека", "кіберспорт", "робототехніка"] },
    { name: "Мистецтво",    icon: "art",   items: ["музеї", "театр", "виставки", "дизайн", "архітектура", "каліграфія"] },
    { name: "Мандри",       icon: "pin",   items: ["гори", "море", "кемпінг", "міста Європи", "подорожі авто", "фестивалі"] },
    { name: "Тварини",      icon: "heart", items: ["собаки", "коти", "орнітологія", "зоозахист"] }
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

  const PROFILE_KEY = "lifemapProfile";
  const INTERESTS_KEY = "lifemapInterests";

  function loadProfile() {
    try { return JSON.parse(localStorage.getItem(PROFILE_KEY)); } catch (e) { return null; }
  }
  function saveProfile(p) { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); }
  function deleteProfile() { localStorage.removeItem(PROFILE_KEY); }

  function loadInterests() {
    try {
      const a = JSON.parse(localStorage.getItem(INTERESTS_KEY));
      return new Set(Array.isArray(a) ? a : []);
    } catch (e) { return new Set(); }
  }
  const interests = loadInterests();
  function saveInterests() { localStorage.setItem(INTERESTS_KEY, JSON.stringify([...interests])); }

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

  /* Перечитати вибір інтересів зі сховища (якщо його змінили на іншій сторінці) */
  function reloadInterests() {
    const fresh = loadInterests();
    interests.clear();
    fresh.forEach(i => interests.add(i));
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
  function chrome(active, stepText) {
    const links = [
      ["home", "index.html", "Головна"],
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
        '<a class="brand" href="index.html"><span class="logo">' + LOGO + "</span>Life Map</a>" +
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
    loadProfile, saveProfile, deleteProfile, plural, compat, findMatches, sortMatches, compareMatches, rankOf, reloadInterests, icon, LOGO, toast, chrome
  };
})();
