"""Local read-only article fixtures for the Nuxt screenshot suite. Never imported by the app."""
import argparse
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from urllib.request import Request, urlopen


CATEGORIES = [
    {"id": 51, "name": "Destinations", "childCategory": [
        {"id": 52, "name": "Yunnan"}, {"id": 53, "name": "Beijing"},
    ]},
    {"id": 54, "name": "Slow travel"}, {"id": 55, "name": "Getting around"},
]
COVERS = "https://img.iswink.com/trips/"
GUIDES = [
    {
        "id": 9001, "categoryId": 52, "categoryName": "Yunnan",
        "title": "A slow morning in Lijiang, Yunnan",
        "picUrl": COVERS + "yunnan-lijiang-old-town-1600.jpg",
        "introduction": "Follow the water through the old town, stop for a bowl of noodles and save the mountain views for last.",
        "content": """<p>Before the shops open, water is the loudest thing in Lijiang. You can hear it moving under the stone bridges and past courtyard doors.</p>
        <h2>Start at the water’s edge</h2>
        <p>Pick a bridge as your starting point. Follow the stream for a few turns, then look back at the tiled roofs. This is a good stretch for a walk with a local host.</p>
        <h2>Leave room for breakfast</h2>
        <p>Look for a small noodle shop. Ask which condiments are spicy before you add them. If you have a dietary restriction, bring it written down in Chinese.</p>
        <h2>A simple morning plan</h2>
        <ul><li>Early morning — walk along the canals.</li><li>After breakfast — visit a courtyard or a craft studio.</li><li>Before lunch — find a viewpoint above the rooftops.</li></ul>
        <blockquote>Leave one hour unplanned. A pot of tea and a good conversation can easily fill it.</blockquote>""",
        "isTop": True,
    },
    {
        "id": 9002, "categoryId": 53, "categoryName": "Beijing",
        "title": "Beijing beyond the city walls",
        "picUrl": COVERS + "beijing-great-wall-mountains-1600.jpg",
        "introduction": "Choose a section of the Great Wall that works for your group.",
    },
    {
        "id": 9003, "categoryId": 54, "categoryName": "Slow travel",
        "title": "On the water in Hangzhou",
        "picUrl": COVERS + "jiangnan-hangzhou-west-lake-1600.jpg",
        "introduction": "A lakeside walk, a boat ride and an afternoon over tea.",
    },
]
for guide in GUIDES:
    guide.update(author="iswink Planning Team", createTime="2026-05-12")
    guide.setdefault("content", "<p>" + guide["introduction"] + "</p>")


class Handler(BaseHTTPRequestHandler):
    def reply(self, data):
        body = json.dumps({"code": 0, "data": data}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", f"http://127.0.0.1:{args.preview}")
        self.send_header("Access-Control-Allow-Headers", "tenant-id, terminal, authorization, content-type")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.reply(None)

    def do_GET(self):
        parsed = urlsplit(self.path)
        key = parsed.path.removeprefix("/app-api/")
        if args.snapshot:
            if key in ("promotion/case-share/page", "member/service-provider/public-page"):
                return self.reply(snapshot[key])
            if key in ("promotion/case-share/get", "member/service-provider/public-get"):
                selected = parse_qs(parsed.query).get("id", [""])[0]
                rows = snapshot[key.removesuffix("get") + "page"]["list"]
                return self.reply(next((row for row in rows if str(row["id"]) == selected), None))
            if args.no_guides:
                if key == "promotion/mall-article-category/list/top":
                    return self.reply(snapshot[key])
                return self.reply({"list": [], "total": 0} if key.endswith("/page") else None)
        if parsed.path == "/app-api/promotion/mall-article/page":
            return self.reply({"list": GUIDES, "total": len(GUIDES)})
        if parsed.path == "/app-api/promotion/mall-article/get":
            selected = parse_qs(parsed.query).get("id", [""])[0]
            return self.reply(next((g for g in GUIDES if str(g["id"]) == selected), None))
        if parsed.path == "/app-api/promotion/mall-article-category/list/top":
            return self.reply(CATEGORIES)
        if parsed.path in ("/app-api/promotion/case-share/page", "/app-api/member/service-provider/public-page",
                           "/app-api/promotion/case-share/get", "/app-api/member/service-provider/public-get"):
            # Public sample routes from a separate local Nuxt instance. No cookies or user headers.
            req = Request(f"http://127.0.0.1:{args.source}{self.path}", headers={"tenant-id": "1"})
            with urlopen(req, timeout=20) as res:
                return self.reply(json.load(res)["data"])
        self.reply(None)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=int, default=3000)
    parser.add_argument("--port", type=int, default=3290)
    parser.add_argument("--preview", type=int, default=3291)
    parser.add_argument("--snapshot", type=Path, help="Replay public trips and staff from a JSON snapshot instead of --source.")
    parser.add_argument("--no-guides", action="store_true", help="Use categories from the snapshot and no sample articles.")
    args = parser.parse_args()
    if args.no_guides and not args.snapshot:
        parser.error("--no-guides requires --snapshot")
    if args.snapshot:
        snapshot = json.loads(args.snapshot.read_text(encoding="utf-8-sig"))
    ThreadingHTTPServer(("127.0.0.1", args.port), Handler).serve_forever()
