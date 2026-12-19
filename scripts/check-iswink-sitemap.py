"""Regression for paginated Nitro sitemap feeds. All data and processes stay on loopback."""
import argparse
import json
import os
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from subprocess import Popen, DEVNULL
from threading import Thread
from time import sleep
from urllib.parse import parse_qs, urlsplit
from urllib.request import urlopen
from xml.etree import ElementTree


def run(server, port):
    assert server.is_file()
    hits = []
    leaked = []

    class Api(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            request = urlsplit(self.path)
            query = parse_qs(request.query)
            page = int(query["pageNo"][0])
            kind = request.path.split("/")[-2]
            if self.headers.get("Cookie") or self.headers.get("Authorization"):
                leaked.append(kind)
            hits.append((kind, page))
            rows = []
            if kind == "mall-article":
                for n in range(1, 104):
                    rows.append(dict(id=n, title="Test", content="Words " * (55 if n != 102 else 2)))
                rows[100]["id"] = 100
            elif kind == "case-share":
                rows = [dict(id=n, title="Sample", introduction="A trip") for n in range(1, 101)]
            elif kind == "service-provider":
                rows = [dict(id=1, nickname="Empty"), dict(id=2, nickname="Sample", intro="Public bio")]
            total = len(rows)
            if kind == "case-share":
                total = 900  # A broken upstream repeats page one instead of advancing.
            else:
                rows = rows[(page-1)*100:page*100]
            body = json.dumps(dict(code=0, data=dict(list=rows, total=total))).encode()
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
            with urlopen(Request(root + "/api/travel-sitemap", headers={"Cookie": "dummy=local",
                         "Authorization": "Bearer local-only"}), timeout=35) as response:
                entries = json.load(response)
            assert len(entries) == len({row["loc"] for row in entries})
            with urlopen(root + "/__sitemap__/en-US.xml", timeout=30) as response:
                xml = ElementTree.fromstring(response.read())
            paths = [urlsplit(element.text).path for element in xml.findall("./*/{*}loc")]
            assert not leaked and len(set(paths)) == len(paths)
            assert sorted(hits) == sorted([("mall-article", 1), ("mall-article", 2), ("case-share", 1),
                                           ("case-share", 2), ("service-provider", 1)]), hits
            expected = {"/en/articles/" + str(n) for n in range(1, 101)} | {"/en/articles/103"}
            assert set(p for p in paths if p.startswith("/en/articles/") and "planning" not in p) == expected
            assert len([p for p in paths if p.startswith("/en/case/")]) == 100
            assert [p for p in paths if p.startswith("/en/staff/")] == ["/en/staff/2"]
            print("OK 101 articles, 100 routes, 1 profile, duplicate IDs, repeated page, short content and request headers")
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
