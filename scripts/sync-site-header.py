"""Regenerate the static site headers, or verify them with --check."""
from hashlib import sha256
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
CONTRAST_VERSION = sha256((ROOT / "nav-contrast.js").read_bytes()).hexdigest()[:12]
PAGES = (
    "index", "palette-header", "about", "interest", "design-system", "segway", "volvo",
    "iasdr", "portfolio-journal", "aeffect", "tate", "boeing", "bosch", "isdin",
)
HEADER = re.compile(r'<header class="home-header\b.*?</header>', re.S)
SKIP = re.compile(r'<a class="skip" href="#main">.*?</a>', re.S)
SKIP_LINK = ('<a class="skip" href="#main"><span data-en="Skip to content" '
             'data-zh="跳至正文">Skip to content</span></a>')
SEARCH_ICON = '<img src="assets/search.svg" width="22" height="22" alt="">'


def make_header(page):
    template = (ROOT / "templates/site-header.html").read_text().strip()
    theme = (ROOT / "templates/site-header-theme.html").read_text().strip() if page in ("index", "palette-header") else ""
    # Generate the current page once. Both clean URLs and .html previews use this markup.
    if page in ("index", "interest", "about"):
        href = f'href="{page}.html"'
        before, nav = template.split('<nav ', 1)
        template = before + '<nav ' + nav.replace(href, href + ' aria-current="page"', 1)
        if template.count('aria-current="page"') != 1:
            raise ValueError(f'Missing navigation link for {page}')
    if page == "palette-header":  # Small embedded palette sample opens in the top frame.
        search = (
            '<a id="open-search" href="design-system.html#search" aria-label="Search portfolio">'
            f'{SEARCH_ICON}</a>'
        )
    else:
        search = (
            '<button id="open-search" type="button" aria-label="Search portfolio" '
            'aria-haspopup="dialog" aria-keyshortcuts="Meta+k Control+k">'
            f'{SEARCH_ICON}</button>'
        )
    return (template.replace("{{theme}}", theme).replace("{{search}}", search)
            .replace("{{contrast_version}}", CONTRAST_VERSION)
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
        if name != "palette-header":
            skip = SKIP_LINK.replace('>Skip to content<', '>跳至正文<') if name == "design-system" else SKIP_LINK
            revised, count = SKIP.subn(skip, revised)
            if count != 1:
                raise SystemExit(f"Expected one skip link in {path.name}.")
        if name != "palette-header" and 'src="site-search.js"' not in revised:
            revised = revised.replace("</head>", '<link rel="stylesheet" href="site-search.css">'
                                      '<script defer src="search-index.js"></script>'
                                      '<script defer src="site-search.js"></script></head>', 1)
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
