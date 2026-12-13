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
  const info = document.getElementById("profileInfo");
  info.textContent = "Збережено інтересів у профілі «" + data.current + "»: " + currentProfile(data).tags.length;
}

function setStatus(text) {
  document.getElementById("status").textContent = text;
}

// Показує дані профілю в усіх розділах: головна, карта, збіги
function renderOwner(data) {
  const p = currentProfile(data);
  document.getElementById("heroProfile").textContent = "Профіль: " + p.name + " · Інтересів: " + p.tags.length;
  document.querySelector("#lifemap h2").textContent = "Моя LifeMap: " + p.name;
  document.querySelector("#matches h2").textContent = "Збіги для профілю «" + p.name + "»";
}
