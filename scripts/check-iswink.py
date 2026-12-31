"""Local responsive review for the iswink Nuxt templates. Never forwards browser writes."""
import argparse
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


VIEWS = [(390, 844), (834, 1194), (1194, 834), (1440, 900)]
EDGES = [320, 720, 721, 1024, 1025, 1441, 1920, 1921]


def project_image(route, media):
    """Optionally serve public gallery photos from a local cache without contacting the CDN."""
    if not media:
        route.continue_(headers={"accept": "image/*"})
        return
    path = urlsplit(route.request.url).path
    match = re.fullmatch(r"/(?:trips|dest|guides)/([a-z0-9-]+)-\d+\.(?:jpg|webp)", path)
    if match:
        for name in (Path(path).name, match[1] + "-1600.webp", match[1] + ".webp"):
            photo = media / name
            if photo.is_file():
                route.fulfill(path=photo)
                return
    print("No cached photo:", path, flush=True)
    route.abort()


def check_layout(page, name, width, height):
    page.set_viewport_size({"width": width, "height": height})
    page.evaluate("document.fonts.ready")
    page.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
    expect(page.locator("main h1")).to_have_count(1)
    overflow = page.evaluate("""() => {
        const w = document.documentElement.clientWidth
        const bad = Array.from(document.querySelectorAll("main h1, main h2, main form, .site-header__navigation, main .iw-section"))
            .filter(el => el.getBoundingClientRect().right > w + 1 || el.getBoundingClientRect().left < -1)
        return [document.documentElement.scrollWidth - w, bad.map(el => el.className)]
    }""")
    assert overflow[0] <= 1 and not overflow[1], (name, width, overflow)
    if name == "home":
        # Global list resets and the default SVG size can hide content without overflowing the page.
        hierarchy = page.evaluate("""() => {
            const css = selector => getComputedStyle(document.querySelector(selector))
            const size = selector => parseFloat(css(selector).fontSize)
            const icon = css('.facts li svg')
            const numbers = [...document.querySelectorAll('.steps li > span')]
            const accents = [...document.querySelectorAll('main h2 .iw-heading__accent')]
            const brand = icon.color
            return {
                facts: parseFloat(icon.width) >= 20 && document.querySelectorAll('.facts li').length === 3,
                numbered: numbers.map(el => el.innerText).join(' ') === '01 02 03'
                    && numbers.every(el => el.offsetWidth > 0 && getComputedStyle(el).color === brand),
                fields: document.querySelectorAll('.contact .fields :is(input, textarea)').length === 5,
                providers: document.querySelectorAll('#responsibility article').length === 2,
                steps: size('.steps h3') >= size('.steps p'),
                accents: accents.length >= 1 && accents.every(el => getComputedStyle(el).color === brand)
            }
        }""")
        assert all(hierarchy.values()), (name, width, hierarchy)
        # PC 首屏应露出目的地照片。卡片数可随推荐减少，空内容时不做假数据断言。
        cards = page.locator(".home-places .place")
        if cards.count():
            top, columns = cards.evaluate_all("""items => {
                const rows = items.map(el => el.getBoundingClientRect().top)
                return [rows[0], rows.filter(y => Math.abs(y - rows[0]) < 1).length]
            }""")
            assert columns == min(cards.count(), 4 if width >= 1025 else 2), (width, columns)
            if (width, height) == (1440, 900):
                assert top <= height - 90, f"Destination photos start at {top}px"
        if page.locator(".journeys").count():
            expect(page.locator(".journeys .feature a.iw-link")).to_have_count(1)
            assert page.locator(".journeys .sample").count() <= 3
            expect(page.locator(".journeys .ask-planner a")).to_have_attribute("href", "/en/custom")
    if name in ("privacy", "terms"):
        layout = page.locator("main article").evaluate("""article => {
            const trail = article.querySelector('.trail')
            const intro = article.querySelector('.intro')
            const toc = article.querySelector('.policy nav')
            const lefts = [trail, intro.querySelector('h1'), toc].map(el => el.getBoundingClientRect().left)
            return {
                overlap: trail.getBoundingClientRect().bottom - intro.getBoundingClientRect().top,
                offset: Math.max(...lefts) - Math.min(...lefts),
                trail: getComputedStyle(trail).position,
                toc: getComputedStyle(toc).position
            }
        }""")
        assert layout["overlap"] <= 1 and layout["offset"] <= 1, (name, width, layout)
        assert layout["trail"] == "static", (name, width, layout)
        assert layout["toc"] == ("sticky" if width > 1024 and height > 640 else "static"), (name, width, layout)
    if name in ("companion", "full"):
        # An accidentally unstyled grid child can be only one column wide without overflowing the page.
        layout = page.locator(".enquiry form").evaluate("""form => {
            const rect = form.getBoundingClientRect()
            return [getComputedStyle(form).display, rect.width / form.parentElement.clientWidth,
                    rect.height, form.scrollWidth - form.clientWidth]
        }""")
        assert layout[0] == "grid" and layout[1] >= (0.98 if width <= 1024 else 0.5), (name, width, layout)
        assert layout[2] < 2300 and layout[3] <= 1, (name, width, layout)


