// Карта LifeMap (SP2-03): вибрані інтереси, згруповані за категоріями
// Клік по тегу з ✕ прибирає його (редагування карти)
function addGroup(box, title, tags, onRemove) {
  const h = document.createElement("h3");
  h.textContent = title;
  box.appendChild(h);
  tags.forEach(tag => {
    const chip = document.createElement("button");   // кнопка: працює з клавіатури
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = tag + " ✕";
    chip.setAttribute("aria-label", "Прибрати тег " + tag);
    chip.onclick = () => {
      const index = [...document.querySelectorAll("#map .chip")].indexOf(chip);
      onRemove(tag);
      // повертаємо фокус на сусідній тег, щоб не збивати навігацію клавіатурою
      const left = document.querySelectorAll("#map .chip");
      if (left.length > 0) left[Math.min(index, left.length - 1)].focus();
    };
    box.appendChild(chip);
  });
}

function renderLifeMap(selected, onRemove) {
  const box = document.getElementById("map");
  box.innerHTML = "";
  if (selected.size === 0) {
    box.textContent = "Твоя карта порожня. Обери інтереси вище.";
    return;
  }
  const known = new Set(Object.values(CATEGORIES).flat());
  Object.entries(CATEGORIES).forEach(([category, tags]) => {
    const chosen = tags.filter(t => selected.has(t));
    if (chosen.length > 0) addGroup(box, category, chosen, onRemove);
  });
  const other = [...selected].filter(t => !known.has(t));
  if (other.length > 0) addGroup(box, "Інше", other, onRemove);
}
