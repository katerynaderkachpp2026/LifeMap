// Збіги та спільні інтереси (SP2-05 + 04)
// Порівняння двох наборів: спільні теги, розмір об'єднання, відсоток Жаккара
function compare(a, b) {
  const setA = new Set(a);                     // дублікати зникають
  const setB = new Set(b);
  const union = new Set([...setA, ...setB]);   // усі різні теги двох людей
  const common = [...setA].filter(t => setB.has(t));   // перетин
  const ratio = union.size === 0 ? 0 : common.length / union.size;   // точне значення Жаккара
  const percent = Math.round(ratio * 100);                           // відсоток для показу
  return { common, unionSize: union.size, percent, ratio };
}

function jaccard(a, b) { return compare(a, b).percent; }
function commonTags(a, b) { return compare(a, b).common; }

// Порядок: від найбільшої точної сумісності; при повній рівності за іменем (PB-09)
function rankPeople(mine, people) {
  return people
    .map(p => ({ ...p, ...compare(mine, p.tags) }))
    .sort((x, y) => y.ratio - x.ratio || x.name.localeCompare(y.name, "uk"));
}

function renderMatches(selected) {
  const msg = document.getElementById("message");
  const box = document.getElementById("results");
  box.innerHTML = "";
  if (selected.size === 0) {
    msg.textContent = "Оберіть хоча б один тег, щоб побачити збіги.";
    return;
  }
  msg.textContent = "";
  const mine = [...selected];
  const list = rankPeople(mine, PEOPLE);
  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";

    const head = document.createElement("div");
    head.className = "card-head";
    const name = document.createElement("strong");
    name.textContent = p.name;
    const percent = document.createElement("span");
    percent.className = "percent";
    percent.textContent = p.percent + "%";
    head.append(name, percent);

    const bar = document.createElement("div");
    bar.className = "bar";
    const fill = document.createElement("span");
    fill.style.width = p.percent + "%";
    bar.appendChild(fill);

    const summary = document.createElement("div");
    summary.className = "summary";
    summary.textContent = "Спільних інтересів: " + p.common.length + " з " + p.unionSize;

    const commonList = document.createElement("div");
    commonList.className = "common-list";
    if (p.common.length === 0) {
      commonList.textContent = "Спільних інтересів немає";
    } else {
      p.common.forEach(tag => {          // показуємо лише спільні теги
        const chip = document.createElement("span");
        chip.className = "chip common";
        chip.textContent = "✓ " + tag;
        commonList.appendChild(chip);
      });
    }
    const parts = [];
    if (p.city) parts.push(p.city);
    if (p.age) parts.push(p.age + " " + ageWord(p.age));
    const nodes = [head];
    if (parts.length) {
      const meta = document.createElement("div");
      meta.className = "meta";
      meta.textContent = parts.join(" · ");
      nodes.push(meta);
    }
    if (p.about) {
      const about = document.createElement("p");
      about.className = "about";
      about.textContent = p.about;
      nodes.push(about);
    }
    card.append(...nodes, bar, summary, commonList);
    box.appendChild(card);
  });
}
