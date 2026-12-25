"""Run against a loopback Nuxt preview paired with iswink_account_fixture.py only."""
import argparse
import json
import re
import runpy
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright
from iswink_account_fixture import CONTACT, PAYMENT, TOKEN

SUPPORT = runpy.run_path(str(Path(__file__).with_name("check-iswink.py")))
PAGES = {
    "login": ("/login", "登录", "Welcome back."),
    "signup": ("/login?type=1", "注册", "Create your account."),
    "recovery": ("/forgetPassword", "找回密码", "Reset password"),
    "first": ("/user/reset-password", "设置密码", "Set a password"),
    "account": ("/user", "个人中心", "Welcome, Alex"),
    "requests": ("/user/my-travel", "我的旅行", "Guilin"),
    "hostlist": ("/user/my-travel?tab=escort", "陪同列表", "Shanghai"),
    "prelist": ("/user/my-travel?tab=preorder", "预订单列表", "P-50031"),
    "orders": ("/user/my-travel?tab=order", "旅行订单列表", "T-60041"),
    "request": ("/user/travel/21", "定制询单", "Guilin"),
    "host": ("/user/escort/25", "陪同询单", "Shanghai"),
    "preorder": ("/user/preorder/31", "预订单", "P-50031"),
    "order": ("/user/travel-order/41", "旅行订单", "T-60041"),
    "payment": ("/user/payment/33?preOrderId=31", "付款", "Payment details"),
    "share": ("/share/travel-order/41", "分享行程", "Back to Guilin"),
    "shop": ("/user/orderlist", "商城订单", "S-70051"),
    "item": ("/user/orderview/51", "商城详情", "S-70051"),
}


def gallery(out):
    html = Path(__file__).with_name("iswink-review.html").read_text(encoding="utf8")
    nav = "\n".join(f'<button value="{name}" aria-pressed="{str(name == "account").lower()}">{title}</button>'
                    for name, (_, title, _) in PAGES.items())
    html = re.sub(r'(<nav .*?>).*?</nav>', r"\1" + nav + "</nav>", html, flags=re.S)
    html = re.sub(r"find\('#caption'\).textContent = .*", "find('#caption').textContent = title + ' · 本地模拟数据，未发布'", html)
    html = html.replace("02A · 旅行页面验收", "02A · 账户与订单").replace("四端页面对照", "账户与订单四端对照")
    (out / "index.html").write_text(html, encoding="utf8")


def button(container, label):
    return container.get_by_role("button", name=label, exact=True)


def fill(page, name, value):
    page.locator(f'main input[name="{name}"]:visible').fill(value)


def submit(page):
    page.locator('main button[type=submit]:visible').click()


