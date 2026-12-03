// Збереження профілів та інтересів у localStorage (SP2-04)
// Структура: { current: "Ім'я", profiles: [ { name: "Ім'я", tags: ["музика", ...] } ] }
const STORAGE_KEY = "lifemap-data";
const DEFAULT_PROFILE = "Мій профіль";

function emptyData() {
  return { current: DEFAULT_PROFILE, profiles: [{ name: DEFAULT_PROFILE, tags: [] }] };
}

// Завантаження: якщо даних немає або вони пошкоджені, повертаємо порожній стан
function loadData() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (raw && Array.isArray(raw.profiles)) {
      const profiles = raw.profiles
        .filter(p => p && typeof p.name === "string" && p.name.trim() !== "")
        .map(p => ({ name: p.name, tags: Array.isArray(p.tags) ? [...new Set(p.tags)] : [] }));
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
  data.profiles.push({ name, tags: [] });
  data.current = name;
  return "";
}
