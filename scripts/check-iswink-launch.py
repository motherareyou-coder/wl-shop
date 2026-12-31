"""Audit the English SSR site via a loopback Nuxt process. Uses only GET requests."""
import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.error import HTTPError
from urllib.parse import urlsplit, urljoin
from urllib.request import build_opener, HTTPRedirectHandler
from xml.etree import ElementTree


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = {}
        self.headings = []
        self.h1 = []
        self.title = []
        self.schema = []
        self.links = []
        self.anchors = set()
        self.images = []
        self.collect = ""
        self.in_main = False
        self.copy = []

    def handle_starttag(self, tag, fields):
        attrs = dict(fields)
        if attrs.get("id"):
            self.anchors.add(attrs["id"])
        if tag == "main":
            self.in_main = True
        if tag in ("h1", "title"):
            self.collect = tag
        if tag in ("h1", "h2", "h3", "h4") and self.in_main:
            self.headings.append(int(tag[1]))
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.collect = "json"
        if tag == "img" and self.in_main:
            self.images.append(attrs)
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag == "meta":
            name = attrs.get("name") or attrs.get("property")
            self.tags.setdefault(name, []).append(attrs.get("content", ""))
        if tag == "link" and attrs.get("rel") in ("alternate","canonical"):
            self.tags.setdefault(attrs.get("hreflang") or attrs["rel"], []).append(attrs.get("href"))

    def handle_endtag(self, tag):
        if tag == self.collect or tag == "script":
            self.collect = ""
        if tag == "main":
            self.in_main = False

    def handle_data(self, value):
        if self.collect == "json":
            doc = json.loads(value)
            self.schema.extend(doc.get("@graph", [doc]))
        elif self.collect:
            getattr(self, self.collect).append(value)
        if self.in_main and self.collect != "json":
            self.copy.append(value)


