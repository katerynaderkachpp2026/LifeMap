// Головний файл: з'єднує всі частини сайту
let data = loadData();
let selected = new Set(currentProfile(data).tags);

function toggle(tag) {
  if (selected.has(tag)) selected.delete(tag); else selected.add(tag);
  update();
}

function switchProfile(name) {
  closeProfileForm();
  closeSharePanel();
  data.current = name;
  selected = new Set(currentProfile(data).tags);
  update('Відкрито профіль: ' + name);
}

// Зміна важливості інтересу (PB-12): 1 = звичайна, 2 = важлива, 3 = дуже важлива
function setLevel(tag, level) {
  const profile = currentProfile(data);
  const weights = { ...profile.weights };
  if (level > 1) weights[tag] = level; else delete weights[tag];
  profile.weights = weights;
  update('Важливість змінено: ' + tag);
}

// Лише перемальовує сторінку з поточних даних (без запису)
function render(message) {
  renderProfileBar(data, switchProfile);
  renderProfileCard(data);
  renderOwner(data);
  renderTags(selected, toggle);
  const weights = currentProfile(data).weights;
  renderLifeMap(selected, toggle, weights, setLevel);
  renderMatches(selected, weights);
  renderShared();
  setStatus(message || '');
}

// Записує поточні дані й перемальовує сторінку
function update(message) {
  const profile = currentProfile(data);
  profile.tags = [...selected];
  profile.weights = cleanWeights(profile.weights, profile.tags);   // видалений тег втрачає важливість
  const ok = saveData(data);
  render(ok ? (message || 'Зміни збережено') : "Не вдалося зберегти (браузер блокує пам'ять).");
}

function createProfile() {
  closeProfileForm();
  closeSharePanel();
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

document.getElementById('deleteProfile').onclick = () => {
  closeProfileForm();
  closeSharePanel();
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
  closeProfileForm();
  closeSharePanel();
  data = loadData();
  selected = new Set(currentProfile(data).tags);
  render('Дані оновлено з іншої вкладки');
});


// ----- Форма редагування профілю (PB-01) -----
const profileForm = document.getElementById('profileForm');

function closeProfileForm() {
  profileForm.hidden = true;
  document.getElementById('pfError').textContent = '';
}

function updateAboutCounter() {
  document.getElementById('pfCount').textContent = document.getElementById('pfAbout').value.length + '/200';
}

document.getElementById('editProfile').onclick = () => {
  const p = currentProfile(data);
  document.getElementById('pfName').value = p.name;
  document.getElementById('pfCity').value = p.info.city;
  document.getElementById('pfAge').value = p.info.age;
  document.getElementById('pfAbout').value = p.info.about;
  document.getElementById('pfError').textContent = '';
  updateAboutCounter();
  profileForm.hidden = false;
  document.getElementById('pfName').focus();
};

document.getElementById('pfAbout').addEventListener('input', updateAboutCounter);

document.getElementById('cancelEdit').onclick = () => {
  closeProfileForm();
  document.getElementById('editProfile').focus();
};

profileForm.addEventListener('submit', e => {
  e.preventDefault();
  const error = updateProfile(data, {
    name: document.getElementById('pfName').value,
    city: document.getElementById('pfCity').value,
    age: document.getElementById('pfAge').value,
    about: document.getElementById('pfAbout').value
  });
  if (error) { document.getElementById('pfError').textContent = error; return; }
  closeProfileForm();
  closeSharePanel();
  update('Профіль збережено');
  document.getElementById('editProfile').focus();
});

// ----- Поділитися профілем (PB-11) -----
let shared = sharedFromHash(location.hash);

function renderShared() {
  renderSharedView(shared, currentProfile(data));
}

function closeSharePanel() {
  document.getElementById('sharePanel').hidden = true;
  document.getElementById('shareStatus').textContent = '';
}

document.getElementById('shareProfile').onclick = () => {
  const input = document.getElementById('shareLink');
  input.value = shareUrl(currentProfile(data));
  document.getElementById('shareStatus').textContent = '';
  document.getElementById('sharePanel').hidden = false;
  input.focus();
  input.select();
};

document.getElementById('copyLink').onclick = async () => {
  const input = document.getElementById('shareLink');
  const ok = await copyText(input.value, input);
  document.getElementById('shareStatus').textContent = ok
    ? 'Посилання скопійовано. Надішли його друзям.'
    : 'Не вдалося скопіювати автоматично: посилання виділено, натисни Ctrl + C.';
};

document.getElementById('closeShare').onclick = () => {
  closeSharePanel();
  document.getElementById('shareProfile').focus();
};

function closeSharedView() {
  shared = { state: 'none', profile: null };
  history.replaceState(null, '', location.pathname + location.search);   // прибираємо #share=... з адреси
  renderShared();
}
document.getElementById('shClose').onclick = closeSharedView;
document.getElementById('shClose2').onclick = closeSharedView;
document.getElementById('shCreate').onclick = () => {
  closeSharedView();
  location.hash = '#profile';
};

// Нове посилання профілю, відкрите на цій самій сторінці, оновлює перегляд
window.addEventListener('hashchange', () => {
  const next = sharedFromHash(location.hash);
  if (next.state === 'none') return;      // звичайні якорі меню не закривають перегляд
  shared = next;
  renderShared();
  document.getElementById('shared').scrollIntoView();
});

update();
if (shared.state !== 'none') document.getElementById('shared').scrollIntoView();
