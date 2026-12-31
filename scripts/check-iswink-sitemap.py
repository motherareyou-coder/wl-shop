"""Regression for paginated Nitro sitemap feeds. All data and processes stay on loopback."""
import argparse
import json
import os
import re
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from subprocess import Popen, DEVNULL
from threading import Thread
from time import sleep
from urllib.parse import parse_qs, urlsplit
from urllib.request import urlopen
from urllib.error import HTTPError
from xml.etree import ElementTree


def run(server, port):
    assert server.is_file()
    hits = []
    leaked = []
    mode = "fault"

    class Api(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            request = urlsplit(self.path)
            query = parse_qs(request.query)
            page = int(query.get("pageNo", ["1"])[0])
            kind = request.path.rsplit("/", 1)[1]
            if self.headers.get("Cookie") or self.headers.get("Authorization"):
                leaked.append(kind)
            hits.append((kind, page))
            if kind == "page":
                if mode == "article-fault" and page == 2:
                    self.send_error(503)
                    return
                rows = [dict(id=n, title=f"Guide number {n}", content="Words " * (55 if n != 102 else 2))
                        for n in range(1, 104)]
            elif kind == "trip-page":
                if mode == "fault" and page == 2:
                    self.send_error(503)
                    return
                rows = [dict(id=n, title="Sample", introduction="A trip") for n in range(1, 103)]
                if mode == "repeat":
                    rows[100]["id"] = 100
                if mode == "remove":
                    rows = []
            elif kind == "public-page":
                rows = [dict(id=1, nickname="Empty"), dict(id=2, nickname="Sample", intro="Public bio")]
            elif kind in ("destinations", "story-list", "top", "trip-list", "list"):
                rows = []
            elif kind == "discover":
                if mode == "story-fault" and "/member/moment/" in request.path:
                    self.send_error(503)
                    return
                rows = []
            else:
                self.send_error(404)
                return
            data = rows if kind in ("destinations", "story-list", "top", "trip-list", "list") else dict(list=rows[(page-1)*100:page*100], total=len(rows))
            body = json.dumps(dict(code=0, data=data)).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

    api = ThreadingHTTPServer(("127.0.0.1", 0), Api)
    Thread(target=api.serve_forever, daemon=True).start()
    root = f"http://127.0.0.1:{port}"
    target = f"http://127.0.0.1:{api.server_port}"
    env = dict(os.environ, HOST="127.0.0.1", PORT=str(port), NITRO_PORT=str(port), NITRO_HOST="127.0.0.1",
               NUXT_API_TARGET_URL=target, NUXT_PUBLIC_API_BASE_PROXY_PATH=target + "/app-api")
    with Popen(["node", str(server)], env=env, stdout=DEVNULL) as child:
        try:
            for _ in range(120):
                assert child.poll() is None, "Nuxt did not start"
                try:
                    with urlopen(root + "/robots.txt", timeout=2) as response:
                        assert response.status == 200
                    break
                except OSError:
                    sleep(.25)
            else:
                raise RuntimeError("Nuxt startup timed out")
            from urllib.request import Request
            def sitemap():
                with urlopen(root + "/__sitemap__/en-US.xml", timeout=30) as response:
                    assert "no-store" in response.headers["cache-control"]
                    paths = [urlsplit(loc.text).path for loc in ElementTree.parse(response).findall("./*/{*}loc")]
                    assert len(paths) == len(set(paths))
                    return set(paths)

            for mode in ("fault", "repeat"):
                try:
                    sitemap()
                except HTTPError as error:
                    assert error.code == 503 and "no-store" in error.headers["cache-control"]
                else:
                    raise AssertionError("cached incomplete sitemap")
            mode = "healthy"
            with urlopen(Request(root + "/api/travel-sitemap", headers={"Cookie": "dummy=local",
                         "Authorization": "Bearer local-only"}), timeout=35) as response:
                entries = json.load(response)
            paths = sitemap()
            assert paths == {row["loc"] for row in entries} and len(paths) == len(entries)
            assert not leaked and ("trip-page", 2) in hits and ("page", 2) in hits
            assert {p for p in paths if p.startswith("/en/articles/")} == {
                "/en/articles/" + str(n) for n in range(1, 104) if n != 102}
            assert len([p for p in paths if p.startswith("/en/trips/")]) == 102
            assert [p for p in paths if p.startswith("/en/staff/")] == ["/en/staff/2"]
            # Independent, crawlable catalogue pages including guides past the first API page.
            seen = set()
            for number in range(1, 5):
                page_path = "/en/articles" + (f"?page={number}" if number > 1 else "")
                with urlopen(root + page_path, timeout=35) as response:
                    html = response.read().decode()
                    assert response.status == 200
                    assert re.search(fr'<link[^>]+rel="canonical"[^>]+href="[^"]+{re.escape(page_path)}"', html)
                    assert ('rel="prev"' in html) == (number > 1)
                    assert ('rel="next"' in html) == (number < 4)
                    ids = set(re.findall(r'href="/en/articles/(\d+)"', html))
                    assert len(ids) == (30 if number < 4 else 13) and not ids.intersection(seen)
                    seen.update(ids)
            assert seen == {str(n) for n in range(1, 104)}
            for mode, url, status in (("healthy", "/en/articles?page=5", 404),
                                     ("article-fault", "/en/articles", 503),
                                     ("story-fault", "/en/stories/24", 503)):
                try:
                    urlopen(root + url, timeout=35)
                except HTTPError as error:
                    assert error.code == status, (url, error.code)
                    if mode == "article-fault":
                        assert "no-store" in error.headers["cache-control"]
                else:
                    raise AssertionError(url)
            for mode in ("fault", "repeat"):
                assert sitemap() == paths
            mode = "remove"
            removed = sitemap()
            assert "/en/case" not in removed and not any(p.startswith("/en/trips/") for p in removed)
            mode = "fault"
            assert sitemap() == removed
            print("OK cold failure, hot fallback, duplicate IDs, 2nd API page, removal, thin content, headers, SSR pagination and errors")
        finally:
            if child.poll() is None:
                child.terminate()
            api.shutdown()
            api.server_close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--server", type=Path, default=Path(".output/server/index.mjs"))
    parser.add_argument("--port", type=int, default=3327)
    args = parser.parse_args()
    run(args.server, args.port)
