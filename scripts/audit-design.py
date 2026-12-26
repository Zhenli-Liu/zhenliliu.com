"""Read-only inventory of tracked design sources. Run with --details for line references."""
import argparse
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
from posixpath import normpath
import re
import subprocess
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
TOKEN_FILE = 'design-tokens.css'
# Preserve line numbers and ignore punctuation inside comments and quoted strings.
MASK = re.compile(r'''/\*.*?\*/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*' ''', re.S | re.X)
BLOCK = re.compile(r'([^{}]+)\{([^{}]*)\}')
DECL = re.compile(r'(?:^|;)\s*([-\w]+)\s*:\s*([^;]+)')
REF = re.compile(r'var\(\s*(--[\w-]+)')
GROUPS = {
    'colour': r'color|background(?:-color)?|(?:border|outline)(?:-\w+)*-color|fill|stroke',
    'type': r'font(?:-family|-size|-weight)?|line-height|letter-spacing',
    'spacing': r'(?:margin|padding)(?:-[\w-]+)?|(?:row-|column-)?gap',
    'radius': r'border(?:-\w+)*-radius',
    'motion': r'(?:animation|transition)(?:-[\w-]+)?',
    'size': r'(?:(?:max|min)-)?(?:width|height|inline-size|block-size)',
}


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.styles = []
        self.counts = Counter()
        self.copies = set()
        self.roles = set()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == 'link' and attr.get('rel') == 'stylesheet':
            url = urlsplit(attr['href'])
            if not url.netloc:
                self.styles.append(url.path)
        if 'style' in attr:
            self.counts['inline'] += 1
        if 'data-role-font' in attr:
            self.roles.add(attr['data-role-font'])
        if tag == 'style':
            self.counts['blocks'] += 1
        if tag == 'img' and 'alt' not in attr:
            self.counts['missing_alt'] += 1
        if re.fullmatch(r'--[\w-]+', attr.get('data-copy') or ''):
            self.copies.add(attr['data-copy'])


def clean(css):
    return MASK.sub(lambda m: re.sub(r'[^\n]', ' ', m.group()), css)


def declarations(css):
    for block in BLOCK.finditer(css):
        for match in DECL.finditer(block[2]):
            line = css.count('\n', 0, block.start(2) + match.start(1)) + 1
            yield line, match[1], match[2].strip()


def inventory(details):
    files = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().split('\0')
    sources = {p: (ROOT / p).read_text(encoding='utf-8') for p in sorted(files)
               if '/' not in p and p.endswith(('.css', '.html', '.js'))}
    css = {p: clean(s) for p, s in sources.items() if p.endswith('.css')}
    tokens = {k for _, k, _ in declarations(css[TOKEN_FILE]) if k.startswith('--')}
    pages, linked, copies, roles = {}, Counter(), set(), set()
    for path, source in sources.items():
        if path.endswith('.html'):
            page = Page()
            page.feed(source)
            linked.update(set(page.styles))
            copies.update(page.copies)
            roles.update(page.roles)
            pages[path] = dict(page.counts, sheets=len(page.styles), tokens=TOKEN_FILE in page.styles)
            if details:
                pages[path]['order'] = page.styles

    reader = Page()
    reader.feed((ROOT / 'assets/ninebot/practices.html').read_text(encoding='utf-8'))
    reader_links = [normpath('assets/ninebot/' + path) for path in reader.styles]
    groups = {name: Counter() for name in GROUPS}
    overrides, widths, evidence = Counter(), Counter(), []
    for path, source in css.items():
        widths.update(re.findall(r'\b(?:min|max)-width\s*:\s*([\d.]+px)\s*\)', source))
        for line, key, value in declarations(source):
            if re.search(r'!\s*important\b', value, re.I):
                overrides[path] += 1
            if path == TOKEN_FILE or key.startswith('--'):
                continue
            group = next((g for g, pat in GROUPS.items() if re.fullmatch(pat, key)), None)
            if not group:
                continue
            refs = set(REF.findall(value))
            kind = 'system' if refs & tokens else 'other_var' if refs else 'no_var'
            groups[group][kind] += 1
            if details:
                evidence.append([path, line, group, key, kind])
    return {
        'files': Counter(Path(p).suffix for p in sources),
        'tokens': len(tokens), 'copy_names': len(copies),
        'copies_outside_tokens': sorted(copies - tokens),
        'roles_outside_tokens': sorted(roles - tokens),
        'pages': pages, 'reader': dict(reader.counts, styles=reader_links),
        'missing_styles': sorted((set(linked) | set(reader_links)) - set(files)),
        'no_direct_link': sorted(set(css) - set(linked)),
        'properties': groups, 'important': dict(overrides.most_common()),
        'width_queries_px': dict(widths.most_common()),
        'reduced_motion_files': [p for p, s in sources.items() if 'prefers-reduced-motion' in s],
        **({'locations': evidence} if details else {}),
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--details', action='store_true', help='Include link order and CSS source locations')
    print(json.dumps(inventory(parser.parse_args().details), ensure_ascii=False, indent=2))