def check_header(page):
    header = page.locator("header.site-header")
    account = header.get_by_role("button", name="My account", exact=True)
    language = header.get_by_role("button", name="Language", exact=True)
    panels = header.locator(".iw-header-menu__panel:visible")
    account.hover()
    expect(panels.get_by_role("link", name="Sign in")).to_be_visible()
    page.keyboard.press("Escape")
    expect(panels).to_have_count(0)
    expect(account).to_be_focused()
    account.press("Enter")
    expect(account).to_have_attribute("aria-expanded", "true")
    page.keyboard.press("Escape")
    expect(panels).to_have_count(0)
    account.click()
    expect(page).to_have_url(re.compile(r"/en/login\?redirect="))
    globe = page.locator(".access header").get_by_role("button", name="Language", exact=True)
    globe.hover()
    expect(globe).to_have_attribute("aria-expanded", "true")
    page.keyboard.press("Escape")
    expect(globe).to_be_focused()
    page.locator(".access__back").click()
    expect(account).to_be_visible()
    account.hover()
    expect(account).to_have_attribute("aria-expanded", "true")
    language.hover()
    expect(language).to_have_attribute("aria-expanded", "true")
    expect(account).to_have_attribute("aria-expanded", "false")
    expect(panels).to_have_count(1)
    current = panels.locator('[aria-current="true"]')
    expect(current).to_have_text("English")
    before = page.url
    current.click()
    expect(panels).to_have_count(0)
    expect(language).to_be_focused()
    expect(page).to_have_url(before)


def check_home(page, posts):
    categories = page.locator(".navigation__menu a[aria-expanded], .navigation__menu a:has(svg)")
    if categories.count():
        categories.first.hover()
        panel = page.locator(".navigation-submenu")
        expect(panel).to_have_class(re.compile("navigation-submenu--open"))
        # A rounded card can clip the first letter without causing horizontal overflow.
        cards = panel.locator(".header-product-item--photo:visible")
        assert cards.evaluate_all("""cards => cards.every(card => {
            const style = getComputedStyle(card)
            return style.overflow === 'visible' || style.borderBottomLeftRadius === '0px'
        })"""), "Travel menu cuts off the lower left of a photo caption"
        page.keyboard.press("Escape")
        expect(panel).not_to_have_class(re.compile("navigation-submenu--open"))
    check_header(page)
    expect(page.locator(".float-tools button")).to_be_visible()
    expect(page.locator(".float-tools a")).to_have_attribute("href", "/en/custom#custom-form")
    hero = page.locator(".hero")
    actions = hero.locator(".actions a")
    expect(actions).to_have_count(2)
    expect(actions.first).to_have_attribute("href", "/en/custom")
    expect(actions.last).to_have_attribute("href", "/en/staff")
    slides = hero.locator(".switch [aria-pressed]")
    expect(hero.locator(".scenery.running")).to_have_count(0)
    if slides.count() > 1:
        slides.nth(1).click()
        expect(slides.nth(1)).to_have_attribute("aria-pressed", "true")
        slides.first.click()
        expect(slides.first).to_have_attribute("aria-pressed", "true")
    page.emulate_media(reduced_motion="no-preference")
    hero.locator(".switch .iw-icon").click()
    expect(hero.locator(".scenery.running")).to_have_count(0)
    hero.locator(".switch .iw-icon").click()
    expect(hero.locator(".scenery.running")).to_have_count(1)
    page.emulate_media(reduced_motion="reduce")
    expect(hero.locator(".scenery.running")).to_have_count(0)
    expect(page.locator(".host-help p a")).to_have_attribute("href", "/en/companion")
    expect(page.locator(".host-help > a")).to_have_attribute("href", "/en/staff/apply")
    expect(page.locator(".travel-footer a[href='/en/full']")).to_be_visible()
    questions = page.locator("#faq details")
    if questions.count():
        question = questions.nth(1) if questions.count() > 1 else questions.first
        if not question.locator("p").is_visible():
            question.locator("summary").click()
        expect(question.locator("p")).to_be_visible()
        expect(question.locator("summary")).to_have_css(
            "color", page.locator("#faq .iw-heading__accent").evaluate("el => getComputedStyle(el).color"))
    else:
        expect(page.locator("#faq a")).to_have_attribute("href", "#consult")
    form = page.locator("main form")
    submit = form.locator("button[type=submit]")
    submit.click()
    expect(form.locator('[aria-invalid="true"]')).to_have_count(2)
    form.locator('[name=name]').fill("UI check")
    form.locator('[name=email]').fill("bad-address")
    submit.click()
    expect(form.locator('[name=email]')).to_have_attribute("aria-invalid", "true")
    assert not posts
    form.locator('[name=email]').fill("ui-check@example.invalid")
    form.locator('[name=people]').fill("2")
    form.locator('[name=requirement]').fill("Family travel")
    page.set_viewport_size({"width": 390, "height": 844})
    expect(form.locator('[name=name]')).to_have_value("UI check")
    submit.click()
    expect(form.get_by_role("alert")).to_be_visible()
    expect(form.locator('[name=email]')).to_have_value("ui-check@example.invalid")
    submit.click()
    expect(page.get_by_role("dialog")).to_be_visible()
    assert len(posts) == 2 and posts[1]["travelerCount"] == 2
    assert posts[1]["message"] == "Family travel"
    assert posts[1]["sourcePage"] == "/en" and posts[1]["requestKey"]
    assert posts[0] == posts[1], "Retry must reuse the consultation key"
    page.keyboard.press("Escape")
    expect(page.get_by_role("dialog")).to_have_count(0)
    expect(form.locator('[name=name]')).to_have_value("")
    expect(page.locator("header.site-header .mobile-account a")).to_have_attribute("href", re.compile(r"/en/login\?redirect="))
    menu = page.locator(".navigation__menu-btn")
    menu.click()
    expect(page.locator(".site-slide-menu a[href='/en/companion']").first).to_be_visible()


