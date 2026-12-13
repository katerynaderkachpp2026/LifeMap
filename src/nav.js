// Адаптивне меню (SP3-04): кнопка ☰ на вузьких екранах
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function setMenuOpen(open) {
  navLinks.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
  menuToggle.textContent = open ? "✕" : "☰";
}

menuToggle.addEventListener("click", () => setMenuOpen(!navLinks.classList.contains("open")));

// Після вибору пункту меню закриваємо
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenuOpen(false)));

// Esc закриває меню; при розширенні екрана меню скидається
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenuOpen(false); });
window.matchMedia("(min-width: 701px)").addEventListener("change", () => setMenuOpen(false));
