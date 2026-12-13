// Головний файл: з'єднує всі частини сайту
let data = loadData();
let selected = new Set(currentProfile(data).tags);

function toggle(tag) {
  if (selected.has(tag)) selected.delete(tag); else selected.add(tag);
  update();
}

function switchProfile(name) {
  data.current = name;
  selected = new Set(currentProfile(data).tags);
  update('Відкрито профіль: ' + name);
}

// Лише перемальовує сторінку з поточних даних (без запису)
function render(message) {
  renderProfileBar(data, switchProfile);
  renderOwner(data);
  renderTags(selected, toggle);
  renderLifeMap(selected, toggle);
  renderMatches(selected);
  setStatus(message || '');
}

// Записує поточні дані й перемальовує сторінку
function update(message) {
  currentProfile(data).tags = [...selected];
  const ok = saveData(data);
  render(ok ? (message || 'Зміни збережено') : "Не вдалося зберегти (браузер блокує пам'ять).");
}

function createProfile() {
  const input = document.getElementById('newProfile');
  const error = addProfile(data, input.value);
  if (error) { setStatus(error); return; }
  input.value = '';
  selected = new Set();
  update('Створено профіль: ' + data.current);
}

document.getElementById('createProfile').onclick = createProfile;
// Enter у полі імені теж створює профіль
document.getElementById('newProfile').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); createProfile(); }
});

document.getElementById('renameProfile').onclick = () => {
  const input = document.getElementById('newProfile');
  const error = renameProfile(data, input.value);
  if (error) { setStatus(error); return; }
  input.value = '';
  update('Профіль перейменовано: ' + data.current);
};

document.getElementById('deleteProfile').onclick = () => {
  const name = data.current;
  if (!confirm('Видалити профіль «' + name + '» разом з його інтересами?')) return;
  const error = removeProfile(data, name);
  if (error) { setStatus(error); return; }
  selected = new Set(currentProfile(data).tags);
  update('Профіль «' + name + '» видалено');
};

document.getElementById('clear').onclick = () => {
  selected.clear();
  update('Вибір очищено');
};

// Якщо сайт відкрито у двох вкладках: підхоплюємо зміни з іншої вкладки,
// щоб стара вкладка не перезаписала нові дані
window.addEventListener('storage', e => {
  if (e.key !== STORAGE_KEY && e.key !== null) return;
  data = loadData();
  selected = new Set(currentProfile(data).tags);
  render('Дані оновлено з іншої вкладки');
});

update();
