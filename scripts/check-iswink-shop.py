"""Run against a loopback Nuxt preview paired with iswink_shop_fixture.py only."""
import argparse
import json
import re
import runpy
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright
from iswink_account_fixture import CONTACT, TOKEN

SUPPORT = runpy.run_path(str(Path(__file__).with_name("check-iswink.py")))
PAGES = {
    "shop": ("/product-list", "商城", "Morning on the Li River"),
    "product": ("/product/78", "商品详情", "Morning on the Li River"),
    "offers": ("/coupon", "领券中心", "Available coupons"),
    "guest": ("/user/cart", "空购物车", "Shopping cart"),
    "cart": ("/user/cart", "购物车", "Morning on the Li River"),
    "checkout": ("/user/checkout", "结算", "Morning on the Li River"),
    "resume": ("/user/checkout?orderId=52", "继续付款", "Morning on the Li River"),
    "card": ("/user/card-payment?orderId=52", "支付方式", "S-70052"),
    "result": ("/user/review/51", "支付返回", "S-70051"),
    "address": ("/user/address", "地址簿", "Example Street"),
    "saved": ("/user/favorite", "收藏", "Morning on the Li River"),
    "coupon": ("/user/coupon", "优惠券", "Travel print collection"),
    "wallet": ("/user/wallet", "钱包", "Welcome credit"),
    "points": ("/user/points", "积分", "Welcome credit"),
    "level": ("/user/level", "会员等级", "Silver"),
    "rewards": ("/user/signin", "签到", "Daily check-in"),
    "group": ("/user/combination", "拼团", "Tea in Chengdu"),
    "returns": ("/user/aftersale", "售后", "R-00101"),
    "return": ("/user/aftersaleview/101", "售后详情", "R-00101"),
    "apply": ("/user/aftersale/apply?item=53&orderId=53", "申请退货", "Morning on the Li River"),
    "review": ("/user/orderview/review/53?orderId=53", "商品评价", "Morning on the Li River"),
}


EXTRA = {
    "routes": ("/packages", "套餐总览", "China tour packages"),
    "silkroad": ("/packages/silk-road", "丝绸之路", "12 days on China’s Silk Road"),
    "yunnan": ("/packages/yunnan", "云南", "8 days in Yunnan"),
    "tibet": ("/packages/tibet", "西藏", "A 10-day Tibet itinerary"),
    "hangzhou": ("/packages/jiangnan", "江南", "6 days in Shanghai, Suzhou and Hangzhou"),
    "beijing": ("/packages/beijing", "北京", "5 days in Beijing for a first visit"),
    "chengdu": ("/packages/chengdu", "成都", "4 days in Chengdu"),
    "flash": ("/seckill", "秒杀", "Flash offers"),
    "groups": ("/combination", "拼团", "Group offers"),
    "invite": ("/bargin", "砍价活动", "Invite a friend"),
    "friend": ("/bargin/303?recordId=402", "好友助力", "Morning on the Li River"),
    "deal": ("/bargin/303?recordId=403", "砍价成功", "Morning on the Li River"),
    "flashProduct": ("/product/78?seckillActivityId=302", "秒杀详情", "Morning on the Li River"),
    "groupProduct": ("/product/78?combinationActivityId=301", "拼团详情", "Morning on the Li River"),
    "offerProduct": ("/product/78?bargainActivityId=303", "砍价商品", "Morning on the Li River"),
}