def check_enquiry_position(page):
    page.wait_for_function("""() => {
        const el = document.querySelector('.enquiry')
        return el && Math.abs(el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop)) < 3
    }""", timeout=5000)


def check_calendar(page, date):
    original = page.viewport_size
    date.click()
    expect(page.locator(".iw-calendar .mi-date-picker:visible")).to_be_visible()
    page.keyboard.press("Escape")
    for width, height in [(320, 610), (640, 320)]:
        page.set_viewport_size(dict(width=width, height=height))
        date.evaluate("el => el.scrollIntoView({block: 'center', behavior: 'instant'})")
        date.click()
        panel = page.locator(".iw-calendar .mi-date-picker:visible")
        expect(panel).to_be_visible()
        page.wait_for_function("""field => {
            const a = field.closest('.mi-date-editor').getBoundingClientRect()
            const b = document.getElementById(field.getAttribute('aria-controls')).querySelector('.mi-date-picker').getBoundingClientRect()
            const day = document.getElementById(field.getAttribute('aria-controls')).querySelector('td.available').getBoundingClientRect()
            return day.width >= 44 && day.height >= 44 && day.top >= b.top - 1 && day.bottom <= b.bottom + 1 &&
                b.height > 80 && b.top >= -1 && b.bottom <= innerHeight + 1 &&
                b.left >= -1 && b.right <= innerWidth + 1 && (a.bottom < b.top || b.bottom < a.top)
        }""", arg=date.element_handle(), timeout=5000)
        page.keyboard.press("Escape")
        expect(date).to_be_focused()
    page.set_viewport_size(original)


def enter_date(field, value):
    field.click()
    field.fill(value)
    field.press("Enter")
    expect(field).to_have_value(value)


def check_date_entry(page, field):
    enter_date(field, "2000-02-29")
    expect(field).to_have_accessible_description("Choose today or a later date.")
    expect(page.locator(".iw-calendar:visible")).to_have_count(0)
    field.click()
    field.fill("2099-02-29")
    field.press("Tab")
    expect(field).to_have_value("")
    expect(field).to_have_accessible_description("Enter a valid date as YYYY-MM-DD.")
    enter_date(field, "2096-02-29")
    expect(field).to_have_attribute("aria-invalid", "false")
    clear = page.locator(".iw-date__clear")
    expect(clear).to_have_accessible_name(re.compile("^Clear "))
    clear.click()
    expect(field).to_have_value("")
    expect(field).to_be_focused()