def run(args):
    root = f"http://127.0.0.1:{args.preview}"
    api = f"http://127.0.0.1:{args.fixture}/app-api"
    out = args.out / args.browser
    out.mkdir(parents=True, exist_ok=True)
    gallery(args.out)
    failures, writes, tested, requests = [], [], [], []
    payment_states = []
    current = "init"

    def intercept(route):
        request = route.request
        target = urlsplit(request.url)
        if request.method == "GET" and request.url.startswith(api + "/travel/payment/status?"):
            if parse_qs(target.query) != {"preOrderLineId": ["33"]} or request.headers.get("authorization") != TOKEN:
                failures.append("Payment status queried without the correct line or member")
                route.abort()
                return
            if payment_states:
                route.fulfill(json={"code": 0, "data": payment_states.pop(0)},
                              headers={"Access-Control-Allow-Origin": root})
                return
        if request.method in ("GET", "HEAD", "OPTIONS"):
            if request.resource_type == "image" and request.url.startswith("https://img.iswink.com/trips/"):
                SUPPORT["project_image"](route, args.media)
            elif request.url.startswith((root + "/", api + "/")):
                route.continue_()
            else:
                route.abort()
            return
        if not request.url.startswith(api + "/"):
            failures.append("Unexpected write: " + target.path)
            route.abort()
            return
        key = target.path.removeprefix("/app-api/")
        writes.append((request.method, key, parse_qs(target.query), request.post_data_json if request.post_data else {}))
        data = True
        if key == "travel/escort-inquiry/create":
            requests.append(writes[-1][3])
            data = 456
        if key.startswith("member/auth/") and not key.endswith("code"):
            data = {"accessToken": TOKEN, "refreshToken": "test-only"}
        if key == "travel/payment/create":
            count = sum(entry[1] == key for entry in writes)
            data = {} if count == 1 else dict(PAYMENT, payOrderId=99 + count)
        if key == "pay/order/submit":
            count = sum(entry[1] == key for entry in writes)
            order = dict(PAYMENT, payOrderId=100 + count)
            expected = dict(id=order["payOrderId"], channelCode="wallet", channelExtras={},
                            returnUrl=root + "/en/user/payment/33?preOrderId=31")
            if request.method != "POST" or writes[-1][3] != expected or payment_states:
                failures.append("Unexpected channel submission or payment reference")
            # First checkout clears on the next poll. The timeout test needs an initial
            # read and all 30 scheduled reads before a manual status refresh succeeds.
            payment_states.extend([order] * (1 if count == 1 else 31))
            payment_states.append(dict(order, status=10))
            data = {"status": 0}
        route.fulfill(status=200, json={"code": 0, "data": data},
                      headers={"Access-Control-Allow-Origin": root})

    with sync_playwright() as playwright:
        browser = getattr(playwright, args.browser).launch()
        page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce", service_workers="block")
        page.set_default_timeout(8000)
        page.route("**/*", intercept)
        page.route_web_socket("**/*", lambda socket: socket.on_message(lambda _: None))
        page.on("pageerror", lambda e: failures.append(f"{current}: {page.url} {e}"))
        page.on("console", lambda m: failures.append(f"{current}: {page.url} {m.text[:240]}") if "hydration" in m.text.lower() else None)

        def visit(path):
            response = page.goto(root + "/en" + path, wait_until="domcontentloaded", timeout=60000)
            html = response.text()
            assert response.ok, (path, response.status, html[:230])
            # Refuse to place a test token on a preview pointing to the live backend.
            assert api == page.evaluate("window.__NUXT__.config.public.apiBaseProxyPath"), "Use the dedicated fixture preview"
            page.wait_for_selector("main h1")
            page.wait_for_load_state("networkidle")
            page.evaluate("document.fonts.ready")
            return html

        def sign_in():
            visit("/user/my-travel?tab=escort")
            assert "/login?redirect=" in page.url, page.url
            fill(page, "account", CONTACT)
            fill(page, "password", "local-only-password")
            submit(page)
            expect(page).to_have_url(root + "/en/user/my-travel?tab=escort", timeout=20000)
            expect(page.locator("main")).to_contain_text("Shanghai")
            assert any(key == "member/auth/account-login" for _, key, _, _ in writes)

        if args.companion:
            current = "companion"
            visit("/companion")
            SUPPORT["check_service"](page, requests, False)
            print("OK guest companion inquiry, sign-in and return to draft", flush=True)
        elif not args.actions:
            signed_in = False
            for current in args.pages or PAGES:
                path, _, expected = PAGES[current]
                if current not in ("login", "signup", "recovery") and not signed_in:
                    sign_in()
                    signed_in = True
                html = visit(path)
                assert len(re.findall(r"<h1\b", html)) == 1 and expected in html, (current, page.url, "SSR", page.inner_text("main")[:240])
                assert "noindex" in page.locator('meta[name="robots"]').first.get_attribute("content"), current
                if current == "share":
                    assert all(k not in html for k in ["112000", "serviceProviderId", "prepaymentAmount", "140000"])
                main = page.locator("main")
                expect(main).to_contain_text(expected)
                expect(main).not_to_contain_text(re.compile(r"(?:iw|travel\.status|travel\.order|share)\.[a-zA-Z]+"))
                page.mouse.move(0, 0)
                page.evaluate("document.querySelectorAll('main img').forEach(i => i.loading='eager')")
                page.wait_for_function("Array.from(document.querySelectorAll('main img')).every(i => i.complete)", timeout=30000)
                for width, height in [(w, 900) for w in SUPPORT["EDGES"]] + SUPPORT["VIEWS"]:
                    SUPPORT["check_layout"](page, current, width, height)
                    bad = page.evaluate("""() => Array.from(document.querySelectorAll('main .iw-panel, main .iw-action, main input, main .booking-row, main .booking-stack, main .service'))
                        .filter(node => node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 2)
                        .map(node => [node.className, node.scrollWidth, node.clientWidth])""")
                    assert not bad, (current, width, bad)
                    if width > 720 and current in ("requests", "hostlist"):
                        assert main.locator(".symbol").evaluate_all("""nodes => nodes.length && nodes.every(el => el.querySelector("svg") || el.querySelector("img")?.naturalWidth > 0)"""), (current, width, "missing symbol")
                    if (width, height) in SUPPORT["VIEWS"]:
                        page.screenshot(path=out / f"{current}-{width}.jpg", quality=87, full_page=True, animations="disabled")
                tested.append(current)
                print("OK", current, flush=True)
        else:
            current = "actions"
            interactions(page, visit, sign_in, writes)
        browser.close()
    print("Browser errors", failures)
    name = "companion" if args.companion else "actions" if args.actions else "review"
    result = dict(pages=tested, errors=failures, intercepted=[entry[1] for entry in writes])
    (out / (name + ".json")).write_text(json.dumps(result, indent=2), encoding="utf8")
    assert not failures