def gallery(out, pages):
    html = Path(__file__).with_name("iswink-review.html").read_text(encoding="utf8")
    nav = "\n".join(f'<button value="{name}" aria-pressed="{str(name == next(iter(pages))).lower()}">{title}</button>'
                    for name, (_, title, _) in pages.items())
    html = re.sub(r'(<nav .*?>).*?</nav>', r"\1" + nav + "</nav>", html, flags=re.S)
    html = re.sub(r"find\('#caption'\).textContent = .*", "find('#caption').textContent = title + ' · 本地模拟数据，未发布'", html)
    html = html.replace("02A · 旅行页面验收", "02A · 商城与会员").replace("四端页面对照", "商城与会员四端对照")
    if pages is EXTRA:
        html=html.replace("商城与会员","套餐与促销")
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
    pages = EXTRA if args.journeys else PAGES
    gallery(args.out, pages)
    failures, writes, tested = [], [], []
    scenario = {}
    current = "init"

    def intercept(route):
        request = route.request
        target = urlsplit(request.url)
        if request.method in ("GET", "HEAD", "OPTIONS"):
            if target.hostname=="img.iswink.com" and request.resource_type=="image":
                SUPPORT["project_image"](route, args.media)
            elif target.hostname in {"api.iconify.design", "api.unisvg.com", "api.simplesvg.com"}:
                # Keep the optional remote icon lookup offline, including on WebKit.
                route.fulfill(status=200, json={"prefix": target.path[1:].split(".")[0], "icons": {}},
                              headers={"Access-Control-Allow-Origin": "*"})
            elif request.method == "GET" and target.path.endswith("/pay/channel/get-enable-code-list") and scenario.get("no_payment"):
                route.fulfill(status=200, json={"code": 0, "data": ["mock"]}, headers={"Access-Control-Allow-Origin": root})
            elif request.method == "GET" and target.path.endswith("/product/spu/get-detail") and scenario.get("sold_out"):
                route.fulfill(status=200, json={"code": 0, "data": {"id": 78, "skus": [{"id": 80, "stock": 0}]}},
                              headers={"Access-Control-Allow-Origin": root})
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
        payload = request.post_data_json if "application/json" in request.headers.get("content-type","") else {}
        writes.append((request.method, key, parse_qs(target.query), payload))
        data = {"member/auth/account-login": {"accessToken": TOKEN, "refreshToken": "test-only"},
                "trade/order/create": {"id": 51, "payOrderId": 105}, "pay/order/submit": {"status": 10},
                "member/address/create": 61, "promotion/bargain-record/create": 401, "trade/after-sale/create": 101,
                "infra/file/upload": api + "/prints/river"}.get(key, True)
        if key == "pay/order/submit" and scenario.get("declined"):
            route.fulfill(status=200, json={"code": 1, "msg": "Declined locally"},
                          headers={"Access-Control-Allow-Origin": root})
            return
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

        if not args.actions:
            signed_in = False
            for current in args.pages or pages:
                path, _, expected = (PAGES | EXTRA)[current]
                if (current=="friend" or (current in PAGES and current not in ("shop","product","offers","guest"))) and not signed_in:
                    sign_in()
                    signed_in = True
                print("Checking", current, flush=True)
                html = visit(path)
                assert len(re.findall(r"<h1\b", html)) == 1 and expected in html, (current, page.url, "SSR", page.inner_text("main")[:240])
                if path.startswith(("/user","/product","/seckill","/combination","/bargin","/coupon")):
                    assert "noindex" in page.locator('meta[name="robots"]').first.get_attribute("content"), current
                main = page.locator("main")
                expect(main).to_contain_text(expected)
                expect(main).not_to_contain_text(re.compile(r"(?:iw|travel\.status|travel\.order|share)\.[a-zA-Z]+"))
                page.mouse.move(0, 0)
                page.evaluate("document.querySelectorAll('main img').forEach(i => i.loading='eager')")
                page.wait_for_function("Array.from(document.querySelectorAll('main img')).every(i => i.complete && i.naturalWidth > 0)", timeout=30000)
                for width, height in [(w, 900) for w in SUPPORT["EDGES"]] + SUPPORT["VIEWS"]:
                    SUPPORT["check_layout"](page, current, width, height)
                    bad = page.evaluate("""() => Array.from(document.querySelectorAll('main .iw-panel, main .iw-action, main input, main .booking-row, main .booking-stack, main .service'))
                        .filter(node => node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 2)
                        .map(node => [node.className, node.scrollWidth, node.clientWidth])""")
                    assert not bad, (current, width, bad)
                    if (width, height) in SUPPORT["VIEWS"]:
                        page.screenshot(path=out / f"{current}-{width}.jpg", quality=87, full_page=True, animations="disabled")
                tested.append(current)
                print("OK", current, flush=True)
        else:
            current = "actions"
            if args.journeys:
                journeys(page,visit,sign_in,writes)
            else:
                check_entry(page, visit)
                interactions(page, visit, sign_in, writes, scenario)
        browser.close()
    print("Browser errors", failures)
    name = "actions" if args.actions else "review"
    result = dict(pages=tested, errors=failures, intercepted=[entry[1] for entry in writes])
    (out / (name + ".json")).write_text(json.dumps(result, indent=2), encoding="utf8")
    assert not failures


