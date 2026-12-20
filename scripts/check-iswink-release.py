"""Inspect release inputs. Optional read-only checks only contact the two public site names."""
import argparse
import json
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler


ORIGIN = "https://www.iswink.com"
APEX = "https://iswink.com"


def settings(path):
    result = {}
    for line in path.read_text(encoding="utf-8-sig").splitlines():
        key, sep, value = line.partition("=")
        if sep and re.fullmatch(r"[A-Z_][A-Z0-9_]*", key.strip()):
            result[key.strip()] = value.strip().strip("\"'")
    return result


class StayOnHost(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


class SiteDocument(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonicals = []
        self.headings = 0

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag == "link" and fields.get("rel") == "canonical":
            self.canonicals.append(fields.get("href"))
        if tag == "h1":
            self.headings += 1


def public_page(url):
    request = Request(url, headers={"User-Agent": "iswink-release-check/1.0"})
    try:
        with build_opener(StayOnHost).open(request, timeout=10) as response:
            body = response.read(2_000_000).decode("utf8", errors="replace")
            status = response.status
            if url.startswith(APEX + "/") or url == ORIGIN + "/":
                return url, False, f"HTTP {status}, expected permanent redirect"
            if url == ORIGIN + "/robots.txt":
                ok = ORIGIN + "/sitemap_index.xml" in body
            elif url.endswith(".xml"):
                ok = "<sitemapindex" in body and ORIGIN + "/" in body
            else:
                page = SiteDocument()
                page.feed(body)
                ok = page.canonicals == [url] and page.headings == 1
            return url, status == 200 and ok, f"HTTP {status}, expected content={ok}"
    except HTTPError as error:
        if error.code >= 400:
            return url, False, f"HTTP {error.code}"
        target = urljoin(url, error.headers.get("Location", ""))
        if url.startswith(APEX + "/"):
            ok = target == url.replace(APEX, ORIGIN, 1)
        else:
            ok = url == ORIGIN + "/" and target == ORIGIN + "/en"
        return url, error.code in (301, 308) and ok, f"HTTP {error.code}, expected redirect={ok}"
    except URLError as error:
        return url, False, type(error.reason).__name__
    except (OSError, ValueError) as error:
        return url, False, type(error).__name__


def run(args):
    env = {**settings(args.env), **os.environ}
    rows = []

    def add(item, passed, detail, level="block"):
        rows.append(dict(item=item, result="pass" if passed else level, detail=detail))

    add("site", env.get("DOMAIN_URL", "").rstrip("/") == ORIGIN, "Canonical host " + ORIGIN)
    add("rendering", env.get("ENABLE_SSR") == "true" and env.get("DEBUG") == "false",
        "SSR enabled, debug off")
    api = urlsplit(env.get("NUXT_API_TARGET_URL", ""))
    add("upstream", api.scheme == "https" and bool(api.hostname),
        "Review upstream transport and isolation if not using HTTPS")
    dev = args.env.with_name(".env.development")
    if dev.is_file():
        add("isolation", env.get("NUXT_API_TARGET_URL") != settings(dev).get("NUXT_API_TARGET_URL"),
            "Same target as development requires separate test data and accounts", "review")
    chat = urlsplit(env.get("NUXT_PUBLIC_KEFU_WS_URL", ""))
    add("chat", chat.scheme == "wss" and bool(chat.hostname),
        "HTTPS chat needs WSS. Otherwise verify the email fallback", "review")
    for key, detail in [
        ("SERVICE_OPERATOR", "Name of operator for the agreement"),
        ("DATA_RETENTION", "Approved English retention information"),
        ("SUPPORT_EMAIL", "Confirm monitored email, including any default in nuxt.config.ts"),
    ]:
        value = env.get("NUXT_PUBLIC_" + key, "").strip()
        valid = bool(value) and (key != "SUPPORT_EMAIL" or bool(re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value)))
        add(key.lower(), valid, detail, "review")
    for key in ("SHOP_ENTRY", "NEWSLETTER"):
        enabled = env.get("NUXT_PUBLIC_" + key + "_ENABLED", "false").strip().lower()
        add(key.lower(), enabled in ("0", "false"), "If enabled, verify independent acceptance", "review")
    if args.build:
        root = args.build
        add("server", (root / "server/index.mjs").is_file(), "Nuxt server entry")
        assets = root / "public"
        add("internal previews", assets.is_dir() and not (assets / "design-preview").exists(),
            "Internal HTML previews excluded from static output")
        add("brand", all((assets / path).is_file() for path in ("favicon.svg", "logo.png", "images/og-default.jpg")),
            "Favicon, logo and link preview image")
    if args.live:
        urls = [APEX + "/en/custom", ORIGIN + "/", ORIGIN + "/en", ORIGIN + "/en/custom",
                ORIGIN + "/robots.txt", ORIGIN + "/sitemap_index.xml"]
        with ThreadPoolExecutor(max_workers=2) as pool:
            for url, ok, detail in pool.map(public_page, urls):
                add(url, ok, detail)
    summary = dict(time=datetime.now().astimezone().isoformat(), public_gets=args.live, checks=rows)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps(summary, indent=2) + "\n", encoding="utf8")
    for row in rows:
        print(row["result"].upper(), row["item"], "-", row["detail"])
    return int(any(row["result"] == "block" for row in rows))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--env", type=Path, default=Path(".env.production"))
    parser.add_argument("--build", type=Path, help="Nuxt .output directory to check")
    parser.add_argument("--out", type=Path)
    parser.add_argument("--live", action="store_true", help="Also check public domain responses with anonymous GET")
    sys.exit(run(parser.parse_args()))
