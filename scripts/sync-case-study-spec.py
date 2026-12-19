"""Sync the Layout token rows and Tate Date navigator with the portfolio sources."""
from html import escape
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "design-system.html"
SOURCE = ROOT / "patterns/case-study-layout.json"
GROUPS = {
    "layout-foundation": [
        ("layout-max", "案例与文档容器", "Case and docs container"),
        ("layout-gutter", "案例与作品区内边距", "Case and gallery padding"),
        ("layout-reading", "摘要最大行宽", "Summary width"),
        ("layout-gap", "通用栏距", "Default gap"),
    ],
    "case-layout-tokens": [
        ("case-columns", "总栏数", "Columns"),
        ("case-sidebar-span", "配图与目录", "Image and menu"),
        ("case-content-span", "正文", "Article"),
        ("case-column-gap", "栏间距", "Column gap"),
    ],
    "layout-project": [
        ("project-max", "首页作品区", "Homepage galleries"),
        ("project-gap", "卡片间距", "Card gap"),
    ],
    "layout-cover": [("case-cover-height", "封面基准高度", "Base cover height")],
    "layout-docs": [
        ("docs-gutter", "文档内边距", "Page padding"),
        ("docs-gap", "文档栏距", "Column gap"),
        ("docs-nav", "导航栏", "Navigation"),
        ("docs-preview", "预览栏", "Preview"),
    ],
}


def replace_group(source, key, rows):
    start = f"<!-- {key}:start -->"
    end = f"<!-- {key}:end -->"
    block = "\n".join([start, *rows, end])
    result, count = re.subn(f"{start}.*?{end}", lambda _: block, source, flags=re.S)
    if count != 1:
        raise ValueError(f"Expected one {key} block")
    return result


def bilingual(item):
    return f'<span data-en="{escape(item["en"])}">{escape(item["zh"])}</span>'


def option(item):
    limit = ""
    if "minWidthPx" in item:
        limit = f' · ≥ {item["minWidthPx"]}px'
    if "maxWidthPx" in item:
        limit = f' · ≤ {item["maxWidthPx"]}px'
    return (f'<li><button type="button" data-part="{item["id"]}" aria-controls="case-live">'
            '<span class="case-mini" aria-hidden="true"></span>'
            f'<span><strong>{bilingual(item)}{limit}</strong>{bilingual(item["description"])}</span></button></li>')


def render(source, spec):
    css = (ROOT / spec["tokenStylesheet"]).read_text()
    for key in spec["tokens"]:
        if key + ":" not in css:
            raise ValueError(f"Missing case token {key}")
    for group, tokens in GROUPS.items():
        rows = []
        for name, zh, en in tokens:
            key = "--" + name
            if key + ":" not in css or (name.startswith("case-") and key not in spec["tokens"]):
                raise ValueError(f"Missing layout token {key}")
            rows.append(f'<button type="button" data-copy="{key}" aria-label="复制 {key}">'
                        f'<span data-en="{en}">{zh}</span><code>{key}</code><span class="value"></span></button>')
        source = replace_group(source, group, rows)
    for group in ("anatomy", "variants"):
        source = replace_group(source, "case-" + group, [option(item) for item in spec[group]])
    source = replace_group(source, "case-map", [(ROOT / "templates/case-layout-map.html").read_text().strip()])
    source = replace_group(source, "case-type", [
        f'<tr><th scope="row">{bilingual(role)}</th><td><a href="#{role["token"][2:]}"><code>{role["token"]}</code></a></td></tr>'
        for role in spec["typography"]
    ])
    guidance = []
    for kind, icon, en, zh in [("do", "✅", "Do", "建议"), ("dont", "⚠️", "Avoid", "避免")]:
        label = bilingual({"en": en, "zh": zh})
        guidance.append(f'<h3 class="case-rule-title"><span aria-hidden="true">{icon}</span> {label}</h3>')
        guidance.append('<ul class="case-spec-list">')
        for item in spec["guidance"]:
            if item["kind"] == kind:
                guidance.append(f'<li><span aria-hidden="true">↳</span>{bilingual(item)}</li>')
        guidance.append('</ul>')
    source = replace_group(source, "case-guidance", guidance)

    # Keep the complete set of documentation widths in downloads, even on phones.
    def doc_values(block):
        values = {}
        for name, _, _ in GROUPS["layout-docs"]:
            match = re.search(rf"--{name}:\s*([^;]+);", block)
            if match:
                value = match[1]
                if value.startswith("var("):
                    value = re.search(rf"{value[4:-1]}:\s*([^;]+);", css)[1]
                values["--" + name] = value
        return values

    widths = {"base": doc_values(css), "media": {}}
    for query, block in re.findall(r"@media (\(max-width: [0-9]+px\))\s*\{\s*:root\s*\{([^}]+)", css):
        if doc_values(block):
            widths["media"][query] = doc_values(block)
    source = replace_group(source, "layout-breakpoints", [
        '<script type="application/json" id="layout-breakpoints">',
        json.dumps(widths, indent=2), '</script>'
    ])

    return source


if __name__ == "__main__":
    original = PAGE.read_text()
    updated = render(original, json.loads(SOURCE.read_text()))
    if "--check" in sys.argv:
        if updated != original:
            raise SystemExit("Layout is out of sync")
    else:
        PAGE.write_text(updated)
    print("Layout matches the case study and CSS tokens.")