def check_entry(page, visit):
    html = visit("")
    shop = page.locator("#shop")
    if not page.evaluate("window.__NUXT__.config.public.shopEntryEnabled"):
        expect(shop).to_have_count(0)
        expect(page.locator('a[href="/en/product-list"]')).to_have_count(0)
        return

    assert 'id="shop"' in html and 'href="/en/product/78"' in html
    expect(shop.locator(".iw-card")).to_have_count(3)
    for width in (390, 834, 1025, 1194, 1200, 1440):
        page.set_viewport_size({"width": width, "height": 900})
        page.evaluate("new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))")
        expect(page.locator('footer a[href="/en/product-list"]:visible')).to_have_count(1)
        if width > 1024:
            expect(page.locator('.site-header a[href="/en/product-list"]')).to_be_visible()
        else:
            menu = button(page, "Menu")
            menu.click()
            drawer = page.locator(".site-slide-menu")
            expect(drawer.get_by_role("link", name="Shop", exact=True)).to_have_attribute("href", "/en/product-list")
            expect(button(drawer, "Close")).to_be_focused()
            page.keyboard.press("Escape")
            expect(menu).to_be_focused()
    page.set_viewport_size({"width": 390, "height": 844})
    expect(button(shop, "Next")).to_be_enabled()
    shop.get_by_role("link", name="Explore the shop").click()
    expect(page.locator(".goods article")).to_have_count(3)
    page.go_back()
    shop.locator(".iw-card").first.click()
    expect(page.locator("main h1")).to_have_text("Morning on the Li River")
    expect(page.locator('main a[href="/en/user/cart"]')).to_be_visible()
    print("OK home shop entry", flush=True)


def check_product_filters(page, visit):
    """Direct navigation must preserve both URL filters in HTML and after hydration."""
    main = page.locator("main")
    html = visit("/product-list?sort=high&categoryId=11")
    for phase in ("direct", "reload"):
        if phase == "reload":
            response = page.reload(wait_until="networkidle", timeout=60000)
            assert response.ok
            html = response.text()
        selected = page.evaluate("""html => {
            const doc = new DOMParser().parseFromString(html, 'text/html')
            return Object.fromEntries(Array.from(doc.querySelectorAll('main .filters select'), el => [
                el.name, Array.from(el.querySelectorAll('option[selected]'), option => option.value)
            ]))
        }""", html)
        controls = {key: main.locator(f"select[name={key}]") for key in ("category", "sort")}
        actual = {key: field.input_value() for key, field in controls.items()}
        assert selected == {"category": ["11"], "sort": ["high"]}, (phase, "SSR filters", selected, "browser", actual)
        expect(controls["category"]).to_have_value("11")
        expect(controls["sort"]).to_have_value("high")
        expect(main.locator(".goods article").first).to_contain_text("Beijing")
    main.get_by_role("link", name="Clear filters").click()
    expect(main.locator("select[name=category]")).to_have_value("")
    expect(main.locator("select[name=sort]")).to_have_value("relevance")
    expect(main.locator(".goods article").first).to_contain_text("Morning on the Li River")
    print("OK category 11 and high sort on SSR, direct visit, reload and reset", flush=True)


