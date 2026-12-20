"""Перевірка зв'язку вітальної сторінки home.html з робочим застосунком index.html.
Запуск (потрібні Python і Playwright):  python tests/home-integration.py
Папка репозиторію береться автоматично (батьківська для tests)."""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(os.environ.get("SITE_DIR", str(pathlib.Path(__file__).resolve().parent.parent)))
URL = lambda p: (ROOT / p).as_uri()
KEY = "lifemap-data"
results = []
def check(name, cond, extra=""):
    results.append(bool(cond))
    print(("  OK   " if cond else "  FAIL ") + name + ((" -> " + str(extra)) if (extra and not cond) else ""))

def data(page):
    return json.loads(page.evaluate(f"localStorage.getItem('{KEY}')") or "null")
def submit(page, name, email=""):
    page.goto(URL("home.html"))
    page.fill("#homeName", name); page.fill("#homeEmail", email)
    page.click('button:text("Створити профіль")'); page.wait_for_load_state()

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 1280, "height": 900})
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    failed = []
    page.on("requestfailed", lambda r: failed.append(r.url))

    print("\n1. Вітальна сторінка і посилання")
    page.goto(URL("home.html"))
    check("home.html відкрилась", "Знайди своїх" in page.inner_text("h1"))
    check("стилі home.css підвантажились", page.evaluate("getComputedStyle(document.querySelector('.btn.block')).backgroundColor") == "rgb(91, 47, 214)")
    hrefs = {a.inner_text().strip(): a.get_attribute("href") for a in page.query_selector_all(".main-nav a")}
    check("меню веде в розділи index.html", hrefs == {"Головна": "home.html", "Профіль": "index.html#profile", "Інтереси": "index.html#interests",
                                                     "Моя LifeMap": "index.html#lifemap", "Збіги": "index.html#matches"}, hrefs)
    page.click('a:text("Дивитися збіги")'); page.wait_for_load_state()
    check("«Дивитися збіги» відкриває index.html#matches", page.url.endswith("index.html#matches") and page.is_visible("#matches h2"), page.url)
    for label, frag in [("Профіль", "#profile"), ("Інтереси", "#interests"), ("Моя LifeMap", "#lifemap")]:
        page.goto(URL("home.html")); page.click(f'.main-nav a:text-is("{label}")'); page.wait_for_load_state()
        check(f"меню «{label}» відкриває index.html{frag}", page.url.endswith("index.html" + frag), page.url)

    print("\n2. Перевірка форми")
    page.evaluate("localStorage.clear()"); page.goto(URL("home.html"))
    page.click('button:text("Створити профіль")')
    check("порожнє ім'я: помилка, залишились на home.html", "Введи" in page.inner_text("#err-homeName") and page.url.endswith("home.html"))
    page.evaluate("document.getElementById('homeName').value = 'А'.repeat(31)"); page.click('button:text("Створити профіль")')
    check("ім'я довше 30 символів відхилено", "до 30" in page.inner_text("#err-homeName"))
    page.fill("#homeName", "Марія"); page.fill("#homeEmail", "bad"); page.click('button:text("Створити профіль")')
    check("неправильна пошта відхилена", "неправильно" in page.inner_text("#err-homeEmail") and page.url.endswith("home.html"))
    check("дані при помилці не записані", data(page) is None)

    print("\n3. Новий користувач: профіль потрапляє в застосунок")
    page.evaluate("localStorage.clear()")
    submit(page, "Марія")   # пошта необов'язкова
    d = data(page)
    check("відкрито index.html#profile", page.url.endswith("index.html#profile"), page.url)
    check("у сховищі один профіль «Марія» і він поточний", d and d["current"] == "Марія" and [p["name"] for p in d["profiles"]] == ["Марія"], d)
    check("структура профілю як в застосунку (tags, weights, info)", d["profiles"][0]["tags"] == [] and d["profiles"][0]["weights"] == {} and set(d["profiles"][0]["info"]) == {"city", "age", "about"})
    check("картка профілю в застосунку показує «Марія»", page.inner_text("#pcName") == "Марія" and page.inner_text("#pcAvatar") == "М")
    check("у застосунку профіль вибраний у списку", page.input_value("#profileSelect") == "Марія")
    check("на головній частині застосунку «Профіль: Марія»", "Марія" in page.inner_text("#heroProfile"))

    print("\n4. Користувач з уже наявними профілями")
    existing = {"current": "Іра", "profiles": [{"name": "Іра", "tags": ["музика", "кава"], "weights": {"музика": 3}, "info": {"city": "Київ", "age": 20, "about": "привіт"}}]}
    page.evaluate("(d)=>localStorage.setItem('lifemap-data', JSON.stringify(d))", existing)
    submit(page, "Дана", "dana@example.com")
    d = data(page)
    check("додано другий профіль «Дана», він поточний", d["current"] == "Дана" and [p["name"] for p in d["profiles"]] == ["Іра", "Дана"], d)
    ira = d["profiles"][0]
    check("профіль «Іра» (теги, важливість, місто, вік, опис) не змінився", ira == existing["profiles"][0], ira)
    check("email не потрапив у профіль", "email" not in json.dumps(d))
    submit(page, "іРа")   # те саме ім'я іншим регістром
    d = data(page)
    check("те саме ім'я не дублюється: відкрито наявний профіль «Іра»", d["current"] == "Іра" and len(d["profiles"]) == 2, d)
    check("у застосунку відкрито «Іра» з її тегами та картою", page.inner_text("#pcName") == "Іра" and "музика" in page.inner_text("#lifemap"), page.inner_text("#lifemap")[:120])
    check("застосунок показує «Інтересів у профілі: 2»", "Інтересів у профілі: 2" in page.inner_text("#pcInterests"), page.inner_text("#pcInterests"))

    print("\n5. Порожній «Мій профіль» не лишається зайвим")
    page.evaluate("localStorage.clear()")
    page.goto(URL("index.html"))
    d0 = data(page)
    check("застосунок сам створює «Мій профіль»", d0 and d0["current"] == "Мій профіль")
    submit(page, "Нова")
    d = data(page)
    check("порожній «Мій профіль» перейменовано на «Нова» (без зайвого профілю)", [p["name"] for p in d["profiles"]] == ["Нова"] and d["current"] == "Нова", d)

    print("\n6. Пошкоджені дані в сховищі")
    page.evaluate("localStorage.setItem('lifemap-data', '{{не json')")
    submit(page, "Ліза")
    d = data(page)
    check("пошкоджені дані: створено чистий профіль «Ліза»", d and d["current"] == "Ліза" and len(d["profiles"]) == 1, d)

    print("\n7. Технічні перевірки")
    check("помилок JavaScript у консолі немає", not errors, errors)
    check("усі файли завантажились", not failed, failed)
    m = b.new_context(viewport={"width": 390, "height": 800}).new_page()
    m.goto(URL("home.html"))
    check("на 390 px у home.html немає горизонтальної прокрутки", not m.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1"))
    b.close()

print(f"\nРЕЗУЛЬТАТ: {sum(results)} з {len(results)} перевірок пройдено")
sys.exit(0 if all(results) else 1)
