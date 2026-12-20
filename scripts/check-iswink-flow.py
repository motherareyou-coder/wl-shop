"""Run existing iswink checks against disposable loopback previews of one Nuxt build."""
import argparse
from contextlib import contextmanager
from datetime import datetime
import json
import os
from pathlib import Path
import re
import socket
import subprocess
import sys
from time import sleep


HOST = "127.0.0.1"
SCRIPTS = Path(__file__).resolve().parent
PYTHON = [sys.executable, "-B", "-X", "utf8", "-u"]
GROUPS = ["travel", "seo", "account", "shop", "journeys"]
ENGINES = ["chromium", "webkit"]


@contextmanager
def service(command, port, log, env):
    with socket.socket() as probe:
        probe.bind((HOST, port))
    with log.open("w", encoding="utf8") as stream, subprocess.Popen(
        command, env=env, stdout=stream, stderr=subprocess.STDOUT
    ) as child:
        try:
            for _ in range(120):
                if child.poll() is not None:
                    raise RuntimeError(f"Startup failed, see {log}")
                try:
                    with socket.create_connection((HOST, port), timeout=.25):
                        break
                except OSError:
                    sleep(.25)
            else:
                raise TimeoutError(f"Startup timed out, see {log}")
            yield
        finally:
            if child.poll() is None:
                child.terminate()
            child.wait()


@contextmanager
def preview(args, name, port, fixture, *options):
    api = f"http://{HOST}:{port}"
    web = str(port + 1)
    env = dict(os.environ, HOST=HOST, NITRO_HOST=HOST, PORT=web, NITRO_PORT=web,
               NUXT_PUBLIC_API_BASE_PROXY_PATH=api + "/app-api", NUXT_API_TARGET_URL=api,
               NUXT_PUBLIC_SHOP_ENTRY_ENABLED="true" if name.startswith(("shop", "journeys")) else "false",
               NUXT_PUBLIC_NEWSLETTER_ENABLED="true" if name == "guides" else "false",
               NUXT_PUBLIC_KEFU_WS_URL=f"ws://{HOST}:{port}/ws", NUXT_PUBLIC_GTAG_ENABLED="false",
               NUXT_PUBLIC_GTAG_ID="")
    command = PYTHON + [SCRIPTS / fixture, "--port", str(port), "--preview", web, *options]
    api_log = args.out / f"{name}-api.log"
    with service(command, port, api_log, env), service(
        ["node", args.server], port + 1, args.out / f"{name}-app.log", env
    ):
        yield
    if re.search(r'"(?:PUT|POST|DELETE|PATCH) ', api_log.read_text(encoding="utf8")):
        raise RuntimeError(f"Write reached a read-only fixture, see {api_log}")


def run(args):
    args.out.mkdir(parents=True, exist_ok=True)
    results = {}

    def check(name, script, *options, browser=None):
        command = PYTHON + [SCRIPTS / f"check-iswink{script}.py", *options]
        env = dict(os.environ)
        if browser:
            command.extend(["--browser", browser, "--media", args.media])
        if browser == "webkit" and args.webkit_path:
            env["PLAYWRIGHT_BROWSERS_PATH"] = str(args.webkit_path)
        log = args.out / f"{name}.log"
        print(datetime.now().isoformat(timespec="seconds"), name, flush=True)
        with log.open("w", encoding="utf8") as stream:
            result = subprocess.run(command, env=env, stdout=stream, stderr=subprocess.STDOUT)
        raw = log.read_text(encoding="utf8")
        missing = sorted(set(re.findall(r"^No cached photo: (.+)$", raw, re.M)))
        results[name] = dict(exit_code=result.returncode, missing_photos=missing)
        (args.out / "results.json").write_text(json.dumps(results, indent=2), encoding="utf8")
        if result.returncode:
            print(f"FAILED, see {log}", flush=True)

    base = args.base_port
    if "travel" in args.groups or "seo" in args.groups:
        fixture = ["iswink-guide-fixture.py", "--snapshot", args.snapshot]
        with preview(args, "travel", base + 4, *fixture, "--no-guides"), preview(
            args, "guides", base + 6, *fixture
        ):
            if "seo" in args.groups:
                check("seo-public", "-launch", "--port", str(base + 5), "--out", args.out / "seo-public.json")
                check("seo-sample", "-launch", "--port", str(base + 7), "--sample-guides",
                      "--out", args.out / "seo-sample.json")
            if "travel" in args.groups:
                for engine in args.browsers:
                    check(f"travel-{engine}", "", "--url", f"http://{HOST}:{base + 5}",
                          "--sample-url", f"http://{HOST}:{base + 7}", "--fixture", str(base + 4),
                          "--sample-fixture", str(base + 6), "--trip", args.trip, "--staff", args.staff,
                          "--snapshot", args.snapshot, "--out", args.out / "travel", browser=engine)
        if "seo" in args.groups:
            check("sitemap", "-sitemap", "--port", str(base + 8), "--server", args.server)

    for phase in args.phases:
        for group, port in [("account", base), ("shop", base + 2), ("journeys", base + 2)]:
            if group not in args.groups:
                continue
            key = "account" if group == "account" else "shop"
            opts = ["--fixture", str(port), "--preview", str(port + 1), "--out", args.out / group]
            if group == "journeys":
                opts.append("--journeys")
            with preview(args, f"{group}-{phase}", port, f"iswink_{key}_fixture.py"):
                for engine in args.browsers:
                    name = f"{group}-{engine}"
                    if phase == "actions":
                        check(name + "-actions", "-" + key, *opts, "--actions", browser=engine)
                        if group == "account":
                            check(name + "-companion", "-account", *opts, "--companion", browser=engine)
                    else:
                        check(name + "-layout", "-" + key, *opts, browser=engine)
    failed = [key for key, data in results.items() if data["exit_code"]]
    print(f"{len(results) - len(failed)}/{len(results)} checks passed in {args.out}")
    return int(bool(failed))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--server", type=Path, default=Path(".output/server/index.mjs"))
    parser.add_argument("--out", type=Path, default=Path(".cache/release-flow") / datetime.now().strftime("%Y%m%d-%H%M%S"))
    parser.add_argument("--snapshot", type=Path, help="Public trips, staff and guide category lists for travel and SEO.")
    parser.add_argument("--media", type=Path, help="Local WebP gallery for browser checks.")
    parser.add_argument("--webkit-path", type=Path, help="Optional separate PLAYWRIGHT_BROWSERS_PATH for WebKit.")
    parser.add_argument("--base-port", type=int, default=3340)
    parser.add_argument("--browsers", nargs="+", choices=ENGINES, default=ENGINES)
    parser.add_argument("--groups", nargs="+", choices=GROUPS, default=GROUPS)
    parser.add_argument("--phases", nargs="+", choices=["actions", "layout"], default=["actions", "layout"],
                        help="Account, shop and journeys phases. Travel always checks both.")
    parser.add_argument("--trip", default="11")
    parser.add_argument("--staff", default="1")
    args = parser.parse_args()
    if not args.server.is_file():
        parser.error("Build the Nuxt server or specify --server")
    if {"travel", "seo"}.intersection(args.groups) and not (args.snapshot and args.snapshot.is_file()):
        parser.error("Travel and SEO need a local --snapshot JSON file")
    if set(args.groups) != {"seo"} and not (args.media and args.media.is_dir()):
        parser.error("Browser checks need a local --media directory")
    sys.exit(run(args))