def run(args):
    origin = f"http://127.0.0.1:{args.port}"
    domain = args.domain.rstrip("/")
    issues, notices = [], []

    def request(path):
        assert path.startswith("/") and not path.startswith("//")
        try:
            with build_opener(NoRedirect).open(origin + path, timeout=30) as res:
                return res.status, res.read(), res.headers
        except HTTPError as e:
            return e.code, e.read(), e.headers

    def xml(path):
        code, data, _ = request(path)
        assert code == 200, (path, code)
        return [x.text for x in ElementTree.fromstring(data).findall("./*/{*}loc")]

    robots = request("/robots.txt")[1].decode()
    location = re.search(r"(?im)^sitemap:\s*(\S+)", robots).group(1)
    assert location.startswith(domain + "/"), location
    maps = xml(urlsplit(location).path)
    urls = []
    for link in maps:
        assert link.startswith(domain + "/"), link
        urls.extend(xml(urlsplit(link).path) if link.endswith(".xml") else [link])
    assert len(set(urls)) == len(urls) and len(urls)>0
    assert all(url.startswith(domain + "/en") and not urlsplit(url).query for url in urls)
    paths = [urlsplit(url).path for url in urls]
    for path in ["/en","/en/custom","/en/companion","/en/full","/en/help","/en/how-it-works","/en/privacy","/en/terms"]:
        assert path in paths, path
    assert not any(p.startswith(("/en/packages", "/en/articles/planning/", "/en/user/", "/en/share/")) for p in paths)
    for kind, prefix in [("case", "trips"), ("staff", "staff"), ("articles", "articles"), ("destinations", "destinations")]:
        assert ("/en/" + kind in paths) == any(p.startswith("/en/" + prefix + "/") for p in paths), kind
    if args.sample_guides:
        assert "/en/articles/9001" in paths
        for short in ["/en/articles/9002", "/en/articles/9003"]:
            assert short not in paths
            status, body, _ = request(short)
            doc = Document()
            doc.feed(body.decode())
            assert status == 200 and "noindex" in str(doc.tags.get("robots")), short
    assert not any(re.search(r"^/en/(user|login|product|coupon|combination|seckill|bargin|share|forgetPassword)", x) for x in paths)

    def check(path):
        status, body, _ = request(path)
        doc = Document()
        doc.feed(body.decode())
        title = " ".join(doc.title).strip()
        main = " ".join(doc.h1).strip()
        meta = doc.tags
        failures = []
        types = [x.get("@type") for x in doc.schema]
        if status != 200:
            failures.append("HTTP " + str(status))
        if doc.headings.count(1)!=1 or not main or not title or "undefined" in title:
            failures.append("title or h1")
        if any(b>a+1 for a,b in zip(doc.headings,doc.headings[1:])):
            failures.append("heading order")
        if len(meta.get("robots",[]))!=1 or "noindex" in meta["robots"][0]:
            failures.append("robots")
        for key in ("description","og:title","og:description","og:image","og:locale","twitter:card"):
            if len(meta.get(key,[]))!=1 or not meta[key][0]:
                failures.append(key)
        for key in ("canonical","og:url","en","x-default"):
            if meta.get(key)!=[domain + path]:
                failures.append(key)
        if any("alt" not in img or ((not img.get("width") or not img.get("height")) and "aspect-ratio:" not in img.get("style","")) for img in doc.images):
            failures.append("image attributes")
        if re.search(r"\b(?:iw|journeys|tour|travel|seo|planning|policies)\.\w+\.\w+", " ".join(doc.copy)):
            failures.append("untranslated text")
        if re.search(r"[\u4e00-\u9fff]", " ".join(doc.copy)):
            notices.append([path,"Chinese text"])
        required = ["WebPage"] if path == "/en" else ["WebPage", "BreadcrumbList"]
        if path=="/en":
            required+=["Organization","WebSite"]
        if path in ("/en/custom","/en/full","/en/companion"):
            required.append("Service")
        if path.startswith(("/en/case/","/en/articles/","/en/trips/")):
            required.append("Article")
        if path.startswith("/en/staff/"):
            required.append("ProfilePage")
        failures.extend(s for s in required if s not in types)
        if failures:
            issues.append([path,failures])
        return path,doc

    with ThreadPoolExecutor(max_workers=3) as pool:
        pages = dict(pool.map(check,paths))
    titles = Counter("".join(doc.title) for doc in pages.values())
    descriptions = Counter(tuple(doc.tags.get("description",[])) for doc in pages.values())
    if any(v>1 for v in titles.values()):
        issues.append(["duplicate titles",[k for k,v in titles.items() if v>1]])
    for value, count in descriptions.items():
        if count>1:
            notices.append(["duplicate descriptions",count])
    broken = set()
    extras = set()
    for path,doc in pages.items():
        for link in doc.links:
            absolute = urlsplit(urljoin(domain+path,link))
            if absolute.netloc != urlsplit(domain).netloc:
                continue
            p = absolute.path
            if p in pages and absolute.fragment and absolute.fragment not in pages[p].anchors:
                broken.add((path,link))
            elif p not in pages and p!="/" and not p.startswith(("/en/user","/en/login")):
                extras.add(p)
    for p in extras:
        if p.startswith("/") and request(p)[0]>=400:
            broken.add(("internal",p))
    if broken:
        issues.append(["links",sorted(broken)])
    redirects = {"/":"/en","/zh":"/en","/zh/custom":"/en/custom","/en/packages/1":"/en/case",
                 "/en/articles/planning/first-trip-to-china":"/en/articles/70",
                 "/en/articles/049":"/en/articles/49","/en/TrIps/010":"/en/trips/10","/en/staff/0002":"/en/staff/2"}
    for p,target in redirects.items():
        status,_,headers=request(p)
        if status!=301 or urlsplit(headers.get("location","")).path!=target:
            issues.append([p,"redirect",status,headers.get("location")])
    for p in ["/en/articles/not-a-number","/en/trips/invalid",
              "/en/case/no-such-id","/en/staff/invalid","/en/product/invalid","/en/unknown"]:
        status, data, _ = request(p)
        doc = Document()
        doc.feed(data.decode())
        if status != 404 or "noindex" not in str(doc.tags.get("robots")) or doc.headings.count(1) != 1:
            issues.append([p,"missing 404, noindex or main heading",status])
        if "/en" not in doc.links or "/en/custom" not in doc.links or ("/product/" not in p and "/en/product-list" in doc.links):
            issues.append([p,"incorrect recovery links",doc.links])
    for p in ["/en/login","/en/user/cart","/en/product-list","/en/coupon","/en/seckill","/en/combination","/en/bargin"]:
        status,data,_=request(p)
        doc=Document()
        doc.feed(data.decode())
        if status!=200 or "noindex" not in str(doc.tags.get("robots")):
            issues.append([p,"must be noindex",status])
    for p in ["/images/og-default.jpg","/logo.png","/favicon.svg"]:
        if request(p)[0]!=200:
            issues.append([p,"missing asset"])
    for path in ["/en/case?days=99999", "/en/staff?city=Nowhere1234", "/en/articles?categoryId=9999999"]:
        status,data,headers=request(path)
        doc=Document()
        doc.feed(data.decode())
        if status != 404 or "noindex" not in str(doc.tags.get("robots")):
            issues.append([path, "empty filter must return 404 and noindex", status])
        if headers.get("x-robots-tag") and "noindex" not in headers["x-robots-tag"]:
            issues.append([path, "conflicting X-Robots-Tag"])
    result=dict(urls=paths,issues=issues,notices=notices,extra_links=sorted(extras),sitemap=location)
    print(len(paths), "URLs",len(issues),"issues",len(notices),"notes")
    print(json.dumps(dict(Counter(str(x[1]) for x in issues)),ensure_ascii=False)[:550])
    print(str(issues[:3])[:410],str(notices[:3])[:170])
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result,indent=2,ensure_ascii=False),encoding="utf8")
    assert not issues


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--port",type=int,default=3310)
    parser.add_argument("--sample-guides", action="store_true", help="Expect the local guide fixture and verify thin articles stay out.")
    parser.add_argument("--domain",default="https://www.iswink.com")
    parser.add_argument("--out",type=Path,default=Path(".cache/iswink-launch/audit.json"))
    run(parser.parse_args())
