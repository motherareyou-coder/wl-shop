"""Exercise error documents and inline recovery on a disposable, loopback-only Nuxt preview."""
import argparse
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import runpy
import threading
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlsplit
from urllib.request import Request, urlopen

from playwright.sync_api import expect, sync_playwright

service = runpy.run_path(str(Path(__file__).with_name("check-iswink-flow.py")))["service"]
HOST = "127.0.0.1"
SIZES = [(320, 610), (390, 844), (640, 320), (720, 900), (721, 1024), (834, 1194),
         (1024, 768), (1025, 760), (1194, 834), (1440, 900), (1441, 900), (1920, 1080), (1921, 1080)]
CASES = {
    "/missing": (404, "/en"), "/en/404": (404, "/en"),
    "/en/case/not-a-trip": (404, "/en/case"), "/en/case/1e2": (404, "/en/case"),
    "/en/staff/999999": (404, "/en/staff"), "/en/packages/missing": (404, "/en/packages"),
    "/en/articles/999999": (404, "/en/articles"), "/en/articles/planning/missing": (404, "/en/articles"),
    "/en/product/999999": (404, "/en"), "/en/bargin/none": (404, "/en"),
    "/en/case/400": (400, "/en"), "/en/case/401": (401, "/en/login"),
    "/en/case/403": (403, "/en"), "/en/case/410": (410, "/en"),
    "/en/case/408": (408, ""), "/en/case/429": (429, ""), "/en/case/500": (500, ""),
    "/en/case/503": (503, ""), "/en/case/1404": (404, "/en/case"),
    "/en/case/1504": (504, ""), "/en/case/1001001": (404, "/en/case"),
}


class Fixture(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, data=None, code=0, status=200):
        body = json.dumps(dict(data=data, code=code, msg="private test detail" if code else "")).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", self.server.origin)
        self.send_header("Access-Control-Allow-Headers", "tenant-id, terminal, authorization, content-type")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.reply()

    def do_GET(self):
        parts = urlsplit(self.path)
        key = parts.path.removeprefix("/app-api/")
        if key == "member/service-provider/public-get" and parse_qs(parts.query).get("id") == ["1"]:
            return self.reply(dict(id=1, userId=312, nickname="Local host", intro="Test profile"))
        if key == "promotion/case-share/get":
            number = int(parse_qs(parts.query)["id"][0])
            if number == 11:
                return self.reply(dict(id=11, title="Local test itinerary", content="<p>Sample trip</p>"))
            if number == 503 and self.server.recovered:
                return self.reply()
            if 1400 <= number < 1600:
                return self.reply(code=1, status=number - 1000)
            return self.reply(code=number)
        if key in self.server.failures:
            return self.reply(code=503)
        self.reply({"list": [], "total": 0} if key.endswith("page") else None)


@contextmanager
def preview(args, shop=False):
    port = args.port
    origin = f"http://{HOST}:{port + 1}"
    env = dict(os.environ, HOST=HOST, NITRO_HOST=HOST, NITRO_PORT=str(port + 1), PORT=str(port + 1),
               NUXT_PUBLIC_GTAG_ENABLED="false", NUXT_PUBLIC_GTAG_ID="",
               NUXT_PUBLIC_SHOP_ENTRY_ENABLED=str(shop).lower(),
               NUXT_PUBLIC_API_BASE_PROXY_PATH=f"http://{HOST}:{port}/app-api",
               NUXT_API_TARGET_URL=f"http://{HOST}:{port}", NUXT_PUBLIC_KEFU_WS_URL=f"ws://{HOST}:{port}/ws")
    with ThreadingHTTPServer((HOST, port), Fixture) as api:
        api.origin, api.failures, api.recovered = origin, set(), False
        thread = threading.Thread(target=api.serve_forever, daemon=True)
        thread.start()
        try:
            with service(["node", args.server], port + 1, args.out / f"shop-{shop}.log", env):
                yield api
        finally:
            api.shutdown()
            thread.join()


