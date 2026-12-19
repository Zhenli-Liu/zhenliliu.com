"""Render the case-study pattern from its bilingual machine-readable source."""
from pathlib import Path
from html import escape
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "patterns/case-study-layout.json"
PAGE = ROOT / "design-system.html"


def bilingual(value):
    return f'<span data-en="{escape(value["en"], quote=True)}">{escape(value["zh"])}</span>'


def heading(section_id, en, zh):
    return f'<h2 id="{section_id}">{bilingual({"en": en, "zh": zh})}</h2>'


def link(token):
    return f'<a href="#{token[2:]}"><code>{escape(token)}</code></a>'


def case_prompt(spec, lang):
    zh = lang == "zh"
    intro = ("请用我提供的项目资料制作一个响应式作品集案例页，参考 Tate Date 的布局。用一句话概括项目的核心价值，再根据真实材料组织章节。缺失信息标为待补充，不要虚构研究发现、数据或署名。"
             if zh else "Build a responsive portfolio case study from my project materials using the Tate Date layout. Lead with one sentence about the project's value. Organize chapters around the evidence provided. Mark gaps as TBD and do not invent findings, metrics or credits.")
    lines = [intro, "", "页面结构" if zh else "Page structure"]
    for n, item in enumerate(spec["anatomy"], 1):
        lines.append(f'{n}. {item[lang]} — {item["description"][lang]}')
    lines.extend(["", "布局与交互" if zh else "Layout and interaction"])
    for item in spec["variants"]:
        width = item.get("minWidthPx", item.get("maxWidthPx"))
        limit = (" ≥ " if "minWidthPx" in item else " ≤ ") + str(width) + "px" if width else ""
        lines.append(f'- {item[lang]}{limit} — {item["description"][lang]}')
    lines.extend(["", "请对齐介绍文字、章节正文与下一案例入口。保留研究图表的比例与标注。交付前检查桌面和手机布局、目录跳转及键盘操作。" if zh else "Align the introduction text, chapter content and next-case link. Preserve diagram proportions and labels. Check desktop and mobile layouts, chapter links and keyboard access before delivery.",
                  "", "项目资料（替换此行或附上文件）" if zh else "Project materials (replace this line or attach files)"])
    return "\n".join(lines)


