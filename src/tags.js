// Відображення категорій і тегів (SP2-02)
// selected — Set: тег не може потрапити в нього двічі
let activeCategory = "Усі";   // яка вкладка зараз відкрита

function renderTabs(selected, onToggle) {
  const box = document.getElementById("categories");
  box.innerHTML = "";
  ["Усі", ...Object.keys(CATEGORIES)].forEach(name => {
    const count = name === "Усі"
      ? selected.size
      : CATEGORIES[name].filter(t => selected.has(t)).length;
    const btn = document.createElement("button");
    btn.className = "tab" + (name === activeCategory ? " active" : "");
    btn.textContent = count > 0 ? name + " (" + count + ")" : name;
    btn.dataset.name = name;
    btn.onclick = () => {
      activeCategory = name;
      renderTags(selected, onToggle);
      const again = [...document.querySelectorAll("#categories .tab")].find(t => t.dataset.name === name);
      if (again) again.focus();          // фокус лишається на вкладці
    };
    box.appendChild(btn);
  });
}

function renderTags(selected, onToggle) {
  renderTabs(selected, onToggle);
  const box = document.getElementById("tags");
  box.innerHTML = "";
  const names = activeCategory === "Усі" ? Object.keys(CATEGORIES) : [activeCategory];
  names.forEach(category => {
    const title = document.createElement("h3");
    title.textContent = category;
    box.appendChild(title);
    CATEGORIES[category].forEach(tag => {
      const btn = document.createElement("button");
      btn.textContent = tag;
      btn.className = "tag" + (selected.has(tag) ? " active" : "");
      btn.onclick = () => {
        onToggle(tag);
        const again = [...document.querySelectorAll("#tags .tag")].find(b => b.textContent === tag);
        if (again) again.focus();        // фокус лишається на тезі
      };
      box.appendChild(btn);
    });
  });
}
