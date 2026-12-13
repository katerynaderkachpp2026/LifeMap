import json, re, sys, time, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path("/mnt/user-data/outputs/lifemap")
URL = lambda p: (ROOT / p).as_uri()
results = []
def check(name, cond, extra=""):
    results.append((bool(cond), name, extra))
    print(("  OK   " if cond else "  FAIL ") + name + (("  -> " + str(extra)) if (extra and not cond) else ""))

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 1280, "height": 900})
    page = ctx.new_page()
    errors = []
    failed = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("requestfailed", lambda r: failed.append(r.url))

    # ---------- 1. Навігація з головної ----------
    print("\n1. Навігація з головної")
    page.goto(URL("index.html"))
    check("головна відкрилась (є заголовок «Знайди своїх.»)", "Знайди своїх" in page.inner_text("h1"))
    for text, fname, h1 in [("Інтереси", "interests.html", "Обери інтереси"),
                            ("Моя Life Map", "mymap.html", "Моя Life Map"),
                            ("Збіги", "matches.html", "З ким у тебе найбільше спільного?"),
                            ("Головна", "index.html", "Знайди своїх")]:
        page.click(f'.main-nav a:text-is("{text}")')
        page.wait_for_load_state()
        check(f"меню «{text}» веде на {fname}", page.url.endswith(fname) and h1 in page.inner_text("h1"), page.url)
        check(f"  активний пункт меню на {fname} підсвічений і має aria-current",
              page.get_attribute(".main-nav a.active", "aria-current") == "page")
    page.click('.brand'); page.wait_for_load_state()
    check("логотип веде на головну", page.url.endswith("index.html"))
    page.click('text=Дивитися збіги'); page.wait_for_load_state()
    check("кнопка «Дивитися збіги» на головній веде до збігів", page.url.endswith("matches.html"))

    # ---------- 2. Створення профілю з головної ----------
    print("\n2. Створення профілю на головній")
    page.evaluate("localStorage.clear()")
    page.goto(URL("index.html"))
    page.click('button:text("Створити профіль")')
    check("порожня форма: помилка для імені", "Введи" in page.inner_text("#err-name"))
    check("порожня форма: помилка для пошти", "Введи" in page.inner_text("#err-email"))
    check("порожня форма: залишились на головній", page.url.endswith("index.html"))
    page.fill("#name", "М1"); page.fill("#email", "bad")
    page.click('button:text("Створити профіль")')
    check("ім'я з цифрою відхилено", "лише літери" in page.inner_text("#err-name"))
    check("неправильна пошта відхилена", "неправильно" in page.inner_text("#err-email"))
    page.fill("#name", "Марія"); page.fill("#email", "maria@example.com")
    page.click('button:text("Створити профіль")')
    page.wait_for_load_state()
    check("після створення профілю перехід на «Інтереси»", page.url.endswith("interests.html"), page.url)
    prof = json.loads(page.evaluate("localStorage.getItem('lifemapProfile')"))
    check("профіль збережено (ім'я та пошта)", prof.get("firstName") == "Марія" and prof.get("email") == "maria@example.com", prof)
    check("у шапці з'явився аватар з першою літерою «М»", page.inner_text(".mini-avatar") == "М")
    check("у шапці ім'я «Марія»", page.inner_text(".pname") == "Марія")

    # ---------- 3. Повний профіль ----------
    print("\n3. Сторінка профілю")
    page.click(".avatar-link"); page.wait_for_load_state()
    check("аватар в шапці веде на профіль", page.url.endswith("profile.html"))
    check("форма підставила ім'я та пошту з головної", page.input_value("#firstName") == "Марія" and page.input_value("#email") == "maria@example.com")
    page.click("#saveBtn")
    check("без віку й міста є помилки", "Вкажи вік" in page.inner_text("#err-age") and "Вкажи місто" in page.inner_text("#err-city"))
    page.fill("#age", "15"); page.fill("#city", "Львів")
    page.click("#saveBtn")
    check("вік 15 відхилено", "від 18 до 100" in page.inner_text("#err-age"))
    page.fill("#age", "21"); page.fill("#lastName", "Бакай"); page.select_option("#gender", "Жінка")
    page.fill("#bio", "Люблю гори й каву.\nШукаю компанію.")
    page.click("#saveBtn")
    pv = page.inner_text("#preview")
    check("збережено: у картці ім'я та прізвище", "Марія Бакай" in pv)
    check("збережено: у картці вік, місто, стать", "21 р." in pv and "Львів" in pv and "Жінка" in pv)
    check("збережено: у картці опис", "Люблю гори й каву." in pv)
    check("кнопка стала «Зберегти зміни»", page.inner_text("#saveBtn") == "Зберегти зміни")
    page.fill("#city", "Київ"); page.click("#saveBtn")
    check("редагування: місто змінилось у картці", "Київ" in page.inner_text("#preview") and "Львів" not in page.inner_text("#preview"))
    page.reload()
    check("після оновлення сторінки профіль на місці", page.input_value("#city") == "Київ" and "Марія Бакай" in page.inner_text("#preview"))
    page.fill("#bio", "<b>x</b><script>window.__x=1</script>"); page.click("#saveBtn")
    check("HTML у описі не виконується (захист)", page.evaluate("window.__x") is None and "<b>x</b>" in page.inner_text("#preview"))

    # ---------- 4. Інтереси ----------
    print("\n4. Вибір інтересів та зв'язок із картою")
    page.goto(URL("interests.html"))
    check("кнопка «Створити мою карту» неактивна без вибору", page.is_disabled("#createBtn"))
    for t in ["музика", "походи", "кава", "англійська"]:
        page.click(f'.tag:text-is("{t}")')
    check("лічильник: 4 інтереси", page.inner_text("#bigCount") == "4 інтереси", page.inner_text("#bigCount"))
    check("вибрані теги підсвічені (4 шт.)", page.locator(".tag.on").count() == 4)
    check("у блоці «Твій вибір» 4 чипи", page.locator("#chips .chip").count() == 4)
    page.click('.tag:text-is("кава")')
    check("повторний клік знімає тег", page.inner_text("#bigCount") == "3 інтереси" and page.locator(".tag.on").count() == 3)
    page.click('.tag:text-is("кава")')
    page.click("#createBtn"); page.wait_for_load_state()
    check("«Створити мою карту» веде на «Моя Life Map»", page.url.endswith("mymap.html"))
    check("карта показує 4 вузли", page.locator(".node").count() == 4)
    check("список «Твої теги» має 4 рядки", page.locator(".tag-row").count() == 4)
    check("заголовок: «Твої 4 інтереси»", "Твої 4 інтереси" == page.inner_text("#mapTitle"))
    page.click('.tag-row:has-text("кава") button')
    check("видалення тегу з карти: 3 вузли", page.locator(".node").count() == 3 and page.inner_text("#mapTitle") == "Твої 3 інтереси")
    page.click('text=Редагувати інтереси'); page.wait_for_load_state()
    check("на сторінці інтересів «кава» уже не вибрана", page.locator('.tag.on:text-is("кава")').count() == 0 and page.locator(".tag.on").count() == 3)
    page.click('.tag:text-is("кава")')
    page.click('#clearBtn')
    check("«Очистити вибір» знімає все", page.inner_text("#bigCount") == "0 інтересів" and page.is_disabled("#createBtn"))
    page.goto(URL("mymap.html"))
    check("порожня карта показує підказку", not page.locator("#empty").evaluate("e=>e.classList.contains('hidden')"))

    # ---------- 5. Збіги та алгоритм ----------
    print("\n5. Збіги, відсотки, сортування")
    page.goto(URL("matches.html"))
    check("без інтересів: підказка «Спершу обери інтереси»", "Спершу обери" in page.inner_text("#matches"))
    page.evaluate("localStorage.setItem('lifemapInterests', JSON.stringify(['музика','походи','кава','англійська']))")
    page.reload()
    names = page.locator(".match .nm strong").all_inner_texts()
    pcts  = [int(x.strip("%")) for x in page.locator(".gauge b").all_inner_texts()]
    clean = [re.sub(r"^№\d+", "", n) for n in names]
    print("   Порядок:", list(zip(clean, pcts)))
    check("6 профілів", len(clean) == 6)
    check("відсотки: від найбільшого до найменшого", pcts == sorted(pcts, reverse=True))
    check("Тарас 60%, Олена 40%, Андрій 33%, Богдан 33%, Марта 14%, Соломія 0%",
          list(zip(clean, pcts)) == [("Тарас",60),("Олена",40),("Андрій",33),("Богдан",33),("Марта",14),("Соломія",0)])
    check("рівні 33%: Андрій перед Богданом", clean.index("Андрій") < clean.index("Богдан"))
    check("рівні відсотки мають однакове місце №3", names[2].startswith("№3") and names[3].startswith("№3"), names)
    check("лише один бейдж «Найкращий збіг» і він у Тараса", page.locator(".best").count() == 1 and "Тарас" in page.locator(".match.top").inner_text())
    check("«Вас поєднує» у Тараса: музика, походи та англійська", "музика, походи та англійська" in page.locator(".match").first.locator(".common").inner_text())
    check("ширина кільця = відсотку (60)", page.locator(".gauge").first.evaluate("e=>e.style.getPropertyValue('--v')") == "60")
    page.click("#sortBtn")
    pcts2 = [int(x.strip("%")) for x in page.locator(".gauge b").all_inner_texts()]
    check("кнопка сортування: тепер від найменшого", pcts2 == sorted(pcts2))
    page.click("#sortBtn")
    page.select_option("#minSel", "50")
    check("фільтр «Від 50 %»: лише Тарас", page.locator(".match").count() == 1)
    page.select_option("#minSel", "30")
    check("фільтр «Від 30 %»: 4 профілі", page.locator(".match").count() == 4 and page.inner_text("#profCount") == "4")
    page.select_option("#minSel", "0")

    # ---------- 6. Картки та спільні інтереси ----------
    print("\n6. Взаємодія карток зі спільними інтересами")
    page.click('.ftag:text-is("кава")')
    nm = [re.sub(r"^№\d+", "", n) for n in page.locator(".match .nm strong").all_inner_texts()]
    check("фільтр «кава»: Олена, Андрій, Богдан", nm == ["Олена", "Андрій", "Богдан"], nm)
    check("фільтр показує кнопку «Скинути фільтр»", page.is_visible("#resetFilter"))
    page.click('.match >> nth=0 >> .shared:text-is("музика")')
    nm = [re.sub(r"^№\d+", "", n) for n in page.locator(".match .nm strong").all_inner_texts()]
    check("клік на спільному тезі в картці додає його до фільтра (кава або музика)", set(nm) >= {"Олена", "Андрій", "Богдан", "Тарас", "Марта"}, nm)
    page.click("#resetFilter")
    check("«Скинути фільтр» повертає 6 профілів", page.locator(".match").count() == 6)

    # зміна інтересів змінює збіги
    page.evaluate("localStorage.setItem('lifemapInterests', JSON.stringify(['йога','книги','подорожі']))")
    page.reload()
    first = page.locator(".match .nm strong").first.inner_text()
    check("інші інтереси: першою стає Соломія 100%", first.endswith("Соломія") and page.locator(".gauge b").first.inner_text() == "100%", first)
    check("мало інтересів (<3)? тут 3, підказка схована", page.locator("#fewHint").evaluate("e=>e.classList.contains('hidden')"))
    page.evaluate("localStorage.setItem('lifemapInterests', JSON.stringify(['йога']))")
    page.reload()
    check("1 інтерес: показана підказка про неточність", not page.locator("#fewHint").evaluate("e=>e.classList.contains('hidden')"))

    # ---------- 7. Наскрізний сценарій ----------
    print("\n7. Наскрізний сценарій з нуля")
    page.evaluate("localStorage.clear()")
    page.goto(URL("index.html"))
    page.fill("#name", "Ванесса"); page.fill("#email", "v@example.com")
    page.click('button:text("Створити профіль")'); page.wait_for_load_state()
    for t in ["фото", "музика", "море", "джаз"]:
        page.click(f'.tag:text-is("{t}")')
    page.click("#createBtn"); page.wait_for_load_state()
    page.click('text=Дивитися збіги'); page.wait_for_load_state()
    first = page.locator(".match .nm strong").first.inner_text()
    check("головна → профіль → інтереси → карта → збіги: першою Марта 100%", first.endswith("Марта") and page.locator(".gauge b").first.inner_text() == "100%", first)
    check("профіль у шапці на сторінці збігів", page.inner_text(".pname") == "Ванесса")

    # ---------- 8. Помилки консолі та завантаження файлів ----------
    print("\n8. Технічні перевірки")
    check("помилок JavaScript немає", not errors, errors)
    check("жоден файл не завантажився з помилкою", not failed, failed)

    # доступність: у кожного поля є підпис
    unlabeled = []
    for p in ["index.html","interests.html","mymap.html","matches.html","profile.html"]:
        page.goto(URL(p))
        bad = page.evaluate("""()=>[...document.querySelectorAll('input,select,textarea')].filter(e=>{
            if(e.type==='hidden') return false;
            const id=e.id; const lab=id && document.querySelector('label[for="'+id+'"]');
            return !(lab || e.getAttribute('aria-label') || e.closest('label'));
          }).map(e=>e.id||e.name||e.tagName)""")
        if bad: unlabeled.append((p,bad))
        h1 = page.locator("h1").count()
        check(f"{p}: рівно один заголовок h1 і є посилання «Перейти до змісту»", h1 == 1 and page.locator(".skip").count() == 1, h1)
        lang = page.evaluate("document.documentElement.lang")
        check(f"{p}: lang=uk", lang == "uk")
    check("усі поля форм мають підписи", not unlabeled, unlabeled)

    # продуктивність
    perf = []
    for p in ["index.html","interests.html","mymap.html","matches.html","profile.html"]:
        page.goto(URL(p))
        t = page.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0];return Math.round(n.domContentLoadedEventEnd)})()")
        perf.append((p, t))
    print("   DOMContentLoaded (мс):", perf)
    check("кожна сторінка готова швидше ніж за 1000 мс", all(t < 1000 for _, t in perf), perf)

    # мобільна ширина: немає горизонтального скролу
    m = b.new_context(viewport={"width": 390, "height": 800}).new_page()
    m.evaluate("0")
    m.goto(URL("matches.html"))
    m.evaluate("localStorage.setItem('lifemapInterests', JSON.stringify(['музика','походи','кава','англійська']))")
    over = []
    for p in ["index.html","interests.html","mymap.html","matches.html","profile.html"]:
        m.goto(URL(p))
        if m.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1"): over.append(p)
    check("на екрані 390 px немає горизонтальної прокрутки", not over, over)
    b.close()

ok = sum(1 for r in results if r[0]); bad = [r for r in results if not r[0]]
print(f"\nРЕЗУЛЬТАТ: {ok} з {len(results)} перевірок пройдено")
for r in bad: print("  ПРОВАЛЕНО:", r[1], r[2])
sys.exit(1 if bad else 0)
