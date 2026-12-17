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


def check_home(page, posts):
    category = page.locator(".navigation__menu a").first
    if page.locator(".navigation__menu a").count() > 1:
        category.hover()
        panel = page.locator(".navigation-submenu")
        expect(panel).to_have_class(re.compile("navigation-submenu--open"))
        page.keyboard.press("Escape")
        expect(panel).not_to_have_class(re.compile("navigation-submenu--open"))
    hero = page.locator(".hero")
    hero.get_by_role("button", name="Play slideshow").click()
    hero.get_by_role("button", name="Pause slideshow").click()
    hero.get_by_role("button", name="Local hosts").click()
    expect(hero.locator("h1")).to_contain_text("a local host")
    expect(hero.locator("a")).to_have_attribute("href", "/en/companion")
    hero.get_by_role("button", name="Private tours").click()
    expect(hero.locator("a")).to_have_attribute("href", "/en/custom")
    for index, route in enumerate(["custom", "companion", "full"]):
        page.locator(".plans button").nth(index).click()
        expect(page.locator(".steps a")).to_have_attribute("href", "/en/" + route)
    page.locator("#faq summary").nth(1).click()
    expect(page.locator("#faq details").nth(1).locator("p")).to_be_visible()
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
    page.locator(".planning .options button").nth(1).click()
    page.set_viewport_size({"width": 390, "height": 844})
    expect(form.locator('[name=name]')).to_have_value("UI check")
    submit.click()
    expect(form.get_by_role("alert")).to_be_visible()
    expect(form.locator('[name=email]')).to_have_value("ui-check@example.invalid")
    submit.click()
    expect(page.get_by_role("dialog")).to_be_visible()
    assert len(posts) == 2 and posts[1]["travelerCount"] == 2
    assert "Family travel" in posts[1]["specialRequirements"]
    page.keyboard.press("Escape")
    expect(page.get_by_role("dialog")).to_have_count(0)
    expect(form.locator('[name=name]')).to_have_value("")
    rail = page.locator(".track").first
    if rail.count() and rail.locator("a").count() > 1:
        rail.locator("..").get_by_role("button", name="Next").click()
        expect(rail.locator("..").get_by_role("button", name="Previous")).to_be_enabled()
    expect(page.locator("header.site-header a[href='/en/user']").first).to_be_visible()
    menu = page.locator(".navigation__menu-btn")
    menu.click()
    expect(page.locator(".site-slide-menu a[href='/en/companion']").first).to_be_visible()


def run(args):
    root = args.url.rstrip("/")
    assert urlsplit(root).hostname in ("127.0.0.1", "localhost", "::1"), "Use a local Nuxt server"
    out = args.out / args.browser
    out.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(Path(__file__).with_name("iswink-review.html"), args.out / "index.html")
    posts = []
    failures = []

    def intercept(route):
        req = route.request
        target = urlsplit(req.url)
        if req.method == "POST" and target.path.endswith("/travel/inquiry/create"):
            posts.append(req.post_data_json)
            payload = {"code": 1, "msg": "Test error"} if len(posts) == 1 else {"code": 0, "data": 123}
            route.fulfill(status=200, json=payload)
        elif req.method not in ("GET", "HEAD", "OPTIONS"):
            route.abort()
        elif target.netloc == urlsplit(root).netloc or req.resource_type == "image":
            route.continue_()
        else:
            route.abort()

    with sync_playwright() as playwright:
        browser = getattr(playwright, args.browser).launch()
        routes = {"home": "", "list": "/case", "custom": "/custom", "detail": "/case/" + args.trip}
        for name in args.pages:
            if name == "detail" and not re.fullmatch(r"/case/\d+", routes[name]):
                raise ValueError("Use --trip with an existing ID or include home first")
            page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce", service_workers="block")
            page.route("**/*", intercept)
            page.on("pageerror", lambda error: failures.append(str(error)))
            page.on("console", lambda m: failures.append(name + " " + m.text[:240]) if "hydration" in m.text.lower() else None)
            response = page.goto(root + "/en" + routes[name], wait_until="domcontentloaded", timeout=120000)
            assert response.ok and len(re.findall(r"<h1\b", response.text())) == 1, (name, response.status, "SSR")
            page.wait_for_selector("main h1")
            page.evaluate("document.fonts.ready")
            if name == "home":
                expect(page.locator("img.shot").first).to_be_visible()
                expect(page.get_by_role("heading", name="Your China trip, your way.")).to_be_visible()
                robots = page.locator('meta[name="robots"]')
                if robots.count():
                    assert "noindex" not in (robots.first.get_attribute("content") or "")
            page.evaluate("document.querySelectorAll('main img').forEach(i => i.loading='eager')")
            page.wait_for_function("Array.from(document.querySelectorAll('main img')).every(i => i.complete)", timeout=45000)
            if name == "home":
                link = page.locator("main a[href*='/case/']").first
                if not args.trip and link.count():
                    routes["detail"] = link.get_attribute("href").removeprefix("/en")
            for width in EDGES:
                check_layout(page, name, width, 900)
            for width, height in VIEWS:
                check_layout(page, name, width, height)
                page.screenshot(path=out / f"{name}-{width}.jpg", quality=90, full_page=True, animations="disabled")
            if name == "home":
                check_home(page, posts)
            if name == "list":
                page.locator(".filters .tabs button").nth(1).click()
                expect(page.locator(".filters .tabs button").nth(1)).to_have_attribute("aria-pressed", "true")
                page.locator(".filters select").select_option("daysAsc")
                expect(page.locator(".filters select")).to_have_value("daysAsc")
            if name == "custom":
                page.locator(".intro .iw-action").first.click()
                expect(page).to_have_url(re.compile(r"/custom#custom-form$"))
                page.locator(".plan-form__row input").first.click()
                expect(page.locator(".mi-date-picker").first).to_be_visible()
                page.keyboard.press("Escape")
                page.locator(".plan-form__submit").click()
                expect(page.locator(".plan-form__card .is-error").first).to_be_visible()
                card = page.locator(".plan-strip__card").first
                if card.count():
                    card.click()
                    expect(card).to_have_attribute("aria-pressed", "true")
            print(name, routes[name] or "/", "OK", flush=True)
            page.close()
        browser.close()
    (out / "review.json").write_text(json.dumps({"routes": routes, "errors": failures}, indent=2), encoding="utf8")
    assert not failures, failures


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:3000")
    parser.add_argument("--out", type=Path, default=Path(".cache/iswink-review"))
    parser.add_argument("--browser", choices=("chromium", "webkit"), default="chromium")
    parser.add_argument("--pages", nargs="+", choices=("home", "list", "custom", "detail"), default=["home", "list", "custom", "detail"])
    parser.add_argument("--trip", default="", help="Public itinerary ID. Defaults to first homepage itinerary.")
    run(parser.parse_args())
