"""Refresh the two portfolio excerpts embedded in the spacing guide."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
GUIDE = ROOT / 'design-system.html'
START = '<!-- spacing-samples:start -->'
END = '<!-- spacing-samples:end -->'


def excerpt(page, opening):
    html = (ROOT / (page + '.html')).read_text()
    start = html.index(opening)
    end = html.index('</section>', start) + len('</section>')
    sample = html[start:end]
    if '<script' in sample or sample.count('<section') != 1:
        raise ValueError(f'Expected a single static section in {page}.html')
    return f'<template id="spacing-sample-{page}">\n{sample}\n</template>'


def main():
    samples = [
        excerpt('index', '<section class="work-group featured-works"'),
        excerpt('tate', '<section class="case-introduction"'),
    ]
    source = GUIDE.read_text()
    start = source.index(START) + len(START)
    end = source.index(END, start)
    updated = source[:start] + '\n' + '\n'.join(samples) + '\n' + source[end:]
    if source != updated:
        if '--check' in sys.argv:
            raise SystemExit('Refresh spacing samples with python3 scripts/sync-spacing-samples.py')
        GUIDE.write_text(updated)
    print('Spacing samples match index.html and tate.html.')


if __name__ == '__main__':
    main()
