"""Refresh the portfolio excerpts embedded in the design system."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
GUIDE = ROOT / 'design-system.html'
START = '<!-- spacing-samples:start -->'
END = '<!-- spacing-samples:end -->'


def excerpt(page, opening, template_id=None, tag="section"):
    html = (ROOT / (page + '.html')).read_text()
    start = html.index(opening)
    closing = f'</{tag}>'
    end = html.index(closing, start) + len(closing)
    sample = html[start:end]
    if '<script' in sample or sample.count(f'<{tag} ') != 1:
        raise ValueError(f'Expected a single static {tag} in {page}.html')
    template_id = template_id or f"spacing-sample-{page}"
    return f'<template id="{template_id}">\n{sample}\n</template>'


def main():
    samples = [
        excerpt('index', '<section class="work-group featured-works"'),
        excerpt('index', '<a class="project-card" href="tate.html"', 'type-card-tate', tag='a'),
        excerpt('tate', '<section class="case-introduction"'),
        excerpt('index', '<section class="logo-wall"', 'logo-wall-sample'),
    ]
    source = GUIDE.read_text()
    start = source.index(START) + len(START)
    end = source.index(END, start)
    updated = source[:start] + '\n' + '\n'.join(samples) + '\n' + source[end:]
    if source != updated:
        if '--check' in sys.argv:
            raise SystemExit('Refresh design system samples with python3 scripts/sync-spacing-samples.py')
        GUIDE.write_text(updated)
    print('Design system samples match index.html and tate.html.')


if __name__ == '__main__':
    main()
