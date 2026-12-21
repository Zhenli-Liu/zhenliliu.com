"""Publish the Tate Date metadata pilot into existing static, bilingual pages."""
from html import escape
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]


def plain(value):
    # These fields are plain text. Some existing case pages render data-* as HTML.
    if not isinstance(value, str) or not value.strip() or '<' in value:
        raise ValueError(f'Expected non-empty plain text, got {value!r}')
    return value


def replace(source, pattern, replacement, expected=1):
    result, count = re.subn(pattern, lambda m: m[1] + replacement + m[2], source)
    if count != expected:
        raise ValueError(f'Expected {expected} matches for {pattern}, found {count}')
    return result


def render():
    data = json.loads((ROOT / 'content/projects/tate.json').read_text(encoding='utf-8'))
    year = data['year']
    if type(year) is not int or not 1000 <= year <= 9999:
        raise ValueError('Expected a four-digit year')
    if not isinstance(data['search_terms'], list) or not data['search_terms']:
        raise ValueError('Expected a list of search terms')
    for term in data['search_terms']:
        plain(term)

    def labels(key):
        return [escape(plain(data[key][lang])) for lang in ('en', 'zh')]

    en, zh = labels('card_title')
    role_en, role_zh = labels('role')
    pages = {name: (ROOT / name).read_text(encoding='utf-8')
             for name in ('index.html', 'tate.html', 'design-system.html')}

    home = replace(pages['index.html'],
                   r'(<a class="project-card" href="tate.html"><img [^>]*alt=")[^"]*(")',
                   en)
    pages['index.html'] = replace(
        home, r'(<div class="project-caption" data-project="tate">).*?(</div>)',
        f'<h3 data-en="{en}" data-zh="{zh}">{en}</h3><time>{year}</time>')
    pages['tate.html'] = replace(
        pages['tate.html'], r'(<span data-project-role="tate") [^>]*>[^<]*(</span>)',
        f' data-en="{role_en}" data-zh="{role_zh}">{role_en}')
    pages['design-system.html'] = replace(
        pages['design-system.html'],
        r'(<span data-project-label="tate") [^>]*>[^<]*</span><small>[^<]*(</small>)',
        f' data-en="{en}">{zh}</span><small>{year}', 2)
    return pages


if __name__ == '__main__':
    for name, result in render().items():
        path = ROOT / name
        if result != path.read_text(encoding='utf-8'):
            if '--check' in sys.argv:
                raise SystemExit(f'Stale Tate Date metadata in {name}')
            path.write_text(result, encoding='utf-8')
    print('Tate Date project metadata verified.')