def check_custom(page, posts):
    check_layout(page, "custom", 1158, 909)
    form = page.locator(".plan-form__card")
    expect(page.locator(".f-card")).to_have_css("background-color", "rgb(255, 255, 255)")
    expect(page.locator(".f-modes a")).to_have_count(3)
    expect(page.locator(".f-modes a[aria-current=page]")).to_have_attribute("href", "/en/custom")
    expect(form.locator(".mi-input__wrapper").first).to_have_css("min-height", "48px")
    fields = form.locator("input:not([type=checkbox])")
    city, people, date, email = [fields.nth(i) for i in range(4)]
    submit = form.locator(".plan-form__submit")
    check_calendar(page, date)
    check_date_entry(page, date)
    page.set_viewport_size({"width": 1440, "height": 900})
    submit.click()
    expect(form.locator(".is-error").first).to_be_visible()

    page.set_viewport_size({"width": 390, "height": 844})
    city.fill("Guilin")
    enter_date(date, "2099-03-01")
    email.fill("check@example.invalid")
    form.locator("details summary").click()
    groups = form.locator(".plan-form__group")
    for index in range(3):
        groups.nth(index).locator("button").first.click()
    form.locator("textarea").fill("Family trip")
    form.locator("input[type=checkbox]").check()
    for invalid in ("2 adults 1 child", "0", "-1", "1.5"):
        people.fill(invalid)
        submit.click()
        expect(form.locator(".form-fields .is-error")).to_have_count(1)
        assert not posts, (invalid, posts)
    people.fill("3")
    assert not posts
    submit.click()
    expect(page.get_by_text("Test error", exact=True)).to_be_visible()
    expect(email).to_have_value("check@example.invalid")
    expect(people).to_have_value("3")
    expect(form.locator(".plan-form__pill--on")).to_have_count(3)
    selected = form.locator(".plan-form__pill[aria-pressed=true]")
    expect(selected).to_have_count(3)
    expect(selected.first).to_have_css("border-top-color", "rgb(20, 100, 85)")
    submit.click()
    success = page.locator(".plan-form__success")
    expect(success.locator("a")).to_have_attribute("href", "/en/user/my-travel?tab=travel")
    assert len(posts) == 2 and posts[0] == posts[1], posts
    body = posts[1]
    assert body["travelerCount"] == 3 and body["destination"] == "Guilin"
    assert body["startDate"] == "2099-03-01" and body["email"] == "check@example.invalid"
    assert body["budget"] == "Under $1,500/person" and body["needEscort"] is True
    assert json.loads(body["preferences"]) == ["Deep Exploration", "Private Car"]
    assert body["specialRequirements"] == "Family trip\nCompanion service needed"
    success.locator("button").click()
    for field in (city, date, people, email, form.locator("textarea")):
        expect(field).to_have_value("")
    expect(form.locator(".plan-form__pill--on")).to_have_count(0)
    expect(form.locator("input[type=checkbox]")).not_to_be_checked()
    city.fill("Beijing")
    expect(city).to_have_attribute("aria-expanded", "false")
    enter_date(date, "2099-04-01")
    email.fill("another@example.invalid")
    submit.click()
    expect(success).to_be_visible()
    assert len(posts) == 3 and "travelerCount" not in posts[-1] and "budget" not in posts[-1]
    assert posts[-1]["destination"] == "Beijing" and posts[-1]["email"] == "another@example.invalid"
    print("OK custom request headcount validation, retry, payload and reset", flush=True)


def service_payload(post):
    # The optional ID comes from this tenant's live destination directory.
    data = dict(post)
    # Each isolated visit opens this public service page without a referrer.
    assert data.pop("firstLandingPage") == data["sourcePage"]
    assert data.pop("firstChannel") == "unknown"
    if "destinationId" in data:
        assert type(data["destinationId"]) is int and data.pop("destinationId") > 0
    return data