def interactions(page, navigate, sign_in, writes, scenario):
    main = page.locator("main")
    modal = page.get_by_role("dialog")
    active = set()
    page.on("request",lambda req: active.add(req))
    page.on("requestfinished",lambda req: active.discard(req))
    page.on("requestfailed",lambda req: active.discard(req))

    def settle():
        quiet = 0
        for _ in range(100):
            page.wait_for_timeout(100)
            quiet = 0 if active else quiet + 1
            if quiet == 3:
                return
        raise AssertionError("Reads still active")

    def visit(path):
        # A SPA transition may finish rendering before the cart quote or link prefetch completes.
        settle()
        return navigate(path)

    def click(label):
        button(main,label).click()

    def action(method, key, fn):
        with page.expect_request(lambda req: req.method == method and urlsplit(req.url).path.endswith("/"+key)):
            fn()
        settle()
        return next(entry for entry in reversed(writes) if entry[1] == key)

    check_product_filters(page, visit)
    visit("/product-list")
    fill(page,"query","no-such-print")
    click("Search the shop")
    expect(main.get_by_role("status").filter(has_text="No products match")).to_be_visible()
    main.get_by_role("link", name="Clear filters").click()
    expect(main.locator(".goods article")).to_have_count(3)
    main.locator("select[name=sort]").select_option("high")
    expect(main.locator(".goods article").first).to_contain_text("Beijing")
    button(main,"Add to cart").first.click()
    expect(modal).to_be_visible()
    modal.locator("select[name=variant]").select_option(index=1)
    button(modal,"Increase quantity").click()
    expect(modal.locator("input[type=number]")).to_have_value("2")
    button(modal,"Add to cart").click()
    expect(modal).to_have_count(0)
    main.locator(".goods a[href$='/user/cart']").click()
    expect(main).to_contain_text("Beijing")
    expect(main.locator(".line input[type=number]")).to_have_value("2")
    page.wait_for_load_state("networkidle")
    visit("/product/80")
    click("A5")
    click("Add to cart")
    expect(main.locator(".line")).to_have_count(2)
    expect(main.locator(".line").first).to_contain_text("A5")
    expect(main.locator(".line").last).to_contain_text("A4")
    button(main, "Increase quantity").first.click()
    expect(main.locator(".line input[type=number]").first).to_have_value("2")
    expect(main.locator(".line input[type=number]").last).to_have_value("2")
    assert not any(key.startswith("trade/cart") for _,key,*_ in writes)
    settle()
    page.wait_for_load_state("networkidle")
    page.evaluate("localStorage.clear()")
    page.context.clear_cookies()
    print("OK search, sorting, SKU selection and guest basket",flush=True)
    sign_in()
    settle()
    visit("/product/78")
    click("A4")
    click("Increase quantity")
    expect(main.locator("input[type=number]")).to_have_value("2")
    action("POST","product/favorite/create",lambda:click("Save to favourites"))
    action("DELETE","product/favorite/delete",lambda:click("Remove from favourites"))
    click("Available coupons")
    action("POST","promotion/coupon/take",lambda:button(modal,"Claim coupon").click())
    page.keyboard.press("Escape")
    result = action("POST","trade/cart/add",lambda:click("Add to cart"))
    assert result[3] == {"skuId":81,"count":2},result
    expect(main.locator(".line")).to_have_count(2)
    action("PUT","trade/cart/update-count",lambda:button(main,"Increase quantity").first.click())
    expect(main.locator(".line input[type=number]").first).to_have_value("2")
    action("PUT","trade/cart/update-selected",lambda:main.locator(".line input[type=checkbox]").first.uncheck())
    expect(main).to_contain_text("1 selected")
    click("Choose a coupon")
    button(modal,"Use now").first.click()
    expect(main).to_contain_text("Travel print collection")
    button(main,"Remove").first.click()
    page.keyboard.press("Escape")
    assert not any(key == "trade/cart/delete" for _,key,*_ in writes)
    click("Remove selected")
    action("DELETE","trade/cart/delete",lambda:button(modal,"Remove").click())
    print("OK product, favourites, coupons, cart edits and removal",flush=True)
    visit("/user/address")
    click("Add address")
    button(modal,"Save address").click()
    expect(modal.get_by_role("alert").first).to_be_visible()
    for field,value in [("country","10"),("state","12"),("city","13")]:
        modal.locator("select[name="+field+"]").select_option(value)
    for name,value in dict(name="Alex",lastName="Taylor",detailAddress="Example Road",detailAddress2="Suite 20",
                           houseNumber="10",postCode="SW1A 1AA",mobile="7700900001",email=CONTACT).items():
        fill(page,name,value)
    result=action("POST","member/address/create",lambda:button(modal,"Save address").click())
    assert result[3]["areaId"]==13 and result[3]["countryPhoneCode"]=="+44"
    button(main,"Edit").first.click()
    fill(page,"name","Tester")
    action("PUT","member/address/update",lambda:button(modal,"Save address").click())
    action("PUT","member/address/update",lambda:click("Set as default"))
    button(main,"Delete").first.click()
    action("DELETE","member/address/delete",lambda:button(modal,"Delete").click())
    print("OK address create, validation, update, default and delete",flush=True)
    visit("/user/checkout?couponId=71")
    expect(main).not_to_contain_text("Test payment")
    main.locator("input[name=address]").last.check()
    main.locator("input[type=checkbox]:visible").last.uncheck()
    main.locator("textarea").fill("Local test")
    click("PayPal")
    settle()
    result=action("POST","trade/order/create",lambda:click("Place order and pay"))
    body=result[3]
    assert body["addressId"]==62 and body["couponId"]==71 and not body["pointStatus"] and body["remark"]=="Local test",body
    assert len(body["items"])==2 and body["items"][0]["cartId"]==90
    expect(page).to_have_url(re.compile("/user/review/51"))
    assert any(key=="pay/order/submit" and params["channelCode"]=="paypal" for _,key,_,params in writes)
    visit("/user/checkout?orderId=52")
    action("POST","pay/order/submit",lambda:click("Pay now"))
    assert sum(key=="trade/order/create" for _,key,*_ in writes)==1
    print("OK checkout payload, simulated payment and existing order retry",flush=True)
    visit("/user/orderview/53")
    click("Request a return")
    expect(main).to_contain_text("Request type")
    click("Return and refund")
    main.locator("select[name=reason]").select_option(index=1)
    main.locator("textarea").fill("Local test")
    photo = Path(__file__).resolve().parents[1]/"assets/images/iswink/chengdu-tea.webp"
    main.locator("input[type=file]").set_input_files(str(photo))
    click("Remove photo 1")
    main.locator("input[type=file]").set_input_files(str(photo))
    result=action("POST","trade/after-sale/create",lambda:click("Submit request"))
    assert result[3]["way"]==20 and result[3]["orderItemId"]==53 and result[3]["refundPrice"]==2400 and result[3]["applyPicUrls"]
    expect(page).to_have_url(re.compile("/aftersaleview/101"))
    main.locator("select[name=carrier]").select_option("1")
    fill(page,"tracking","LOCAL-ONLY")
    action("PUT","trade/after-sale/delivery",lambda:click("Save tracking details"))
    click("Cancel request")
    action("DELETE","trade/after-sale/cancel",lambda:button(modal,"Cancel request").click())
    visit("/user/orderview/53")
    click("Write a review")
    expect(button(main,"Submit review")).to_be_disabled()
    main.locator(".rating").first.locator("button").nth(4).click()
    main.locator(".rating").last.locator("button").nth(3).click()
    main.locator("textarea").fill("Test review")
    result=action("POST","trade/order/item/create-comment",lambda:click("Submit review"))
    assert result[3]["descriptionScores"]==5 and result[3]["benefitScores"]==4 and result[3]["anonymous"]
    expect(page).to_have_url(re.compile("/orderview/53"))
    print("OK return, upload, tracking, withdrawal, review and redirect",flush=True)
    visit("/user/favorite")
    button(main,"Remove").first.click()
    action("DELETE","product/favorite/delete",lambda:button(modal,"Remove").click())
    visit("/user/coupon")
    click("Used")
    expect(main).to_contain_text("No coupons")
    visit("/user/wallet")
    click("Money out")
    fill(page,"from","2027-01-03")
    fill(page,"to","2027-01-01")
    click("Apply dates")
    expect(main.get_by_role("alert")).to_be_visible()
    fill(page,"to","2027-01-05")
    click("Apply dates")
    expect(page).to_have_url(re.compile("to=2027-01-05"))
    main.locator(".totals button").last.click()
    expect(button(main,"Earned")).to_be_visible()
    click("Earned")
    settle()
    visit("/user/signin")
    action("POST","member/sign-in/record/create",lambda:click("Check in today"))
    expect(button(main,"Checked in today")).to_be_disabled()
    visit("/user/combination")
    click("Successful")
    expect(main).to_contain_text("No group purchases")
    print("OK favourites, coupon states, wallet filters, points, check-in and groups",flush=True)



    visit("/user/cart")
    expect(main.locator(".line")).to_have_count(2)
    page.reload(wait_until="networkidle")
    expect(main.locator(".line")).to_have_count(2)
    click("Support")
    expect(page.locator(".customer-service:visible")).to_have_count(1)
    page.keyboard.press("Escape")
    expect(page.locator(".customer-service:visible")).to_have_count(0)
    visit("/user/aftersale/apply?item=0")
    expect(main).to_contain_text("Open the item from your order")
    scenario["sold_out"] = True
    visit("/product-list")
    button(main,"Add to cart").first.click()
    expect(modal).to_contain_text("No options available")
    page.keyboard.press("Escape")
    scenario.clear()
    print("OK cart reload, support dialog, missing order item and unavailable variants",flush=True)
    scenario["no_payment"] = True
    visit("/user/orderview/52")
    main.locator("a[href$='/checkout?orderId=52']").click()
    expect(main).to_contain_text("find an available payment method")
    expect(button(main, "Pay now")).to_be_disabled()
    scenario.clear()
    scenario["declined"] = True
    visit("/user/checkout")
    action("POST","trade/order/create",lambda:click("Place order and pay"))
    expect(main).to_contain_text("Payment couldn’t be started")
    expect(main.locator("a[href$='/orderview/51']")).to_have_count(1)
    expect(button(main, "Place order and pay")).to_have_count(0)
    assert sum(key=="trade/order/create" for _,key,*_ in writes)==2
    settle()
    print("OK no supported payment method, failed payment and recovery link", flush=True)

