"""Validated public metadata. Page order and chapter names follow the published HTML."""
from html import unescape
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


def unique(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f'Duplicate key: {key}')
        result[key] = value
    return result


def read(path):
    return json.loads(path.read_text(encoding='utf-8'), object_pairs_hook=unique)


def check(ok, where):
    if not ok:
        raise ValueError(f'Invalid or missing content: {where}')


def plain(value):
    # Translated data attributes may be rendered as HTML. Accept literal text only.
    return (isinstance(value, str) and value.strip() and '<' not in value
            and unescape(value) == value)


def fields(item, where, required, optional=()):
    check(isinstance(item, dict) and set(required) <= item.keys()
          and item.keys() <= set(required) | set(optional), where)


def bilingual(value, where):
    fields(value, where, ('en', 'zh'))
    for lang in ('en', 'zh'):
        check(plain(value[lang]), f'{where}.{lang}')


def terms(item, where):
    values = item['search_terms']
    check(isinstance(values, list) and values and all(map(plain, values)), where + '.search_terms')


def load(root=ROOT):
    content = root / 'content'
    home = (root / 'index.html').read_text(encoding='utf-8')
    cards = re.findall(r'<a class="project-card" href="([^"]+)"', home)
    files = {path.stem: path for path in (content / 'projects').glob('*.json')}
    check(files and sorted(cards) == sorted(name + '.html' for name in files),
          'each homepage card needs exactly one project JSON and vice versa')
    projects, chapters = {}, {}
    for card in cards:
        name = card[:-5]
        check(re.fullmatch(r'[a-z0-9-]+', name), name)
        item = projects[name] = read(files[name])
        fields(item, name, ('context', 'year', 'card_title', 'search_terms', 'chapter_terms'), ('role', 'aliases'))
        aliases = item.get('aliases', [])
        check(isinstance(aliases, list) and all(map(plain, aliases)), name + '.aliases')
        check(plain(item['context']), name + '.context')
        check(type(item['year']) is int and 1000 <= item['year'] <= 9999, name + '.year')
        bilingual(item['card_title'], name + '.card_title')
        terms(item, name)
        page = (root / card).read_text(encoding='utf-8')
        check(('role' in item) == ('<strong data-en="My role' in page), name + '.role')
        if 'role' in item:
            bilingual(item['role'], name + '.role')
        toc = re.search(r'<nav class="toc".*?</nav>', page, re.S)
        check(toc, name + ' chapter menu')
        links = re.findall(r'<a href="#([^"]+)"(.*?)</a>', toc[0], re.S)
        check(links, name + ' chapter links')
        for anchor, markup in links:
            target = name + '#' + anchor
            check(target not in chapters and page.count(f'id="{anchor}"') == 1, target)
            titles = dict(re.findall(r'data-(en|zh)="([^"]+)"', markup))
            check(titles.keys() == {'en', 'zh'}, target + ' translations')
            chapters[target] = titles
        tags = item['chapter_terms']
        check(isinstance(tags, dict), name + '.chapter_terms')
        for anchor, value in tags.items():
            check(name + '#' + anchor in chapters and plain(value), name + '#' + anchor)

    experiences = read(content / 'experiences.json')
    about = (root / 'about.html').read_text(encoding='utf-8')
    check(isinstance(experiences, dict) and experiences, 'experiences')
    check(sorted(experiences) == sorted(re.findall(r'<details id="experience-([^"]+)">', about)),
          'About experience IDs')
    for key, item in experiences.items():
        fields(item, key, ('kind', 'period', 'title', 'subtitle', 'search_terms'), ('project', 'search_label'))
        check(re.fullmatch(r'[a-z0-9-]+', key) and item['kind'] in ('work', 'education'), key)
        section = 'work-experience' if item['kind'] == 'work' else 'education'
        block = re.search(f'<section class="experience[^"]*" id="{section}">.*?</section>', about, re.S)
        check(block and f'id="experience-{key}"' in block[0], key + '.kind')
        period = item['period']
        check(isinstance(period, str) and re.fullmatch(r'[0-9]{4}(-[0-9]{4})?', period)
              and period[:4] <= period[-4:], key + '.period')
        for field in ('title', 'subtitle', 'search_label'):
            if field in item:
                bilingual(item[field], key + '.' + field)
        terms(item, key)
        links = re.findall(r'<a href="[\w-]+\.html">',
                           re.search(f'<details id="experience-{key}">.*?</details>', block[0], re.S)[0])
        check(len(links) == int('project' in item), key + ' project link')
        if 'project' in item:
            check(isinstance(item['project'], str) and item['project'] in projects, key + '.project')

    topics = read(content / 'topics.json')
    check(isinstance(topics, dict) and topics, 'topics')
    for key, topic in topics.items():
        fields(topic, key, ('kind', 'label', 'sources'))
        check(re.fullmatch(r'[a-z0-9-]+', key) and topic['kind'] in ('method', 'reflection'), key)
        bilingual(topic['label'], key + '.label')
        sources = topic['sources']
        check(isinstance(sources, list) and sources and all(map(plain, sources))
              and len(set(sources)) == len(sources), key + '.sources')
        for target in sources:
            check(target in chapters, key + ' → ' + target)
    return projects, experiences, chapters, topics