def check_responses(api, cases):
    for path, (code, action) in cases.items():
        try:
            with urlopen(Request(api.origin + path, headers={"Accept": "text/html"}), timeout=20) as response:
                raise AssertionError((path, code, response.status, response.url))
        except HTTPError as response:
            html = response.read().decode()
            assert (response.code, response.url) == (code, api.origin + path), (path, code, response.code)
        assert 'name="robots" content="noindex' in html and html.count("<h1") == 1, path
        main = html.split("<main", 1)[1].split("</main>", 1)[0]
        assert "private test detail" not in main and "pageError." not in main, path
        assert f"Error {code}" in main and f'href="{action}"' in main, (path, main[:1200])
        assert ('href="/en/product-list"' in html) == (action == "/en/product-list"), path
    print("HTTP, noindex and recovery links", len(cases), flush=True)


def discussion_checks(page, args, api):
    """Simulate a signed-in visitor. No write or test identity reaches a backend."""
    visits, writes = [], []

    def sample(route):
        req = route.request
        parts = urlsplit(req.url)
        key = parts.path.removeprefix("/app-api/")
        headers = {"Access-Control-Allow-Origin": api.origin, "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
                   "Access-Control-Allow-Headers": "tenant-id,terminal,authorization,content-type"}
        code, data = 0, []
        if req.method == "GET":
            visits.append(key)
            if key == "member/user/get":
                data = dict(id=312, nickname="QA guest")
            if key in ("promotion/case-share/comment-page", "member/moment/page-by-user", "member/moment/comment-page"):
                code = 503 if visits.count(key) == 1 else 0
                removed = any(method == "DELETE" and name.split("/")[0] == key.split("/")[0] for method, name, _ in writes)
                data = {"list": [] if removed else [dict(id=111, userId=312, userNickname="Guest", content="Test entry")]}
        elif req.method != "OPTIONS":
            writes.append((req.method, key, parts.query))
            if key == "member/moment/comment":
                code = sum(name == key for _, name, _ in writes) % 2
            data = True
        route.fulfill(status=200, json=dict(code=code, data=data, msg="Local test failure" if code else ""), headers=headers)

    page.route(f"http://{HOST}:{args.port}/app-api/**", sample)
    page.add_init_script("localStorage.setItem('access-token', 'local-preview-only')")
    width = 390 if args.browser == "webkit" else 1440
    page.set_viewport_size(dict(width=width, height=844))
    for path, endpoint in [("/case/11", "promotion/case-share/delete-comment"), ("/staff/1", "member/moment/delete")]:
        page.goto(api.origin + "/en" + path, wait_until="networkidle")
        alert = page.locator("main .notice[role=alert]")
        expect(alert).to_have_count(1)
        expect(page.locator(".iw-toast")).to_have_count(0)
        alert.locator("button").click()
        if path == "/staff/1":
            page.locator(".posts article .notice button").click()
            article = page.locator(".posts article")
            expect(article.locator(".comment")).to_have_count(1)
            for reply in (False, True):
                if reply:
                    article.locator(".comment button").click()
                field = article.locator("form").first.locator("input")
                text = "Test reply" if reply else "Test comment"
                field.fill(text)
                with page.expect_response(lambda res: res.url.endswith("/member/moment/comment") and res.request.method == "POST"):
                    field.press("Enter")
                toast = page.locator(".iw-toast").last
                # Rapid repeat failures share one notification and a separate count badge.
                expect(toast.locator("p")).to_have_text("Local test failure")
                expect(toast).to_have_css("background-color", "rgb(16, 60, 53)")
                expect(field).to_have_value(text)
                expect(article.locator("form").first.locator("button")).to_be_enabled()
                field.press("Enter")
                expect(field).to_have_value("")
                expect(article.locator("form")).to_have_count(1)
        remove = page.get_by_role("button", name="Delete", exact=True).first
        remove.click()
        dialog = page.locator("dialog[open]")
        expect(dialog).to_be_visible()
        page.keyboard.press("Escape")
        expect(dialog).to_have_count(0)
        assert not any(key == endpoint for _, key, _ in writes)
        remove.click()
        dialog.get_by_role("button", name="Delete", exact=True).click()
        expect(dialog).to_have_count(0)
        expect(page.get_by_text("Test entry", exact=True)).to_have_count(0)
        assert [write for write in writes if write[1] == endpoint] == [("DELETE", endpoint, "id=111")]
    assert sum(key == "member/moment/comment" for _, key, _ in writes) == 4
    print("OK comment and reply drafts, retry, cancel and confirmed mock deletions", flush=True)


