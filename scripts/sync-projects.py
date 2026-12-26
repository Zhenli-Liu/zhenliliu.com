"""Render public metadata into static pages without reformatting authored content."""
from html import escape
import re
import sys

from site_content import ROOT, load


def update(source, pattern, render, expected=1):
    result, count = re.subn(pattern, render, source, flags=re.S)
    if count != expected:
        raise ValueError(f'Expected {expected} matches for {pattern}, found {count}')
    return result


def pair(label):
    return [escape(label[lang]).replace('\xa0', '&nbsp;') for lang in ('en', 'zh')]


def translated(label):
    en, zh = pair(label)
    return f'data-en="{en}" data-zh="{zh}">{en}'


def guide_text(tag, label):
    en, zh = pair(label)
    return f'<{tag} data-en="{en}">{zh}</{tag}>'


def project_card(card, item):
    title = item['card_title']
    caption = f'<h3 {translated(title)}</h3><time>{item["year"]}</time>'
    card = update(card, r'<h3 [^>]*>[^<]*</h3><time>[^<]*</time>', lambda _: caption)
    # ASCII covers and decorative images keep their existing accessibility treatment.
    if re.search(r'<img [^>]*alt="[^"]+"', card):
        card = update(card, r'(<img [^>]*alt=")[^"]+"', lambda m: m[1] + pair(title)[0] + '"')
    return card


def experience(block, item):
    period = item['period']
    summary = (f'<span class="date" data-en="{period}" data-zh="{period}">{period}</span>'
               f'<span class="role"><span {translated(item["title"])}</span>'
               f'<small {translated(item["subtitle"])}</small></span>')
    block = update(block, r'<span class="date"[^>]*>.*?</small></span>', lambda _: summary)
    if 'project' in item:
        return update(block, r'<a href="[\w-]+\.html">', lambda _: f'<a href="{item["project"]}.html">')
    return block


def guide_examples(guide, projects, experiences):
    # The cover examples keep their own images and layout.
    for key in ('segway', 'volvo', 'iasdr'):
        en, zh = pair(projects[key]['card_title'])
        guide = update(guide, rf'(<div data-cover-project="{key}"><img [^>]*alt=")[^"]*("[^>]*>)<h3 [^>]*>[^<]*</h3>',
                       lambda m: m[1] + en + m[2] + f'<h3 data-en="{en}">{zh}</h3>')
    title = projects['tate']['card_title']
    en, zh = pair(title)
    guide = update(guide, r'<span data-project-label="tate" [^>]*>[^<]*</span><small>[^<]*</small>',
                   lambda _: f'<span data-project-label="tate" data-en="{en}">{zh}</span>'
                             f'<small>{projects["tate"]["year"]}</small>', 2)

    for key, count in [('segway', 1), ('volvo', 2)]:
        item = experiences[key]
        labels = guide_text('span', item['title']) + guide_text('small', item['subtitle'])
        guide = update(guide, rf'(<summary data-experience="{key}">\s*)<span class="date"[^>]*>[^<]*</span>'
                       r'(\s*<span class="role">).*?</small></span>',
                       lambda m: m[1] + f'<span class="date">{item["period"]}</span>' + m[2] + labels + '</span>',
                       count)
        guide = update(guide, rf'(<summary data-experience="{key}">(?:(?!</details>).)*?<a href=")[\w-]+\.html"',
                       lambda m: m[1] + item['project'] + '.html"', count)
    item = experiences['volvo']
    return update(guide, r'(<span data-experience-card="volvo">).*?</small></span>',
                  lambda m: m[1] + f'<small>{item["period"]}</small>' + guide_text('span', item['title'])
                  + guide_text('small', item['subtitle']) + '</span>')


def render(root=ROOT):
    projects, experiences, chapters, topics = load(root)
    pages = {name: (root / f'{name}.html').read_text(encoding='utf-8')
             for name in ['index', 'about', 'design-system', *projects]}
    for key, item in projects.items():
        pages['index'] = update(pages['index'], rf'<a class="project-card" href="{key}\.html".*?</a>',
                                lambda m: project_card(m[0], item))
        if 'role' in item:
            pages[key] = update(pages[key], r'(<strong data-en="My role[^<]+</strong>\s*'
                                r'<span (?:data-project-role="[^"]+" )?)data-en="[^"]*" data-zh="[^"]*">[^<]*</span>',
                                lambda m: m[1] + translated(item['role']) + '</span>')
    for key, item in experiences.items():
        pages['about'] = update(pages['about'], rf'<details id="experience-{key}">.*?</details>',
                                lambda m: experience(m[0], item))
    pages['design-system'] = guide_examples(pages['design-system'], projects, experiences)
    print(f'{len(projects)} projects, {len(experiences)} experiences, {len(chapters)} chapters, '
          f'{len(topics)} topics verified.')
    return pages


if __name__ == '__main__':
    for name, result in render().items():
        path = ROOT / f'{name}.html'
        if result != path.read_text(encoding='utf-8'):
            if '--check' in sys.argv:
                raise SystemExit(f'Stale metadata in {path.name}. Run python3 scripts/sync-site.py')
            path.write_text(result, encoding='utf-8')