def render(spec):
    parts = [
        '<section id="case-page-layout" data-keywords="case study portfolio grid 12 columns case introduction chapters cover typography next case 案例页 栅格 介绍 章节 封面 下一案例">',
        f'<h1>{bilingual(spec["title"])}</h1>',
        heading("case-usage", "Usage", "用于"),
        f'<p>{bilingual(spec["usage"])}</p>',
        f'<p><a class="case-reference" href="{spec["reference"]}">{bilingual({"en": "View Tate Date", "zh": "查看 Tate Date"})}</a></p>',
        heading("case-anatomy", "Anatomy", "结构"),
        '<p>' + bilingual({"en":"Select a row to highlight it in the preview. The blue blocks show where it sits.", "zh":"选择下方模块，预览图会用蓝色标出它在页面中的位置。"}) + '</p>',
    ]
    for group in ("anatomy", "variants"):
        if group == "variants":
            parts.extend([(ROOT / "templates/case-layout-map.html").read_text().strip(),
                          heading("case-variants", "Variants & states", "变体与状态")])
        parts.append('<ul class="case-options">')
        for item in spec[group]:
            limit = f' · ≥ {item["minWidthPx"]}px' if "minWidthPx" in item else f' · ≤ {item["maxWidthPx"]}px' if "maxWidthPx" in item else ""
            parts.append(f'<li><button type="button" data-part="{item["id"]}" aria-controls="case-live"><span class="case-mini" aria-hidden="true"></span><span><strong>{bilingual(item)}{limit}</strong>{bilingual(item["description"])}</span></button></li>')
        if group == "anatomy":
            parts.append('</ul>')
    parts.extend(['</ul>', heading("case-tokens", "Tokens used", "关联变量")])
    parts.append('<div class="token-links">' + ''.join(link(token) for token in spec["tokens"]) + '</div>')
    parts.append('<table class="case-type-table"><thead><tr><th>' + bilingual({"en":"Text role","zh":"文字角色"}) + '</th><th>Token</th></tr></thead><tbody>')
    for row in spec["typography"]:
        parts.append(f'<tr><th scope="row">{bilingual(row)}</th><td>{link(row["token"])}</td></tr>')
    parts.extend(['</tbody></table>', heading("case-guidance", "Do & don’t", "使用建议")])
    for kind, icon, en, zh in [("do", "✅", "Do", "建议"), ("dont", "⚠️", "Avoid", "避免")]:
        label = bilingual({"en": en, "zh": zh})
        parts.append(f'<h3 class="case-rule-title"><span aria-hidden="true">{icon}</span> {label}</h3>')
        parts.append('<ul class="case-spec-list">')
        for item in spec["guidance"]:
            if item["kind"] == kind:
                parts.append(f'<li><span aria-hidden="true">↳</span>{bilingual(item)}</li>')
        parts.append('</ul>')
    parts.append('<div class="case-source"><div class="case-source-controls">')
    files = {"css": ROOT / spec["tokenStylesheet"], "json": SOURCE}
    for key, label in [("preview", bilingual({"en":"Preview","zh":"预览"})), ("prompt","Prompt"), ("css","CSS"), ("json","JSON")]:
        pressed = "true" if key == "css" else "false"
        parts.append(f'<button type="button" aria-controls="source-{key}" aria-pressed="{pressed}">{label}</button>')
    parts.append(f'</div><div id="source-preview" hidden><iframe data-page="{spec["reference"]}" title="Tate Date 案例预览" data-en-label="Tate Date case study preview"></iframe></div>')
    prompt = bilingual({lang: case_prompt(spec, lang) for lang in ("en", "zh")})
    parts.append(f'<div id="source-prompt" hidden><pre tabindex="0" aria-label="Prompt"><code>{prompt}</code></pre></div>')
    for key, path in files.items():
        hidden = " hidden" if key == "json" else ""
        parts.append(f'<div id="source-{key}"{hidden}><a download href="{path.relative_to(ROOT)}" aria-label="下载 {key.upper()}" data-en-label="Download {key.upper()}">'
                     '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'
                     '<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg></a>'
                     f'<pre tabindex="0" aria-label="{path.name}"><code>{escape(path.read_text(), quote=False)}</code></pre></div>')
    parts.append('</div></section>')
    return "\n".join(parts)


def add_layout_tokens(source, spec):
    css = (ROOT / spec["tokenStylesheet"]).read_text()
    rows = []
    for token in filter(lambda token: token.startswith("--case-"), spec["tokens"]):
        match = re.search(rf'{re.escape(token)}:\s*([^;]+);', css)
        if not match:
            raise ValueError(f"Missing CSS token: {token}")
        value = escape(match[1])
        rows.append(f'<div class="row"><span><code>{token}</code></span><button type="button" class="copy" data-copy="{token}" aria-label="复制 {token}" style="--sample:var({token})"><code>{token}</code><span class="value">{value}</span></button></div>')
    block = '<!-- case-layout-tokens:start -->\n<h2>' + bilingual({"en":"Case study grid & type","zh":"案例栅格与文字"}) + '</h2>\n' + "\n".join(rows) + '\n<!-- case-layout-tokens:end -->'
    if '<!-- case-layout-tokens:start -->' in source:
        return re.sub(r'<!-- case-layout-tokens:start -->.*?<!-- case-layout-tokens:end -->', lambda _: block, source, flags=re.S)
    anchor = '<h2 id="docs-grid">'
    if source.count(anchor) != 1:
        raise ValueError("Missing unique Layout insertion point")
    return source.replace(anchor, block + "\n" + anchor)


def main():
    spec = json.loads(SOURCE.read_text())
    original = PAGE.read_text()
    updated, count = re.subn(r'<section id="case-page-layout"[^>]*>.*?</section>', lambda _:render(spec), original, flags=re.S)
    if count != 1:
        raise SystemExit("Expected exactly one case study topic")
    updated = add_layout_tokens(updated, spec)
    if "--check" in sys.argv:
        if updated != original:
            raise SystemExit("Case study specification is out of sync")
    else:
        PAGE.write_text(updated)
    print("Case study specification matches JSON and CSS tokens.")


if __name__ == "__main__":
    main()