def journeys(page, visit, sign_in, writes):
    main = page.locator("main")

    def click(label):
        button(main, label).click()

    def write(key, label):
        with page.expect_request(lambda req: req.method=="POST" and urlsplit(req.url).path.endswith("/"+key)):
            click(label)
        page.wait_for_load_state("networkidle")
        return next(row[3] for row in reversed(writes) if row[1]==key)

    visit("/packages")
    expect(main.locator(".routes .iw-card")).to_have_count(6)
    main.locator("a[href$='/packages/beijing']").first.click()
    expect(main.locator(".schedule li")).to_have_count(5)
    main.locator("a[href='#tailor'],a[href$='beijing#tailor']").first.click()
    main.locator("#tailor input").first.check()
    main.locator("#tailor input").last.check()
    main.locator("#tailor a").click()
    expect(page).to_have_url(re.compile(r"/en/custom\?journey=beijing.*#custom-form"))
    expect(main.locator(".plan-form__card input").first).to_have_value("Beijing")
    expect(main.locator("#custom-form textarea").first).to_have_value(re.compile("5-day Beijing"))
    expect(main.locator("#custom-form .plan-form__pill--on")).to_have_count(2)
    visit("/custom?journey=bad&extras=private,unknown")
    expect(main.locator(".plan-form__card input").first).to_have_value("")
    expect(main.locator("#custom-form .plan-form__pill--on")).to_have_count(0)
    print("OK route cards, day list, enquiry prefill and unrecognised query", flush=True)
    visit("/seckill")
    main.locator(".choices button").last.click()
    expect(main).to_contain_text("There are no offers")
    main.locator(".choices button").first.click()
    expect(main.locator(".iw-card")).to_have_count(3)
    main.locator(".iw-card").first.click()
    expect(page).to_have_url(re.compile(r"seckillActivityId=302"))
    click("Buy now")
    expect(page).to_have_url(re.compile(r"/login\?redirect="))
    assert not writes
    sign_in()
    visit("/product/78?seckillActivityId=302")
    click("A4")
    expect(button(main,"Buy now")).to_be_disabled()
    click("A5")
    click("Buy now")
    expect(page).to_have_url(re.compile(r"/checkout\?seckillActivityId=302"))
    expect(main.locator(".line")).to_have_count(1)
    body=write("trade/order/create","Place order and pay")
    assert body["seckillActivityId"]==302 and body["items"][0]["skuId"]==80 and "cartId" not in body["items"][0]
    expect(page).to_have_url(re.compile("/user/review/51"))
    visit("/combination")
    main.locator(".iw-card").first.click()
    click("Join group")
    expect(page).to_have_url(re.compile(r"combinationHeadId=91"))
    body=write("trade/order/create","Place order and pay")
    assert body["combinationActivityId"]==301 and body["combinationHeadId"]==91
    expect(page).to_have_url(re.compile("/user/review/51"))
    print("OK time filter, sign-in gate, unavailable option, flash checkout and joining a group",flush=True)
    visit("/bargin")
    main.locator(".iw-card").first.click()
    assert write("promotion/bargain-record/create","Start my offer")=={"activityId":303}
    expect(page).to_have_url(re.compile("bargainRecordId=401"))
    click("Copy invite link")
    expect(main.locator("input[readonly]").first).to_have_value(re.compile(r"/bargin/303\?recordId=401$"))
    visit("/bargin/303?recordId=402")
    assert write("promotion/bargain-help/create","Help a friend")=={"recordId":402}
    expect(main).to_contain_text("Your help was recorded")
    visit("/bargin/303?recordId=403")
    click("Buy at this price")
    expect(page).to_have_url(re.compile("bargainRecordId=403"))
    body=write("trade/order/create","Place order and pay")
    assert body["bargainRecordId"]==403 and body["items"][0]["skuId"]==80
    expect(page).to_have_url(re.compile("/user/review/51"))
    visit("/bargin/303?recordId=404")
    expect(main.locator("a[href$='/checkout?orderId=52']")).to_have_count(1)
    visit("/bargin/303?recordId=405")
    expect(main.locator("a[href$='/orderview/52']")).to_have_count(1)
    visit("/bargin/303?recordId=999")
    expect(button(main,"Start my offer")).to_have_count(0)
    assert all(body["channelCode"]!="mock" for _,key,_,body in writes if key=="pay/order/submit")
    print("OK invitation link, help, new order, existing order and invalid record",flush=True)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, default=Path(".cache/iswink-shop"))
    parser.add_argument("--media", type=Path, help="Use only local WebP copies of the project gallery.")
    parser.add_argument("--preview", type=int, default=3297)
    parser.add_argument("--fixture", type=int, default=3296)
    parser.add_argument("--browser", default="chromium", choices=("chromium", "webkit"))
    parser.add_argument("--pages", nargs="+", choices=list(PAGES | EXTRA))
    parser.add_argument("--journeys", action="store_true")
    parser.add_argument("--actions", action="store_true")
    run(parser.parse_args())