def browser_checks(args, api):
    failures = []
    with sync_playwright() as playwright:
        browser = getattr(playwright, args.browser).launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.set_default_timeout(10000)
        page.on("pageerror", lambda error: failures.append((page.url, str(error))))
        page.on("console", lambda msg: failures.append((page.url, msg.text)) if "hydration" in msg.text.lower() else None)
        allowed = (api.origin + "/", f"http://{HOST}:{args.port}/")
        page.route("**/*", lambda route: route.continue_() if route.request.method in ("GET", "OPTIONS")
                   and route.request.url.startswith(allowed)
                   else route.abort())
        page.route_web_socket("**/*", lambda socket: socket.on_message(lambda _: None))
        for path in ("/en/404", "/en/case/not-a-trip", "/en/case/403", "/en/case/503"):
            code, target = CASES[path]
            response = page.goto(api.origin + path, wait_until="networkidle")
            assert response.status == code
            page.evaluate("document.fonts.ready")
            expect(page.locator("main .iw-action")).to_have_attribute("href", target)
            expect(page.locator("main h1")).to_have_count(1)
            expect(page.locator("main .iw-label")).to_have_text(f"Error {code}")
            for width, height in SIZES:
                page.set_viewport_size(dict(width=width, height=height))
                assert page.evaluate("""() => {
                    const main = document.querySelector('main');
                    return document.documentElement.scrollWidth <= innerWidth &&
                        main.querySelector('img').naturalWidth > 0 &&
                        getComputedStyle(main.querySelector('.iw-action')).backgroundColor === 'rgb(20, 100, 85)' &&
                        Array.from(document.links).every(link => {
                            const r = link.getBoundingClientRect();
                            return r.height >= 44 && r.left >= 0 && r.right <= innerWidth + 1;
                        });
                }"""), (path, width)
                if width in (320, 390, 640, 834, 1194, 1440):
                    page.screenshot(path=args.out / f"{args.browser}-{code}-{target.split('/')[-1] or 'retry'}-{width}.jpg",
                                    full_page=True, quality=88)
        api.recovered = True
        page.locator("main .iw-action").focus()
        page.keyboard.press("Enter")
        expect(page.locator("main .iw-label")).to_have_text("Error 404")
        expect(page).to_have_url(api.origin + "/en/case/503")
        page.wait_for_load_state("networkidle")
        page.locator("main .iw-action").click()
        expect(page).to_have_url(api.origin + "/en/case")
        expect(page.locator("main .notice")).to_contain_text("no trip ideas")
        page.wait_for_load_state("networkidle")
        page.goto(api.origin + "/en/share/travel-order/no-id", wait_until="networkidle")
        expect(page.locator("main h1")).to_have_text("Itinerary unavailable")
        for path, key in [("/case", "promotion/case-share/page"), ("/staff", "member/service-provider/public-page"),
                          ("/articles", "promotion/mall-article/page"), ("/product-list", "product/spu/page"),
                          ("/articles", "promotion/mall-article-category/list/top"),
                          ("/product-list", "product/category/list/top"),
                          ("/share/travel-order/123", "travel/order/get")]:
            api.failures.add(key)
            page.goto(api.origin + "/en" + path, wait_until="networkidle")
            alert = page.locator("main .notice[role=alert]")
            expect(alert).to_have_count(1)
            if path == "/case":
                page.screenshot(path=args.out / f"{args.browser}-list-retry.jpg", full_page=True, quality=86)
            api.failures.clear()
            with page.expect_response(lambda response: key in response.url and response.request.method == "GET"):
                alert.get_by_role("button").click()
            expect(alert).to_have_count(0)
            expect(page.locator("main [aria-busy=true]")).to_have_count(0)
            page.wait_for_load_state("networkidle")
        discussion_checks(page, args, api)
        browser.close()
    assert not failures, failures
    print(args.browser, "OK", 4 * len(SIZES), "layouts, keyboard retry, list recovery and shared link", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--server", type=Path, default=Path(".output/server/index.mjs"))
    parser.add_argument("--port", type=int, default=3384)
    parser.add_argument("--browser", choices=["chromium", "webkit"], default="chromium")
    parser.add_argument("--out", type=Path, default=Path(".cache/error-checks"))
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    with preview(args) as api:
        check_responses(api, CASES)
        browser_checks(args, api)
    with preview(args, shop=True) as api:
        check_responses(api, {"/en/product/999999": (404, "/en/product-list"), "/en/404": (404, "/en")})
