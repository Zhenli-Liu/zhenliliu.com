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
        self.required_styles = set()
        self.errors = []
        self.scripts = []
        self.ids = Counter()
        self.galleries = []
        self.counts = Counter()
        self.copies = set()
        self.roles = set()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        classes = attr.get('class', '').split()
        if 'home-header' in classes:
            self.required_styles.update(('shared-header.css', 'header-glass.css', 'main-header.css', TOKEN_FILE))
        if 'portfolio-footer' in classes:
            self.required_styles.add('site-footer.css')
        if 'case-page' in classes:
            self.required_styles.update(('case-grid.css', 'section-navigation.css', 'portfolio-tokens.css'))
        if 'b-symbols' in classes:
            self.required_styles.add('brand.css')
        if 'about-page' in classes:
            self.required_styles.add('about.css')
        if 'experience-list' in classes and 'data-accordion' not in attr:
            self.errors.append('Use the shared accordion for experience and education')
        if 'data-accordion' in attr:
            self.required_styles.add('accordion.css')
        if tag == 'link' and attr.get('rel') == 'stylesheet':
            url = urlsplit(attr['href'])
            if not url.netloc:
                self.styles.append(url.path)
        if tag == 'script' and attr.get('src'):
            self.scripts.append(urlsplit(attr['src']).path)
        if 'id' in attr:
            self.ids[attr['id']] += 1
        if 'data-gallery-for' in attr:
            self.galleries.append(attr['data-gallery-for'])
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
    gallery_errors, style_errors = [], []
    scripts = set()
    # The guide also embeds the homepage section in its spacing template.
    gallery_hosts = {'index.html': ('featured-gallery', 'additional-gallery'),
                     'design-system.html': ('button-covers', 'featured-gallery')}
    for path, source in sources.items():
        if path.endswith('.html'):
            page = Page()
            page.feed(source)
            if path in gallery_hosts or page.galleries:
                for target in set(gallery_hosts.get(path, ())) | set(page.galleries):
                    if page.ids[target] != 1 or page.galleries.count(target) != 1:
                        gallery_errors.append(f'{path}: expected one gallery and control group for {target}')
                if page.styles.count('project-gallery.css') != 1 or page.scripts.count('featured-works.js') != 1:
                    gallery_errors.append(f'{path}: load project-gallery.css and featured-works.js once')
            for name, count in Counter(page.styles).items():
                if count > 1:
                    page.errors.append(f'duplicate stylesheet {name}')
            for name in sorted(page.required_styles - set(page.styles)):
                page.errors.append(f'missing component stylesheet {name}')
            if ('case-grid.css' in page.styles or path == 'about.html') and page.counts['inline']:
                page.errors.append('Move inline styles to the shared layout or component')
            style_errors.extend(f'{path}: {issue}' for issue in page.errors)
            scripts.update(page.scripts)
            linked.update(page.styles)
            copies.update(page.copies)
            roles.update(page.roles)
            pages[path] = dict(page.counts, sheets=len(page.styles), tokens=TOKEN_FILE in page.styles)
            if details:
                pages[path]['order'] = page.styles

    reader = Page()
    reader.feed((ROOT / 'assets/ninebot/practices.html').read_text(encoding='utf-8'))
    reader_links = [normpath('assets/ninebot/' + path) for path in reader.styles]
    # The nested project reader and shadow DOM components load styles separately.
    scripts.update(normpath('assets/ninebot/' + path) for path in reader.scripts)
    dynamic = {normpath(path) for script in scripts if script in sources
               for path in re.findall(r"""new URL\(['"]([\w./-]+\.css)(?:\?[^'"]*)?['"],\s*root\)""", sources[script])}
    referenced = set(linked) | set(reader_links) | dynamic
    groups = {name: Counter() for name in GROUPS}
    overrides, widths, evidence = Counter(), Counter(), []
    shadows = []
    for path, source in css.items():
        if path != 'project-gallery.css':
            for selector, _ in BLOCK.findall(source):
                if re.search(r'\.featured-(?:arrows|controls)\b[^,]*\bbutton\b', selector):
                    gallery_errors.append(f'{path}: move paging button rule to project-gallery.css')
        widths.update(re.findall(r'\b(?:min|max)-width\s*:\s*([\d.]+px)\s*\)', source))
        for line, key, value in declarations(source):
            if re.search(r'!\s*important\b', value, re.I):
                overrides[path] += 1
            if (path != TOKEN_FILE and key in tokens
                    and (key.startswith(('--type-', '--space-')) or key == '--header-height')):
                shadows.append(f'{path}:{line} {key}')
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
        'gallery_errors': gallery_errors, 'style_errors': style_errors,
        'component_styles': sorted(dynamic),
        'unreferenced_styles': sorted(set(css) - referenced),
        'files': Counter(Path(p).suffix for p in sources),
        'tokens': len(tokens), 'copy_names': len(copies),
        'copies_outside_tokens': sorted(copies - tokens),
        'roles_outside_tokens': sorted(roles - tokens), 'shared_token_overrides': shadows,
        'pages': pages, 'reader': dict(reader.counts, styles=reader_links),
        'missing_styles': sorted(referenced - set(files)),
        'no_direct_link': sorted(set(css) - set(linked)),
        'properties': groups, 'important': dict(overrides.most_common()),
        'width_queries_px': dict(widths.most_common()),
        'reduced_motion_files': [p for p, s in sources.items() if 'prefers-reduced-motion' in s],
        **({'locations': evidence} if details else {}),
    }


