// Збереження профілів та інтересів у localStorage (SP2-04)
// Структура: { current: "Ім'я", profiles: [ { name: "Ім'я", tags: ["музика", ...] } ] }
const STORAGE_KEY = "lifemap-data";
const DEFAULT_PROFILE = "Мій профіль";

// Рівні важливості інтересу (PB-12): 1 = звичайний, 2 = важливий, 3 = дуже важливий.
// Рівень дорівнює «балам» інтересу в алгоритмі; звичайний (1) окремо не зберігаємо.
const LEVELS = [
  { value: 1, label: "Звичайна" },
  { value: 2, label: "Важлива" },
  { value: 3, label: "Дуже важлива" }
];

// Залишаємо лише рівні 2 і 3 для тегів, які справді є в профілі
function cleanWeights(weights, tags) {
  const result = {};
  if (!weights || typeof weights !== "object") return result;
  tags.forEach(tag => {
    const level = Number(weights[tag]);
    if (level === 2 || level === 3) result[tag] = level;
  });
  return result;
}

// Унікальний код профілю (16 символів), потрібен для унікального посилання (PB-11)
function newId() {
  const bytes = new Uint8Array(8);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}

function cleanId(id) {
  return typeof id === "string" && /^[a-f0-9]{16}$/.test(id) ? id : newId();
}

function emptyInfo() {
  return { city: "", age: "", about: "" };
}

// Приводимо додаткову інформацію профілю до безпечного вигляду
function cleanInfo(info) {
  info = info && typeof info === "object" ? info : {};
  const city = typeof info.city === "string" ? info.city.trim().slice(0, 40) : "";
  const about = typeof info.about === "string" ? info.about.trim().slice(0, 200) : "";
  const age = Number(info.age);
  return { city, age: Number.isInteger(age) && age >= 14 && age <= 100 ? age : "", about };
}

function emptyData() {
  return { current: DEFAULT_PROFILE, profiles: [{ id: newId(), name: DEFAULT_PROFILE, tags: [], weights: {}, info: emptyInfo() }] };
}

// Завантаження: якщо даних немає або вони пошкоджені, повертаємо порожній стан
function loadData() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (raw && Array.isArray(raw.profiles)) {
      const profiles = raw.profiles
        .filter(p => p && typeof p.name === "string" && p.name.trim() !== "")
        .map(p => {
          const tags = cleanTags(p.tags);
          return { id: cleanId(p.id), name: p.name, tags, weights: cleanWeights(p.weights, tags), info: cleanInfo(p.info) };
        });
      const seen = new Set();   // кожен профіль має мати свій унікальний код
      profiles.forEach(p => { if (seen.has(p.id)) p.id = newId(); seen.add(p.id); });
      if (profiles.length > 0) {
        const current = profiles.some(p => p.name === raw.current) ? raw.current : profiles[0].name;
        return { current, profiles };
      }
    }
  } catch (e) {
    console.error("Не вдалося прочитати збережені дані", e);
  }
  return emptyData();
}

// Збереження: повертає true, якщо вдалося
function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error("Не вдалося зберегти", e);
    return false;
  }
}

function currentProfile(data) {
  return data.profiles.find(p => p.name === data.current);
}

// Створення профілю: повертає текст помилки або "" якщо все добре
function addProfile(data, name) {
  name = name.trim();
  if (name === "") return "Введіть ім'я профілю.";
  if (name.length > 30) return "Ім'я занадто довге (до 30 символів).";
  if (data.profiles.some(p => p.name.toLowerCase() === name.toLowerCase())) {
    return "Профіль з таким ім'ям уже існує.";
  }
  data.profiles.push({ id: newId(), name, tags: [], weights: {}, info: emptyInfo() });
  data.current = name;
  return "";
}

// Залишаємо лише теги, які існують у категоріях (без повторів)
function cleanTags(tags) {
  if (!Array.isArray(tags)) return [];
  const known = new Set(Object.values(CATEGORIES).flat());
  return [...new Set(tags)].filter(t => known.has(t));
}

// Видалення профілю: останній профіль видалити не можна
function removeProfile(data, name) {
  if (data.profiles.length <= 1) return "Не можна видалити єдиний профіль.";
  data.profiles = data.profiles.filter(p => p.name !== name);
  if (data.current === name) data.current = data.profiles[0].name;
  return "";
}

// Перейменування поточного профілю: повертає текст помилки або ""
function renameProfile(data, newName) {
  newName = newName.trim();
  if (newName === "") return "Введіть нове ім'я профілю.";
  if (newName.length > 30) return "Ім'я занадто довге (до 30 символів).";
  const current = currentProfile(data);
  if (data.profiles.some(p => p !== current && p.name.toLowerCase() === newName.toLowerCase())) {
    return "Профіль з таким ім'ям уже існує.";
  }
  current.name = newName;
  data.current = newName;
  return "";
}

// Перевірка полів форми профілю: повертає текст помилки або ""
function validateInfo(form) {
  const city = String(form.city || "").trim();
  const about = String(form.about || "").trim();
  const ageText = String(form.age === undefined || form.age === null ? "" : form.age).trim();
  if (city.length > 40) return "Назва міста занадто довга (до 40 символів).";
  if (about.length > 200) return "Опис занадто довгий (до 200 символів).";
  if (ageText !== "") {
    const age = Number(ageText);
    if (!Number.isInteger(age) || age < 14 || age > 100) return "Вік має бути цілим числом від 14 до 100.";
  }
  return "";
}

// Збереження змін профілю (ім'я, місто, вік, опис): повертає помилку або ""
function updateProfile(data, form) {
  const error = validateInfo(form) || renameProfile(data, String(form.name || ""));
  if (error) return error;
  currentProfile(data).info = cleanInfo(form);
  return "";
}
