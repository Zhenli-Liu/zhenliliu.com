"""Regenerate the static site headers, or verify them with --check."""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
PAGES = (
    "index", "palette-header", "about", "interest", "design-system", "segway", "volvo",
    "iasdr", "aeffect", "tate", "boeing", "bosch", "isdin",
)
HEADER = re.compile(r'<header class="home-header\b.*?</header>', re.S)
SEARCH_ICON = '<img src="assets/search.svg" width="22" height="22" alt="">'


def make_header(page):
    template = (ROOT / "templates/site-header.html").read_text().strip()
    theme = (ROOT / "templates/site-header-theme.html").read_text().strip() if page in ("index", "palette-header") else ""
    if page == "design-system":
        search = (
            '<button id="open-search" type="button" hidden aria-label="搜索" '
            'data-en-label="Search" aria-keyshortcuts="Meta+k Control+k">'
            f'{SEARCH_ICON}</button>'
        )
    else:
        search = (
            '<a id="open-search" href="design-system.html#search" aria-label="Search Design System">'
            f'{SEARCH_ICON}</a>'
        )
    return (template.replace("{{theme}}", theme).replace("{{search}}", search)
            .replace("{{design_target}}", "#overview" if page == "design-system" else "design-system.html")
            .replace("{{design_label}}", "设计系统" if page == "design-system" else "Design System"))


def main():
    check = "--check" in sys.argv
    mismatches = []
    for name in PAGES:
        path = ROOT / f"{name}.html"
        source = path.read_text()
        revised, count = HEADER.subn(lambda _: make_header(name), source)
        if count != 1:
            raise SystemExit(f"Expected one site header in {path.name}, found {count}.")
        if source != revised:
            if check:
                mismatches.append(path.name)
            else:
                path.write_text(revised)
    if mismatches:
        raise SystemExit(f"Out of sync: {', '.join(mismatches)}")
    print(f"Verified {len(PAGES)} static headers against the shared template.")


if __name__ == "__main__":
    main()
