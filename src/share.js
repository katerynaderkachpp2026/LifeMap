// Поділитися профілем (PB-11)
// Сайт працює без сервера, тому дані профілю кодуються прямо в посиланні після #share=
// Посилання не містить електронної пошти. Кожен профіль має унікальний код (id).
const SHARE_PREFIX = "#share=";
const SHARE_VERSION = 1;
const SHARE_MAX_LENGTH = 4000;

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach(b => { binary += String.fromCharCode(b); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text) {
  const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

// Профіль -> текст для посилання
function encodeProfile(profile) {
  return toBase64Url(JSON.stringify({
    v: SHARE_VERSION, id: profile.id, n: profile.name,
    c: profile.info.city, a: profile.info.age, b: profile.info.about,
    t: profile.tags, w: profile.weights
  }));
}

// Текст із посилання -> профіль або null, якщо посилання пошкоджене
function decodeProfile(text) {
  try {
    if (typeof text !== "string" || text.length === 0 || text.length > SHARE_MAX_LENGTH) return null;
    if (!/^[A-Za-z0-9_-]+$/.test(text)) return null;
    const data = JSON.parse(fromBase64Url(text));
    if (!data || data.v !== SHARE_VERSION) return null;
    if (typeof data.id !== "string" || !/^[a-f0-9]{16}$/.test(data.id)) return null;
    if (typeof data.n !== "string" || data.n.trim() === "" || data.n.length > 30) return null;
    const tags = cleanTags(data.t);
    return {
      id: data.id, name: data.n.trim(), tags,
      weights: cleanWeights(data.w, tags),
      info: cleanInfo({ city: data.c, age: data.a, about: data.b })
    };
  } catch (e) {
    return null;
  }
}

function shareUrl(profile) {
  return location.href.split("#")[0] + SHARE_PREFIX + encodeProfile(profile);
}

// "none" — це не посилання профілю, "invalid" — посилання пошкоджене, інакше профіль
function sharedFromHash(hash) {
  if (!hash || !hash.startsWith(SHARE_PREFIX)) return { state: "none", profile: null };
  const profile = decodeProfile(hash.slice(SHARE_PREFIX.length));
  return profile ? { state: "ok", profile } : { state: "invalid", profile: null };
}

// Копіювання: сучасний спосіб, а якщо недоступний — виділення й copy
async function copyText(text, input) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* пробуємо запасний спосіб */ }
  try {
    input.focus();
    input.select();
    input.setSelectionRange(0, text.length);
    return document.execCommand("copy");
  } catch (e) {
    return false;
  }
}

function addStaticChips(box, tags, weights) {
  tags.forEach(tag => {
    const chip = document.createElement("span");
    chip.className = "chip static";
    chip.textContent = tag;
    const level = weights && weights[tag] > 1 ? weights[tag] : 1;
    chip.dataset.level = String(level);
    if (level > 1) chip.title = level === 3 ? "Дуже важливий інтерес" : "Важливий інтерес";
    box.appendChild(chip);
  });
}

// Показ профілю, яким поділились: інформація, інтереси за категоріями й сумісність із глядачем
function renderSharedView(shared, viewer) {
  const section = document.getElementById("shared");
  if (shared.state === "none") { section.hidden = true; return; }
  section.hidden = false;
  const body = document.getElementById("shBody");
  const error = document.getElementById("shError");
  if (shared.state === "invalid") {
    body.hidden = true;
    error.hidden = false;
    document.getElementById("shErrorActions").hidden = false;
    error.textContent = "Посилання пошкоджене або неповне. Попроси надіслати його ще раз.";
    return;
  }
  body.hidden = false;
  error.hidden = true;
  document.getElementById("shErrorActions").hidden = true;
  const p = shared.profile;
  document.getElementById("shAvatar").textContent = Array.from(p.name)[0].toUpperCase();
  document.getElementById("shName").textContent = p.name;
  const parts = [];
  if (p.info.city) parts.push(p.info.city);
  if (p.info.age !== "") parts.push(p.info.age + " " + ageWord(p.info.age));
  document.getElementById("shMeta").textContent = parts.length ? parts.join(" · ") : "Місто і вік не вказано";
  document.getElementById("shAbout").textContent = p.info.about || "Опис не додано.";

  const map = document.getElementById("shMap");
  map.innerHTML = "";
  if (p.tags.length === 0) {
    map.textContent = "Інтереси не вибрано.";
  } else {
    Object.entries(CATEGORIES).forEach(([category, tags]) => {
      const chosen = tags.filter(t => p.tags.includes(t));
      if (chosen.length === 0) return;
      const title = document.createElement("h5");
      title.textContent = category;
      map.appendChild(title);
      addStaticChips(map, chosen, p.weights);
    });
  }

  const match = document.getElementById("shMatch");
  const common = document.getElementById("shCommon");
  common.innerHTML = "";
  if (viewer.id === p.id) {
    match.textContent = "Це посилання на твій власний профіль.";
  } else if (viewer.tags.length === 0) {
    match.textContent = "Обери власні інтереси, щоб побачити сумісність із цим профілем.";
  } else {
    const result = compare(viewer.tags, p.tags, viewer.weights);
    match.textContent = "Сумісність із твоїм профілем «" + viewer.name + "»: " + result.percent + "% (спільних інтересів: " + result.common.length + " з " + result.unionSize + ")";
    addStaticChips(common, result.common, viewer.weights);
  }
}
