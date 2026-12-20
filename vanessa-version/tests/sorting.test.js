/* Тест сортування збігів. Запуск у терміналі:  node tests/sorting.test.js  */
const fs = require("fs");
const path = require("path");

// імітація браузера, щоб підключити common.js
const store = {};
global.window = {};
global.document = { getElementById: () => null };
global.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};
eval(fs.readFileSync(path.join(__dirname, "..", "common.js"), "utf8"));
const LM = window.LM;

let passed = 0, failed = 0;
function check(name, cond, extra) {
  if (cond) { passed++; console.log("  OK   " + name); }
  else { failed++; console.log("  FAIL " + name + (extra ? "  -> " + extra : "")); }
}
const names = list => list.map(m => m.name).join(", ");
const percents = list => list.map(m => m.percent);
const isDesc = a => a.every((v, i) => i === 0 || a[i - 1] >= v);

/* Тест 1: інтереси з макета */
console.log("\nТест 1. Інтереси з макета (музика, походи, кава, англійська)");
let mine = new Set(["музика", "походи", "кава", "англійська"]);
let res = LM.sortMatches(LM.findMatches(mine, LM.SAMPLES), true);
console.log("  Порядок: " + res.map(m => m.name + " " + m.percent + "%").join(" | "));
check("відсотки йдуть від більшого до меншого", isDesc(percents(res)));
check("перший: Тарас 60%", res[0].name === "Тарас" && res[0].percent === 60);
check("останній: Соломія 0%", res[res.length - 1].name === "Соломія" && res[res.length - 1].percent === 0);

/* Тест 2: рівні відсотки */
console.log("\nТест 2. Рівні відсотки (Андрій і Богдан по 33%)");
const tied = res.filter(m => m.percent === 33);
check("є два профілі з однаковими 33%", tied.length === 2);
check("при рівності за алфавітом: Андрій перед Богданом", tied[0].name === "Андрій" && tied[1].name === "Богдан");
check("місце в рейтингу однакове", LM.rankOf(tied[0], res) === LM.rankOf(tied[1], res));
check("наступний за ними має місце 5 (1, 2, 3, 3, 5, 6)", LM.rankOf(res.find(m => m.name === "Марта"), res) === 5);

/* Тест 3: при рівному відсотку вище той, у кого більше спільних */
console.log("\nТест 3. Рівний відсоток, різна кількість спільних інтересів");
const fake = [
  { name: "А", percent: 50, shared: ["x"] },
  { name: "Б", percent: 50, shared: ["x", "y", "z"] },
  { name: "В", percent: 50, shared: ["x", "y"] }
];
check("Б (3 спільних), В (2), А (1)", names(LM.sortMatches(fake, true)) === "Б, В, А", names(LM.sortMatches(fake, true)));

/* Тест 4: зміна інтересів змінює порядок */
console.log("\nТест 4. Зміна вибору змінює порядок");
mine = new Set(["йога", "книги", "подорожі"]);
res = LM.sortMatches(LM.findMatches(mine, LM.SAMPLES), true);
console.log("  Порядок: " + res.map(m => m.name + " " + m.percent + "%").join(" | "));
check("тепер перша Соломія 100%", res[0].name === "Соломія" && res[0].percent === 100);
check("порядок усе ще спадний", isDesc(percents(res)));
mine = new Set(["фото", "музика", "море", "джаз"]);
res = LM.sortMatches(LM.findMatches(mine, LM.SAMPLES), true);
check("після нового вибору першою стає Марта 100%", res[0].name === "Марта" && res[0].percent === 100);

/* Тест 5: зворотний порядок */
console.log("\nТест 5. Від найменшої сумісності до найбільшої");
mine = new Set(["музика", "походи", "кава", "англійська"]);
const all = LM.findMatches(mine, LM.SAMPLES);
const asc = LM.sortMatches(all, false);
check("відсотки йдуть від меншого до більшого", asc.map(m => m.percent).every((v, i, a) => i === 0 || a[i - 1] <= v));
check("порядок повністю протилежний спадному", names(asc) === names(LM.sortMatches(all, true).reverse()));

/* Тест 6: крайні випадки */
console.log("\nТест 6. Крайні випадки");
check("порожній список не ламається", LM.sortMatches([], true).length === 0);
check("жодного обраного інтересу дає 0% усім", LM.findMatches(new Set(), LM.SAMPLES).every(m => m.percent === 0));
const allZero = LM.sortMatches(LM.findMatches(new Set(), LM.SAMPLES), true);
check("при однакових 0% порядок за алфавітом", names(allZero) === [...LM.SAMPLES.map(s => s.name)].sort((a, b) => a.localeCompare(b, "uk")).join(", "), names(allZero));
check("вхідний масив не змінюється сортуванням", (() => { const a = LM.findMatches(mine, LM.SAMPLES), before = names(a); LM.sortMatches(a, true); return names(a) === before; })());

console.log("\nРезультат: " + passed + " пройдено, " + failed + " провалено");
process.exit(failed ? 1 : 0);
