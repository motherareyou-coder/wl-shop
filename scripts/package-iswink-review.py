"""Assemble an offline review of local Nuxt screenshots. No server URLs or write payloads are copied."""
import argparse
from html import unescape
import json
from pathlib import Path
import re
import shutil
from zipfile import ZipFile, ZIP_STORED

SCRIPTS = Path(__file__).resolve().parent
GROUPS = {"travel": "旅行与攻略", "journeys": "路线与活动", "account": "账户与订单", "shop": "商城与会员"}
ENGINES = ("chromium", "webkit")
WIDTHS = (390, 834, 1194, 1440)


def source_label(group, name):
    if group == "travel":
        if name in ("guides", "article"):
            return "本地文章样例 · 未发布"
        if name in ("first", "quotes", "withHost"):
            return "站内原创攻略 · 清单仅在当前页面有效"
        return "本地生产构建 · 公开数据与站内文案"
    if group == "journeys" and name in ("routes", "silkroad", "yunnan", "tibet", "hangzhou", "beijing", "chengdu"):
        return "行程参考 · 无固定团期或报价 · 本地导航数据"
    return "本地样例 · 未提交真实订单或付款"


def manifest(source, out):
    groups, files = [], []
    for key, title in GROUPS.items():
        folder = source / key
        labels = dict(re.findall(r'<button value="([^"]+)"[^>]*>([^<]+)</button>', (folder / "index.html").read_text("utf8")))
        names = []
        for engine in ENGINES:
            engine_dir = folder / engine
            reports = ["review"] if key == "travel" else ["review", "actions"]
            if key == "account":
                reports.append("companion")
            for check in reports:
                result = json.loads((engine_dir / (check + ".json")).read_text("utf8"))
                assert not result["errors"], (key, engine, check, result["errors"])
                if check == "review":
                    tested = list(result.get("pages", result.get("routes")))
                    assert not names or tested == names, (key, engine)
                    names = tested
            assert names and set(names) == set(labels), (key, names, labels)
            target = out / key / engine
            target.mkdir(parents=True, exist_ok=True)
            for name in names:
                assert re.fullmatch(r"[a-zA-Z0-9_-]+", name)
                for width in WIDTHS:
                    filename = f"{name}-{width}.jpg"
                    shot = engine_dir / filename
                    assert shot.stat().st_size > 5000, shot
                    assert shot.stat().st_mtime_ns <= (engine_dir / "review.json").stat().st_mtime_ns, f"Unfinished review: {shot}"
                    shutil.copyfile(shot, target / filename)
                    files.append(target / filename)
        pages = [dict(key=name, title=unescape(labels[name]), note=source_label(key, name)) for name in names]
        groups.append(dict(key=key, title=title, pages=pages))
    return groups, files


def package(source, out):
    groups, files = manifest(source, out)
    logo = out / "iswink.svg"
    html = out / "index.html"
    shutil.copyfile(SCRIPTS.parent / "assets/brand/iswink/iswink.svg", logo)
    template = (SCRIPTS / "iswink-final-review.html").read_text("utf8")
    assert "[] /*MANIFEST*/" in template
    data = json.dumps(groups, ensure_ascii=False).replace("<", r"\u003c")
    html.write_text(template.replace("[] /*MANIFEST*/", data), encoding="utf8")
    files.extend([logo, html])
    archive = out.with_name(out.name + ".zip")
    with ZipFile(archive, "w", compression=ZIP_STORED) as bundle:
        for file in files:
            bundle.write(file, Path(out.name) / file.relative_to(out))
    with ZipFile(archive) as check:
        assert check.testzip() is None
        assert len(check.namelist()) == len(files)
    print(sum(len(g["pages"]) for g in groups), "views,", len(files)-2, "screenshots,", archive.stat().st_size, "bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    package(args.source.resolve(), args.out.resolve())