def luminance(colour):
    if not re.fullmatch(r'#[0-9a-fA-F]{6}', colour):
        raise ValueError(f'Expected a six-digit navigation colour, got {colour}')
    rgb = [int(colour[i:i+2], 16) / 255 for i in (1, 3, 5)]
    linear = [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in rgb]
    return sum(x * weight for x, weight in zip(linear, (.2126, .7152, .0722)))


def check(data):
    """Catch missing roles, local copies of shared typography and unreadable navigation."""
    for name in ('gallery_errors', 'style_errors', 'missing_styles', 'copies_outside_tokens', 'roles_outside_tokens', 'shared_token_overrides'):
        if data[name]:
            raise SystemExit(f'{name}: {data[name]}')
    if data['unreferenced_styles']:
        print("Review styles without a detected consumer:", ', '.join(data['unreferenced_styles']))
    css = clean((ROOT / TOKEN_FILE).read_text())
    tokens = {key: value for _, key, value in declarations(css)}

    def colour(key):
        seen = set()
        while key not in seen:
            seen.add(key)
            value = tokens[key]
            ref = re.fullmatch(r'var\((--[\w-]+)\)', value)
            if not ref:
                return luminance(value)
            key = ref[1]
        raise SystemExit(f'Circular reference in {key}')

    # Preserve the original hover palette. Report its known low-contrast pairs,
    # but continue to reject any new contrast regressions.
    known = {('light', 'works'): 1.24, ('light', 'interests'): 3.03}
    theme = clean((ROOT / 'home-theme.css').read_text())
    dark = {key: value for _, key, value in declarations(theme) if key.startswith('--color-')}
    for mode, surface in [('light', '--color-surface'), ('dark', '--color-canvas')]:
        if mode == 'dark':
            tokens.update(dark)
        background = colour(surface)
        for name in ('works', 'interests', 'about'):
            ink = colour('--color-nav-' + name)
            ratio = (max(ink, background) + .05) / (min(ink, background) + .05)
            if ratio < 4.5:
                message = f'Low navigation contrast ({mode}, {name}): {ratio:.2f}'
                baseline = known.get((mode, name))
                if baseline is None or round(ratio, 2) < baseline:
                    raise SystemExit(message)
                print(f'Warning: {message}')
    print('Design references, project galleries and navigation palette verified.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--details', action='store_true', help='Include link order and CSS source locations')
    parser.add_argument('--check', action='store_true', help='Validate shared tokens, styles and navigation colours')
    args = parser.parse_args()
    data = inventory(args.details)
    if args.check:
        check(data)
    else:
        print(json.dumps(data, ensure_ascii=False, indent=2))