def interactions(page, visit, sign_in, writes):
    main = page.locator("main")
    modal = page.get_by_role("dialog")
    password = "Example2027"

    # Client-side route changes can still be loading header icons and public lists.
    # Wait for those reads to finish before a hard navigation tears down the page.
    active = set()
    page.on("request", lambda request: active.add(request))
    page.on("requestfinished", lambda request: active.discard(request))
    page.on("requestfailed", lambda request: active.discard(request))

    def settle():
        for _ in range(100):
            page.wait_for_timeout(100)
            if not active:
                return
        raise AssertionError("Reads did not settle before leaving the page")

    def click(label):
        button(main, label).click()

    def on_write(key, method, fn):
        with page.expect_request(lambda req: req.url.split("?")[0].endswith("/" + key) and req.method == method):
            fn()
        if key != "travel/payment/create":
            page.wait_for_function("!document.querySelector('main [aria-busy=true]')")
        return next(entry for entry in reversed(writes) if entry[1] == key)

    visit("/login?type=1&redirect=%2Fen%2Fuser")
    for policy in ("terms", "privacy"):
        link = main.locator(f'.consent a[href="/en/{policy}"]')
        expect(link).to_be_visible()
        expect(link).to_have_attribute("target", "_blank")
    expect(main.locator("#accept-terms")).to_have_accessible_name(re.compile("User Agreement.*Privacy Policy"))
    submit(page)
    expect(main.locator("input[aria-invalid=true]")).to_have_count(4)
    fill(page, "account", CONTACT)
    fill(page, "password", password)
    fill(page, "confirmPassword", password + "x")
    main.locator("input[type=checkbox]").check()
    submit(page)
    expect(main.locator("input[name=confirmPassword]")).to_have_attribute("aria-invalid", "true")
    assert not writes
    fill(page, "confirmPassword", password)
    on_write("member/auth/email-account-register", "POST", lambda: submit(page))
    expect(main).to_contain_text("Welcome, Alex")
    settle()
    page.evaluate("localStorage.clear()")
    page.context.clear_cookies()
    visit("/login?redirect=%2Fen%2Fuser")
    click("Show")
    expect(main.locator("[name=password]")).to_have_attribute("type", "text")
    click("Hide")
    click("Use an email code")
    expect(button(main, "Send code")).to_be_disabled()
    fill(page, "account", CONTACT)
    sent = on_write("member/auth/send-sms-email-code", "POST", lambda: click("Send code"))
    assert sent[3]["scene"] == 0
    expect(main.get_by_role("button", name=re.compile("Send code"))).to_be_disabled()
    fill(page, "code", "001122")
    on_write("member/auth/email-sms-Login", "POST", lambda: submit(page))
    expect(main).to_contain_text("Welcome, Alex")
    settle()
    page.evaluate("localStorage.clear()")
    page.context.clear_cookies()
    visit("/forgetPassword")
    fill(page, "account", CONTACT)
    sent = on_write("member/auth/send-sms-email-code", "POST", lambda: click("Send code"))
    assert sent[3]["scene"] == 3
    fill(page, "code", "012345")
    fill(page, "password", password)
    fill(page, "repeat", password)
    reset = on_write("member/user/update-password", "PUT", lambda: submit(page))
    assert reset[3]["account"] == CONTACT
    expect(page).to_have_url(re.compile("/login"))
    settle()
    visit("/share/travel-order/41")
    expect(main).not_to_contain_text("Back to Guilin")
    expect(main.locator("a[href$='/custom']")).to_be_visible()
    print("OK auth validation, recovery, guest share", flush=True)
    sign_in()
    settle()
    visit("/user/reset-password")
    fill(page, "password", "x")
    fill(page, "repeat", "x")
    submit(page)
    expect(main.locator("[name=password]")).to_have_attribute("aria-invalid", "true")
    fill(page, "password", password)
    fill(page, "repeat", password)
    on_write("member/user/update-password", "POST", lambda: submit(page))
    expect(main.locator("h1")).to_contain_text("Password updated")
    visit("/user")
    button(main, "Edit profile").focus()
    button(main, "Edit profile").press("Enter")
    expect(modal).to_be_visible()
    page.keyboard.press("Escape")
    expect(modal).to_have_count(0)
    expect(button(main, "Edit profile")).to_be_focused()
    click("Edit profile")
    fill(page, "nickname", "")
    submit(page)
    expect(modal.get_by_role("alert")).to_be_visible()
    fill(page, "nickname", "Test guest")
    updated = on_write("member/user/update", "PUT", lambda: submit(page))
    assert updated[3]["nickname"] == "Test guest"
    expect(main).to_contain_text("Profile updated")
    click("Change password")
    fill(page, "code", "123456")
    fill(page, "password", password)
    on_write("member/user/update-password", "PUT", lambda: submit(page))
    expect(main).to_contain_text("Password updated")
    print("OK settings and password forms", flush=True)
    main.locator(".service").first.click()
    expect(main.locator(".booking")).to_have_count(2)
    click("Submitted with another email? Link it")
    modal.locator("input").fill("bad")
    submit(page)
    expect(modal.get_by_role("alert")).to_be_visible()
    modal.locator("input").fill("other@example.invalid")
    result = on_write("travel/inquiry/bind-email", "POST", lambda: submit(page))
    assert result[2]["email"] == ["other@example.invalid"]
    expect(main).to_contain_text("requests have been refreshed")
    click("Host requests")
    expect(main).to_contain_text("Shanghai")
    page.set_viewport_size({"width": 1194, "height": 834})
    expect(button(main, "Host requests")).to_have_attribute("aria-pressed", "true")
    click("Next")
    expect(main).to_contain_text("No host requests yet")
    click("Previous")
    expect(main).to_contain_text("Shanghai")
    main.locator(".booking").first.click()
    expect(main).to_contain_text("Cultural walks")
    visit("/user/travel/404")
    expect(main).to_contain_text("Record not found")
    visit("/user/travel/503")
    expect(main).to_contain_text("couldn’t load")
    main.locator("[role=alert] button").click()
    expect(main).to_contain_text("couldn’t load")
    print("OK requests, binding, paging, retry, no access", flush=True)
    visit("/user/travel/21")
    main.locator("a[href$='/preorder/31']").click()
    expect(main).to_contain_text("Down the Li River")
    click("Cancel Pre-order")
    button(modal, "Keep it").click()
    assert not any(k == "travel/pre-order/cancel" for _, k, *_ in writes)
    click("Confirm Pre-order")
    modal.locator("textarea").fill("Local QA")
    result = on_write("travel/pre-order/confirm", "PUT", lambda: submit(page))
    assert result[3]["id"] == 31 and result[3]["userRemark"] == "Local QA"
    click("Cancel Pre-order")
    on_write("travel/pre-order/cancel", "PUT", lambda: submit(page))
    expect(main.locator("a[href$='?preOrderId=31']")).to_be_visible()
    main.locator("a[href$='?preOrderId=31']").click()
    expect(button(main, "Wallet")).to_have_attribute("aria-pressed", "true")
    assert not any(key == "travel/payment/create" for _, key, *_ in writes)
    on_write("travel/payment/create", "POST", lambda: click("Pay $280.00"))
    expect(main.get_by_role("alert")).to_contain_text("Payment initiation failed")
    assert not any(key == "pay/order/submit" for _, key, *_ in writes)
    result = on_write("travel/payment/create", "POST", lambda: click("Pay $280.00"))
    assert result[3]["preOrderLineId"] == 33
    expect(main).to_contain_text("Waiting for payment")
    expect(main.locator("h1")).to_contain_text("Payment confirmed", timeout=10000)
    assert sum(key == "travel/payment/create" for _, key, *_ in writes) == 2
    assert sum(key == "pay/order/submit" for _, key, *_ in writes) == 1
    for path in ("/user/payment/33", "/user/payment/999?preOrderId=31", "/user/payment/33?preOrderId=32"):
        visit(path)
        expect(main.get_by_role("button", name=re.compile("^Pay "))).to_have_count(0)
    visit("/user/preorder/32")
    expect(button(main, "Confirm Pre-order")).to_have_count(0)
    main.locator("a[href$='/travel-order/41']").click()
    click("Report a balance payment")
    modal.locator("input").fill("https://example.invalid/proof")
    result = on_write("travel/order/confirm-remaining", "PUT", lambda: submit(page))
    assert result[2] == {"orderLineId": ["43"], "proof": ["https://example.invalid/proof"]}
    # The paid host line protects the whole mixed order from self-service cancellation.
    expect(button(main, "Cancel Order")).to_have_count(0)
    page.evaluate("""Object.defineProperty(navigator, "share", {value: async info => {window.localShare = info}})""")
    click("Share itinerary")
    assert page.evaluate("window.localShare.url").endswith("/en/share/travel-order/41")
    visit("/user/travel-order/42")
    expect(button(main, "Report a balance payment")).to_have_count(0)
    visit("/user/travel-order/43")
    click("Cancel Order")
    result = on_write("travel/order/cancel", "PUT", lambda: submit(page))
    assert result[2] == {"id": ["43"]}
    print("OK travel actions, payment guards, polling and balance", flush=True)
    visit("/user/orderlist?type=20")
    expect(main).to_contain_text("S-70051")
    click("Awaiting payment")
    expect(main).to_contain_text("No orders here yet")
    click("All")
    main.locator("a[href$='/orderview/51']").click()
    click("Track delivery")
    expect(modal).to_contain_text("Package in transit")
    page.keyboard.press("Escape")
    click("Confirm receipt")
    on_write("trade/order/receive", "PUT", lambda: button(modal, "Confirm receipt").click())
    visit("/user/orderview/52")
    expect(main.locator("a[href$='/checkout?orderId=52']")).to_be_visible()
    click("Cancel order")
    on_write("trade/order/cancel", "DELETE", lambda: button(modal, "Cancel order").click())
    visit("/user/orderview/53")
    expect(button(main, "Write a review")).to_be_visible()
    click("Delete order")
    on_write("trade/order/delete", "DELETE", lambda: button(modal, "Delete order").click())
    expect(page).to_have_url(re.compile("/orderlist$"))
    print("OK shop orders, filtering, tracking, receipt and deletion", flush=True)
    settle()
    visit("/user")
    on_write("member/auth/logout", "POST", lambda: click("Sign out"))
    expect(page).to_have_url(re.compile(r"/en/?$"))
    expect(main.locator(".hero")).to_be_visible()
    settle()
    visit("/login/loginBack?accessToken=" + TOKEN + "&refreshToken=local&redirectUri=%2Fen%2Fuser%2Fmy-travel%3Ftab%3Dorder%23orders")
    expect(page).to_have_url(re.compile(r"/my-travel\?tab=order&_t=\d+#orders$"))
    expect(main).to_contain_text("T-60041")
    print("OK sign out and social callback route", flush=True)
    settle()
    page.clock.install()
    visit("/user/payment/33?preOrderId=31")
    on_write("travel/payment/create", "POST", lambda: click("Pay $280.00"))
    expect(main).to_contain_text("Waiting for payment")
    # Wait for each response so that the next async polling timer is installed.
    for _ in range(30):
        with page.expect_request_finished(lambda request: request.method == "GET" and
                                          "/travel/payment/status?preOrderLineId=33" in request.url):
            page.clock.run_for(3100)
    expect(main).to_contain_text("Payment timed out")
    click("Check payment status")
    expect(main.locator("h1")).to_contain_text("Payment confirmed", timeout=10000)
    assert sum(key == "travel/payment/create" for _, key, *_ in writes) == 3
    assert sum(key == "pay/order/submit" for _, key, *_ in writes) == 2
    print("OK timeout and retry with the same payment ID", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, default=Path(".cache/iswink-account"))
    parser.add_argument("--media", type=Path, help="Use only local WebP copies of the project gallery.")
    parser.add_argument("--preview", type=int, default=3295)
    parser.add_argument("--fixture", type=int, default=3294)
    parser.add_argument("--browser", default="chromium", choices=("chromium", "webkit"))
    parser.add_argument("--pages", nargs="+", choices=list(PAGES))
    parser.add_argument("--actions", action="store_true")
    parser.add_argument("--companion", action="store_true")
    run(parser.parse_args())
