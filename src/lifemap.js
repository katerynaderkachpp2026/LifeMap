// Карта LifeMap (SP2-03)
// Клік по тегу на карті прибирає його (редагування карти)
function renderLifeMap(selected, onRemove) {
  const box = document.getElementById("map");
  box.innerHTML = "";
  if (selected.size === 0) {
    box.textContent = "Твоя карта порожня. Обери інтереси вище.";
    return;
  }
  selected.forEach(tag => {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = tag + " ✕";
    chip.onclick = () => onRemove(tag);
    box.appendChild(chip);
  });
}