def check_service(page, posts, full):
    form = page.locator(".enquiry form")
    modes = page.locator(".f-modes a")
    expect(modes).to_have_count(3)
    expect(page.locator(".f-modes a[aria-current=page]")).to_have_attribute("href", "/en/full" if full else "/en/companion")
    page.set_viewport_size({"width": 390, "height": 844})
    expect(form).to_be_visible()
    page.set_viewport_size({"width": 1440, "height": 900})
    if full:
        form.locator(".options").first.locator("input").first.check()
        expect(form.locator(".options").first.locator("input:checked")).to_have_count(1)
    city = form.locator("input[name=destination]")
    dates = form.locator(".iw-date input")
    expect(dates).to_have_count(2)
    start, end = dates.nth(0), dates.nth(1)
    for field, hint, required in [(start, "Select start date", True), (end, "Select end date", not full)]:
        expect(field).to_have_attribute("type", "text")
        expect(field).to_have_attribute("placeholder", hint)
        expect(field).to_have_js_property("required", required)
        expect(field).to_have_accessible_name(hint.removeprefix("Select ").capitalize())
        check_calendar(page, field)
    check_date_entry(page, start)
    assert not posts
    submit = form.locator("button[type=submit]")
    if not full:
        form.locator(".check").last.click()
        expect(form.locator("textarea")).to_have_count(2)
        city.fill("Shanghai")
        form.get_by_label("English", exact=True).check()
        form.get_by_label("Local guiding", exact=True).check()
        form.locator("textarea").first.fill("Old town in the morning")
        form.locator("textarea").last.fill("Cultural walks")
        enter_date(start, "2099-03-01")
        page.set_viewport_size({"width": 390, "height": 844})
        submit.click()
        expect(page).to_have_url(re.compile(r"/login\?redirect=.*companion"), timeout=20000)
        assert not posts
        login = page.locator("main form").first
        login.locator("input[name=account]").fill("ui-check@example.invalid")
        login.locator("input[type=password]").fill("local-only-fixture")
        login.locator("button[type=submit]").click()
        expect(page).to_have_url(re.compile(r"/companion#cp-form$"), timeout=20000)
        expect(city).to_have_value("Shanghai")
        expect(form.locator("textarea").last).to_have_value("Cultural walks")
        expect(form.locator("textarea").first).to_have_value("Old town in the morning")
        submit.click()
        expect(start).to_have_value("2099-03-01")
        expect(end).to_have_attribute("aria-invalid", "true")
        assert not posts
        enter_date(end, "2099-03-01")
        submit.click()
        expect(page.locator(".success a")).to_have_attribute("href", "/en/user/my-travel?tab=escort")
        assert len(posts) == 1 and service_payload(posts[0]) == {
            "sourcePage": "/en/companion", "timeSlot": 1,
            "destination": "Shanghai", "startDate": "2099-03-01", "endDate": "2099-03-01",
            "travelerCount": 1, "serviceTypes": '["Guide"]', "languageNeeds": '["English"]',
            "isOwnItinerary": True, "ownItineraryDesc": "Old town in the morning",
            "specialRequirements": "Cultural walks",
        }, posts
        return

    submit.click()
    expect(form.locator("[aria-invalid=true]")).to_have_count(3)
    city.fill("Beijing")
    form.locator("input[type=email]").fill("ui-check@example.invalid")
    end.click()
    end.fill("2099-09-31")
    end.press("Enter")
    expect(end).to_have_value("")
    expect(end).to_have_accessible_description("Enter a valid date as YYYY-MM-DD.")
    form.get_by_role("button", name="Leave blank").click()
    expect(end).to_have_attribute("aria-invalid", "false")
    # The calendar blocks earlier days. Changing the start after picking the end can still invert the range.
    enter_date(end, "2099-02-01")
    enter_date(start, "2099-02-02")
    expect(end).to_have_accessible_description("Choose an end date on or after your start date.")
    form.locator("input[name=travelerCount]").fill("51")
    submit.click()
    expect(form.locator("[aria-invalid=true]")).to_have_count(2)
    assert not posts
    expect(end).to_have_attribute("aria-invalid", "true")
    expect(end).to_have_accessible_description("Choose an end date on or after your start date.")
    end.click()
    days = page.locator(".iw-calendar .mi-date-picker:visible td.available")
    expect(days.get_by_text("1", exact=True)).to_have_count(0)
    expect(days.get_by_text("2", exact=True)).to_be_visible()
    days.get_by_text("5", exact=True).click()
    expect(end).to_have_value("2099-02-05")
    expect(end).to_have_attribute("aria-invalid", "false")
    form.locator("input[name=travelerCount]").fill("2")
    form.locator("select[name=budget]").select_option(index=1)
    form.get_by_label("English", exact=True).check()
    page.set_viewport_size({"width": 390, "height": 844})
    expect(city).to_have_value("Beijing")
    submit.click()
    expect(form.get_by_role("alert")).to_be_visible()
    expect(city).to_have_value("Beijing")
    submit.click()
    expect(page.locator(".success a")).to_have_attribute("href", "/en/user/my-travel")
    assert len(posts) == 2 and posts[1] == posts[0]
    assert service_payload(posts[1]) == {
        "sourcePage": "/en/full",
        "destination": "Beijing", "startDate": "2099-02-02", "endDate": "2099-02-05",
        "email": "ui-check@example.invalid", "travelerCount": 2, "budget": "Under $1,500",
        "preferences": '["Cultural Guide","English"]', "serviceType": 2, "needEscort": True,
    }, posts


def check_directory(page, routes):
    cards = page.locator(".directory .staff-card")
    total = cards.count()
    if not total:
        return
    link = cards.first.get_attribute("href")
    routes["profile"] = link.removeprefix("/en")
    assert not page.locator("a a").count()
    for name in ("city", "lang", "interest"):
        select = page.locator(f".lo-filters select[name={name}]")
        if select.locator("option").count() > 1:
            select.select_option(index=1)
            expect(page).to_have_url(re.compile(fr"[?&]{name}="))
            assert 0 < cards.count() <= total
            page.locator(".lo-clear").click()
            expect(page).to_have_url(re.compile("/staff$"))
            expect(cards).to_have_count(total)


def check_sample_guides(page):
    groups = page.locator(".j-chips")
    cards = page.locator(".j-card[href*='/articles/']")
    robots = page.locator("meta[name=robots]").first
    expect(cards).to_have_count(3)
    groups.get_by_text("Destinations", exact=True).click()
    expect(cards).to_have_count(2)
    page.locator(".topics").get_by_text("Yunnan", exact=True).click()
    expect(cards).to_have_count(1)
    expect(page).to_have_url(re.compile(r"categoryId=52"))
    expect(page).to_have_title(re.compile("Yunnan"))
    groups.get_by_text("Getting around", exact=True).click()
    expect(cards).to_have_count(0)
    expect(robots).to_have_attribute("content", re.compile("noindex"))
    page.locator("main .iw-link").first.click()
    expect(cards).to_have_count(3)
    expect(robots).to_have_attribute("content", re.compile("^index"))


