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

function update(message) {
  currentProfile(data).tags = [...selected];
  const ok = saveData(data);
  renderProfileBar(data, switchProfile);
  renderTags(selected, toggle);
  renderLifeMap(selected, toggle);
  renderMatches(selected);
  setStatus(ok ? (message || 'Зміни збережено') : 'Не вдалося зберегти (браузер блокує пам\'ять).');
}

document.getElementById('createProfile').onclick = () => {
  const input = document.getElementById('newProfile');
  const error = addProfile(data, input.value);
  if (error) { setStatus(error); return; }
  input.value = '';
  selected = new Set();
  update('Створено профіль: ' + data.current);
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

update();
