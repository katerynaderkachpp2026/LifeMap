// Панель вибору профілю (SP2-04)
function renderProfileBar(data, onSwitch) {
  const select = document.getElementById("profileSelect");
  select.innerHTML = "";
  data.profiles.forEach(p => {
    const option = document.createElement("option");
    option.value = p.name;
    option.textContent = p.name + " (" + p.tags.length + ")";
    option.selected = p.name === data.current;
    select.appendChild(option);
  });
  select.onchange = () => onSwitch(select.value);
  document.getElementById("deleteProfile").disabled = data.profiles.length <= 1;
}

function setStatus(text) {
  document.getElementById("status").textContent = text;
  document.getElementById("status2").textContent = text;   // те саме повідомлення біля інтересів
}

// Правильна форма слова «рік» (1 рік, 2 роки, 5 років)
function ageWord(n) {
  const last2 = n % 100, last = n % 10;
  if (last2 >= 11 && last2 <= 14) return "років";
  if (last === 1) return "рік";
  if (last >= 2 && last <= 4) return "роки";
  return "років";
}

// Картка профілю: ім'я, місто, вік, опис, кількість інтересів (PB-01)
function renderProfileCard(data) {
  const p = currentProfile(data);
  document.getElementById("pcAvatar").textContent = Array.from(p.name)[0].toUpperCase();
  document.getElementById("pcName").textContent = p.name;
  const parts = [];
  if (p.info.city) parts.push(p.info.city);
  if (p.info.age !== "") parts.push(p.info.age + " " + ageWord(p.info.age));
  document.getElementById("pcMeta").textContent = parts.length ? parts.join(" · ") : "Місто і вік не вказано";
  document.getElementById("pcAbout").textContent = p.info.about || "Опис не додано. Натисни «Редагувати профіль», щоб розповісти про себе.";
  const important = Object.keys(p.weights).length;
  document.getElementById("pcInterests").textContent = "Інтересів у профілі: " + p.tags.length + (important ? " (важливих: " + important + ")" : "");
}

// Показує дані профілю в усіх розділах: головна, карта, збіги
function renderOwner(data) {
  const p = currentProfile(data);
  document.getElementById("heroProfile").textContent = "Профіль: " + p.name + " · Інтересів: " + p.tags.length;
  document.querySelector("#lifemap h2").textContent = "Моя LifeMap: " + p.name;
  document.querySelector("#matches h2").textContent = "Збіги для профілю «" + p.name + "»";
}
