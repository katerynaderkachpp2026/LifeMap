// Збіги та спільні інтереси (SP2-05 + 04)
// Порівняння двох наборів з урахуванням важливості інтересів (PB-12)
// weights: { тег: рівень 1..3 } — важливість тегів користувача; для чужих тегів вага 1.
// Зважений Жаккар: сума ваг спільних тегів / сума ваг усіх різних тегів.
// Без ваг (усі = 1) це звичайний коефіцієнт Жаккара.
function weightOf(tag, setA, weights) {
  if (!setA.has(tag)) return 1;
  const level = Number(weights && weights[tag]);
  return level >= 1 && level <= 3 ? level : 1;
}

function compare(a, b, weights) {
  const setA = new Set(a);                     // дублікати зникають
  const setB = new Set(b);
  const union = new Set([...setA, ...setB]);   // усі різні теги двох людей
  const common = [...setA].filter(t => setB.has(t));   // перетин
  const sum = tags => tags.reduce((total, t) => total + weightOf(t, setA, weights), 0);
  const sharedPoints = sum(common);
  const totalPoints = sum([...union]);
  const ratio = totalPoints === 0 ? 0 : sharedPoints / totalPoints;       // точне значення
  const plainRatio = union.size === 0 ? 0 : common.length / union.size;   // без важливості
  return {
    common, unionSize: union.size, sharedPoints, totalPoints,
    ratio, percent: Math.round(ratio * 100),
    plainPercent: Math.round(plainRatio * 100)
  };
}

function jaccard(a, b, weights) { return compare(a, b, weights).percent; }
function commonTags(a, b) { return compare(a, b).common; }

// Порядок: від найбільшої точної сумісності; при повній рівності за іменем (PB-09)
function rankPeople(mine, people, weights) {
  return people
    .map(p => ({ ...p, ...compare(mine, p.tags, weights) }))
    .sort((x, y) => y.ratio - x.ratio || x.name.localeCompare(y.name, "uk"));
}

function renderMatches(selected, weights) {
  const msg = document.getElementById("message");
  const box = document.getElementById("results");
  box.innerHTML = "";
  if (selected.size === 0) {
    msg.textContent = "Оберіть хоча б один тег, щоб побачити збіги.";
    return;
  }
  msg.textContent = "";
  const mine = [...selected];
  const list = rankPeople(mine, PEOPLE, weights);
  const weighted = mine.some(t => weights && weights[t] > 1);   // чи є важливі інтереси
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
    const points = document.createElement("div");
    points.className = "summary points";
    if (weighted) {
      points.textContent = "Важливість спільних: " + p.sharedPoints + " з " + p.totalPoints + " балів · без урахування важливості: " + p.plainPercent + "%";
    }

    const commonList = document.createElement("div");
    commonList.className = "common-list";
    if (p.common.length === 0) {
      commonList.textContent = "Спільних інтересів немає";
    } else {
      p.common.forEach(tag => {          // показуємо лише спільні теги
        const chip = document.createElement("span");
        chip.className = "chip common";
        chip.textContent = "✓ " + tag;
        const level = weights && weights[tag] > 1 ? weights[tag] : 1;
        chip.dataset.level = String(level);
        if (level > 1) chip.title = level === 3 ? "Дуже важливий інтерес" : "Важливий інтерес";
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
    card.append(...nodes, bar, summary);
    if (weighted) card.append(points);
    card.append(commonList);
    box.appendChild(card);
  });
}
