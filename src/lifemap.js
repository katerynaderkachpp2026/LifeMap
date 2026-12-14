// Карта LifeMap: вибрані інтереси, згруповані за категоріями
// Клік по тегу з ✕ прибирає його, список поруч змінює важливість (PB-12)
function addGroup(box, title, tags, onRemove, weights, onLevel) {
  const h = document.createElement("h3");
  h.textContent = title;
  box.appendChild(h);
  tags.forEach(tag => {
    const level = weights && weights[tag] > 1 ? weights[tag] : 1;
    const item = document.createElement("div");
    item.className = "map-item";

    const chip = document.createElement("button");   // кнопка: працює з клавіатури
    chip.type = "button";
    chip.className = "chip";
    chip.dataset.level = String(level);
    chip.textContent = tag + " ✕";
    chip.setAttribute("aria-label", "Прибрати тег " + tag);
    chip.onclick = () => {
      const index = [...document.querySelectorAll("#map .chip")].indexOf(chip);
      onRemove(tag);
      // повертаємо фокус на сусідній тег, щоб не збивати навігацію клавіатурою
      const left = document.querySelectorAll("#map .chip");
      if (left.length > 0) left[Math.min(index, left.length - 1)].focus();
    };

    const select = document.createElement("select");
    select.className = "level";
    select.dataset.tag = tag;
    select.setAttribute("aria-label", "Важливість інтересу " + tag);
    LEVELS.forEach(l => {
      const option = document.createElement("option");
      option.value = String(l.value);
      option.textContent = l.label;
      option.selected = l.value === level;
      select.appendChild(option);
    });
    select.onchange = () => {
      onLevel(tag, Number(select.value));
      // після перемальовування повертаємо фокус на той самий список
      const again = [...document.querySelectorAll("#map select.level")].find(s => s.dataset.tag === tag);
      if (again) again.focus();
    };

    item.append(chip, select);
    box.appendChild(item);
  });
}

function renderLifeMap(selected, onRemove, weights, onLevel) {
  const box = document.getElementById("map");
  box.innerHTML = "";
  if (selected.size === 0) {
    box.textContent = "Твоя карта порожня. Обери інтереси вище.";
    return;
  }
  const hint = document.createElement("p");
  hint.className = "meta";
  hint.textContent = "Познач, що для тебе важливіше: важливі інтереси сильніше впливають на відсоток сумісності.";
  box.appendChild(hint);
  const known = new Set(Object.values(CATEGORIES).flat());
  Object.entries(CATEGORIES).forEach(([category, tags]) => {
    const chosen = tags.filter(t => selected.has(t));
    if (chosen.length > 0) addGroup(box, category, chosen, onRemove, weights, onLevel);
  });
  const other = [...selected].filter(t => !known.has(t));
  if (other.length > 0) addGroup(box, "Інше", other, onRemove, weights, onLevel);
}