def check_topic_selects(page, origin, snapshot):
    """Exercise the native select only when a real category group has enough children."""
    data = json.loads(snapshot.read_text(encoding="utf-8-sig"))
    groups = data["promotion/mall-article-category/list/top"]
    select = page.locator(".itinerary .topics select")
    checked = []

    def link(topic):
        return f"{origin}/en/articles?categoryId={int(topic['id'])}"

    def selected(topic, response=None):
        expected = str(topic["id"])
        expect(page).to_have_url(link(topic))
        expect(page).to_have_title(re.compile(re.escape(topic["name"])))
        if response is not None:
            assert response.ok, (response.url, response.status)
            values = page.evaluate("""html => {
                const doc = new DOMParser().parseFromString(html, 'text/html')
                return Array.from(doc.querySelectorAll('.itinerary .topics option[selected]'), option => option.value)
            }""", response.text())
            assert values == [expected], ("SSR selected topic", link(topic), values)
        expect(select).to_have_value(expected)
        expect(select.locator("option:checked")).to_have_text(topic["name"])

    for group in groups:
        children = group.get("childCategory") or group.get("children") or []
        if len(children) + 1 <= 6:  # The first option is All.
            continue
        first, last = children[0], children[-1]
        selected(first, page.goto(link(first), wait_until="networkidle", timeout=60000))
        expect(select.locator("option")).to_have_count(len(children) + 1)
        selected(first, page.reload(wait_until="networkidle", timeout=60000))
        select.select_option(str(last["id"]))
        selected(last)
        page.go_back()
        selected(first)
        checked.append(dict(group=group["id"], options=len(children) + 1, direct=first["id"], switched=last["id"]))
    print("OK direct, refresh, select and back" if checked else "SKIP no long category groups", checked, flush=True)
    return checked


def check_subscription(page, posts):
    form = page.locator("footer form.site-footer__form")
    email = form.locator("#newsletter-email")
    submit = form.locator("button[type=submit]")
    expect(form.locator('a[href="/en/privacy#email"]')).to_be_visible()
    email.fill("bad-address")
    email.press("Enter")
    expect(email).to_have_attribute("aria-invalid", "true")
    assert not posts
    sample = "newsletter@example.invalid"
    email.fill(sample)
    submit.click()
    expect(form.get_by_role("status")).to_contain_text("try again")
    expect(email).to_have_value(sample)
    email.press("Enter")
    expect(form.get_by_role("status")).to_contain_text("received")
    expect(email).to_have_value("")
    assert posts == [{"email": sample}, {"email": sample}]
    print("OK newsletter validation, failed submission, retry, clear and unsubscribe link")


def run(args):
    root = args.url.rstrip("/")
    assert urlsplit(root).hostname in ("127.0.0.1", "localhost", "::1"), "Use a local Nuxt server"
    sample = args.sample_url.rstrip("/")
    if sample:
        assert urlsplit(sample).hostname in ("127.0.0.1", "localhost", "::1")
    fixtures = {root: args.fixture, sample: args.sample_fixture}
    out = args.out / args.browser
    out.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(Path(__file__).with_name("iswink-review.html"), args.out / "index.html")
    posts = []
    failures = []

    def intercept(route):
        req = route.request
        target = urlsplit(req.url)
        headers = {"Access-Control-Allow-Origin": origin}
        if req.method == "POST" and target.path.endswith(("/travel/consultation/create", "/travel/inquiry/create", "/crm/clue/create-email-subscription")):
            posts.append(req.post_data_json)
            payload = {"code": 1, "msg": "Test error"} if len(posts) == 1 else {"code": 0, "data": 123}
            route.fulfill(status=200, json=payload, headers=headers)
        elif req.method == "POST" and target.path.endswith("/travel/escort-inquiry/create"):
            posts.append(req.post_data_json)
            route.fulfill(status=200, json={"code": 0, "data": 456}, headers=headers)
        elif req.method == "POST" and target.path.endswith("/member/auth/account-login"):
            route.fulfill(status=200, json={"code": 0, "data": {"accessToken": "iswink-ui-check", "refreshToken": "test-only"}}, headers=headers)
        elif req.headers.get("authorization") == "iswink-ui-check":
            # An isolated browser test account must never reach a backend.
            data = {"id": 9999999, "nickname": "Local test"} if target.path.endswith("/member/user/get") else []
            route.fulfill(status=200, json={"code": 0, "data": data}, headers=headers)
        elif req.method not in ("GET", "HEAD", "OPTIONS"):
            route.abort()
        elif req.resource_type == "image" and target.hostname == "img.iswink.com":
            project_image(route, args.media)
        elif req.url.startswith(origin + "/") or (api and req.url.startswith(api + "/")):
            route.continue_()
        else:
            route.abort()

    with sync_playwright() as playwright:
        browser = getattr(playwright, args.browser).launch()
        routes = {"home": "", "list": "/case", "custom": "/custom", "detail": "/trips/" + args.trip}
        routes.update({"companion": "/companion", "full": "/full", "staff": "/staff", "profile": "/staff/" + args.staff, "articles": "/articles"})
        routes.update({"first": "/articles/planning/first-trip-to-china", "quotes": "/articles/planning/compare-private-china-tour-quotes", "withHost": "/articles/planning/when-to-book-a-local-host"})
        routes.update(privacy="/privacy", terms="/terms")
        if sample:
            routes.update({"guides": "/articles", "article": "/articles/9001"})
        for name in args.pages or list(routes):
            posts.clear()
            if name == "profile" and not re.fullmatch(r"/staff/\d+", routes[name]):
                raise ValueError("Use --staff with a public ID or include staff first")
            if name in ("guides", "article") and not sample:
                raise ValueError("Sample guide checks require --sample-url")
            if name == "detail" and not re.fullmatch(r"/trips/\d+", routes[name]):
                raise ValueError("Use --trip with an existing ID or include home first")
            page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce", service_workers="block")
            page.route("**/*", intercept)
            page.route_web_socket("**/*", lambda socket: socket.on_message(lambda _: None))
            page.on("pageerror", lambda error, key=name: failures.append(f"{key}: {error}"))
            page.on("console", lambda m: failures.append(name + " " + m.text[:240]) if "hydration" in m.text.lower() else None)
            origin = sample if name in ("guides", "article") else root
            api = f"http://127.0.0.1:{fixtures[origin]}/app-api" if fixtures[origin] else None
            response = page.goto(origin + "/en" + routes[name], wait_until="domcontentloaded", timeout=120000)
            assert response.ok, (name, response.status)
            if not args.client:
                assert len(re.findall(r"<h1\b", response.text())) == 1, (name, response.status, "SSR")
            if api:
                assert api == page.evaluate("window.__NUXT__.config.public.apiBaseProxyPath"), "Wrong fixture preview"
            page.wait_for_selector("main h1")
            page.evaluate("document.fonts.ready")
            if args.client:
                page.add_style_tag(content="#nuxt-devtools-container,nuxt-devtools,#__nuxt-devtools-container{display:none!important}")
            if name == "home":
                expect(page.locator(".hero .shot img").first).to_be_visible()
                expect(page.get_by_role("heading", name="Your China trip, your way.")).to_be_visible()
                robots = page.locator('meta[name="robots"]')
                if robots.count():
                    assert "noindex" not in (robots.first.get_attribute("content") or "")
            page.evaluate("document.querySelectorAll('main img').forEach(i => i.loading='eager')")
            page.wait_for_function("Array.from(document.querySelectorAll('main img')).every(i => i.complete)", timeout=45000)
            page.evaluate("Promise.allSettled([...document.querySelectorAll('main img')].map(i => i.decode()))")
            if args.media:
                broken = page.locator("main img").evaluate_all("imgs => imgs.filter(i => !i.naturalWidth).map(i => i.currentSrc || i.src)")
                if broken:
                    failures.append(f"{name}: undecoded images {broken}")
            if name == "home":
                link = page.locator("main a[href*='/trips/']").first
                if not args.trip and link.count():
                    routes["detail"] = link.get_attribute("href").removeprefix("/en")
            expect(page.locator("main")).not_to_contain_text(re.compile(r"(?:iw|explore|travel\.companion|tour\.guideList)\.[a-zA-Z]+"))
            if name in ("home", "full", "companion", "custom"):
                expect(page.locator('main form .privacy-note a[href="/en/privacy"]')).to_be_visible()
            if name in ("terms", "privacy"):
                check_layout(page, name, 1158, 909)
                page.evaluate("window.scrollTo({ top: 420, behavior: 'instant' })")
                expect(page.locator("main .trail")).not_to_be_in_viewport()
                page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
                expect(page.locator("main .policy")).to_be_visible()
                expect(page.locator("main .policy")).to_have_css("display", "grid")
                expect(page.locator("main .policy nav a").first).to_have_css("display", "flex")
                expect(page.locator("main")).not_to_contain_text(re.compile(r"policies\.|undefined"))
                links = page.locator('main .policy nav a[href^="#"]')
                assert links.count() >= 5
                for anchor in links.all():
                    expect(page.locator("main " + anchor.get_attribute("href"))).to_have_count(1)
                expect(page.locator('main #contact a[href^="mailto:"]')).to_be_visible()
            for width in EDGES:
                check_layout(page, name, width, 900)
            for width, height in VIEWS:
                check_layout(page, name, width, height)
                if name == "home":
                    for path in ("terms", "privacy"):
                        expect(page.locator(f'.travel-footer a[href="/en/{path}"]')).to_be_visible()
                    expect(page.locator("footer .legal")).to_have_css("display", "flex")
                page.screenshot(path=out / f"{name}-{width}.jpg", quality=90, full_page=True, animations="disabled")
            if name == "home":
                check_home(page, posts)
                if args.fixture:
                    expect(page.locator("footer form.site-footer__form")).to_have_count(0)
                    expect(page.locator("footer .support-email")).to_be_visible()
            if name in ("privacy", "terms"):
                page.locator('main .policy nav a[href="#contact"]').click()
                expect(page.locator("main #contact")).to_be_in_viewport()
                expect(page.locator("main #contact a.iw-link")).to_have_attribute(
                    "href", "/en/terms" if name == "privacy" else "/en/privacy")
            if name == "list":
                filters = page.locator(".j-filters select")
                expect(filters).to_have_count(3)
                if filters.nth(1).locator("option").count() > 1:
                    days = filters.nth(1).select_option(index=1)[0]
                    page.locator(".j-filters button").click()
                    expect(page).to_have_url(re.compile(fr"days={days}"))
                    expect(page.locator(".j-card").first).to_be_visible()
                    page.locator(".j-count a").click()
                    expect(filters.nth(1)).to_have_value("")
            if name == "detail":
                days = page.locator(".j-days details")
                if days.count() > 1:
                    days.nth(1).locator("summary").click()
                    expect(days.nth(1).locator(".day-content")).to_be_visible()
                expect(page.locator('.j-detail a[href*="/custom?journey="]')).to_be_visible()
            if name == "custom":
                check_custom(page, posts)
            if name in ("full", "companion"):
                check_service(page, posts, name == "full")
            if name == "staff":
                check_directory(page, routes)
            if name == "profile":
                profile = page.locator(".lo-info h1 em").inner_text()
                page.locator(".lo-info .lo-actions .btn").first.click()
                expect(page.locator(".enquiry .check").first).to_contain_text(profile, timeout=20000)
                check_enquiry_position(page)
                expect(page.locator(".enquiry .check input").first).to_be_checked()
                page.locator(".enquiry .check input").first.uncheck()
            if name == "articles":
                expect(page.locator(".j-chips a[aria-current=page]")).to_have_count(1)
                expect(page.locator("meta[name=robots]").first).to_have_attribute("content", re.compile("^index"))
                if args.snapshot:
                    checked = check_topic_selects(page, origin, args.snapshot)
                    (out / "topics.json").write_text(json.dumps(checked, indent=2), encoding="utf8")
            if name in ("first", "quotes", "withHost"):
                checks = page.locator(".reading aside input")
                expect(checks).to_have_count(4)
                checks.first.check()
                expect(page.locator(".reading [role=status]")).to_have_text("1 of 4 checked")
                page.locator(".reading aside button").click()
                expect(checks.first).not_to_be_checked()
                expect(page.locator(".essentials .iw-card")).to_have_count(2)
                if not args.client:
                    assert "Article" in response.text() and "Your checklist" in response.text()
                target = {"first": "/packages/beijing", "quotes": "/custom", "withHost": "/companion"}
                expect(page.locator(".reading aside a")).to_have_attribute("href", "/en" + target[name])
            if name == "guides":
                if args.sample_fixture:
                    check_subscription(page, posts)
                check_sample_guides(page)
            if name == "article":
                if not args.client:
                    assert "Start at the water" in response.text() and "Article" in response.text()
                expect(page.locator(".j-reading h2").first).to_be_visible()
                expect(page.locator("main a[href*='/trips/']").first).to_be_visible()
            print(name, routes[name] or "/", "OK", flush=True)
            page.close()
        browser.close()
    (out / "review.json").write_text(json.dumps({"routes": {k: routes[k] for k in args.pages or routes}, "fixture_pages": ["guides", "article"] if sample else [], "errors": failures}, indent=2), encoding="utf8")
    assert not failures, failures


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:3000")
    parser.add_argument("--out", type=Path, default=Path(".cache/iswink-review"))
    parser.add_argument("--media", type=Path, help="Use only local WebP copies of the project gallery.")
    parser.add_argument("--client", action="store_true", help="Check the client-rendered development site. Default requires server-rendered HTML.")
    parser.add_argument("--browser", choices=("chromium", "webkit"), default="chromium")
    parser.add_argument("--pages", nargs="+", choices=("home", "list", "custom", "detail", "companion", "full", "staff", "profile", "articles", "first", "quotes", "withHost", "guides", "article", "terms", "privacy"))
    parser.add_argument("--staff", default="", help="Public staff ID. Defaults to first staff profile.")
    parser.add_argument("--sample-url", default="", help="Optional second local Nuxt server using read-only sample guides.")
    parser.add_argument("--fixture", type=int, help="Loopback port for the separate read-only travel API.")
    parser.add_argument("--sample-fixture", type=int, help="Loopback port for the separate sample guides API.")
    parser.add_argument("--snapshot", type=Path, help="Detect long guide category groups in the local travel snapshot.")
    parser.add_argument("--trip", default="", help="Public itinerary ID. Defaults to first homepage itinerary.")
    run(parser.parse_args())
