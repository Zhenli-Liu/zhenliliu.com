"""Build a bilingual search catalogue from public labels only. Run after editing pages."""
from html import unescape
from pathlib import Path
import re
import json
import sys

from site_content import load

ROOT = Path(__file__).resolve().parents[1]
entries = []
pages = {}


def page(name):
    if name not in pages:
        pages[name] = (ROOT / (name + '.html')).read_text()
    return pages[name]


def add(group, target, en, zh, tags='', context=''):
    name, _, anchor = target.partition('#')
    if anchor and group != 'token' and f'id="{anchor}"' not in page(name):
        raise ValueError(f'Missing search destination: {target}')
    entries.append([group, target, unescape(en), unescape(zh), unescape(tags), context])


def labels(markup):
    return [re.search(f'data-{lang}="([^"]+)"', markup)[1] for lang in ('en', 'zh')]


add('page', 'index#works', 'Selected Works', '精选作品', 'portfolio projects 作品集 案例 项目')
add('page', 'about#work-experience', 'Work Experience', '工作经历', 'resume cv 履历 简历 实习')
add('page', 'design-system#overview', 'Design System', '设计系统', 'overview 概览 documentation 文档')
add('page', 'about', 'About Zhenli', '关于我', '刘 Zhenli Liu designerly researcher 个人介绍')
add('page', 'interest', 'Interests', '兴趣', 'art hobbies 创作 爱好')
add('page', 'about#education', 'Education', '教育背景', 'school university 学历')

# Index public metadata and named sources only. Never crawl body text or reader assets.
projects, experiences, chapters, topics = load()
topic_terms = {}
for topic in topics.values():
    kind = 'research method 研究方法' if topic['kind'] == 'method' else 'reflection 反思 个人思考'
    label = topic['label']
    for target in topic['sources']:
        topic_terms.setdefault(target, []).extend([kind, label['en'], label['zh']])

for name, project in projects.items():
    brand = project['context']
    aliases = project.get('aliases', [])
    title = project['card_title']
    tags = [brand, *aliases, *project['search_terms'], str(project['year'])]
    if 'role' in project:
        tags.extend(project['role'].values())
    add('project', name, title['en'], title['zh'], ' '.join(tags), brand)
    for target, chapter in chapters.items():
        key, anchor = target.split('#')
        if key != name:
            continue
        keywords = [*aliases, project['chapter_terms'].get(anchor, ''), *topic_terms.get(target, [])]
        tags = ' '.join(dict.fromkeys(filter(None, keywords)))
        add('chapter', target, chapter['en'], chapter['zh'], tags, brand)

practice_tags = {
    'aesthetics': 'aesthetic preference 家访 interviews 用户访谈',
    'mwe': 'workshop co-creation 工作坊 共创',
    'concept': 'concept validation testing 概念测试',
    'design-matrix': 'design matrix 用户矩阵',
    'supermatrix': 'knowledge platform 知识库',
    'ai': '人工智能 AI platform 设计平台 interviews 访谈 设计中心 工作流 物料地图 交付物 上下游 自动化 workflow map handoffs automation',
    'poster': '海报 原型 poster prototype service design 服务设计',
}
for key, tags in practice_tags.items():
    cover = re.search(f'<button id="practice-{key}".*?</button>', page('segway'))[0]
    add('practice', 'segway#practice-' + key, *labels(cover), '九号 ' + tags, 'Segway-Ninebot')

for key, item in experiences.items():
    default = item['subtitle'] if item['kind'] == 'work' else item['title']
    label = item.get('search_label', default)
    tags = [*item['search_terms'], item['period'], *item['title'].values(), *item['subtitle'].values()]
    if 'project' in item:
        project = projects[item['project']]
        tags.extend([project['context'], *project.get('aliases', [])])
    add('experience', 'about#experience-' + key, label['en'], label['zh'], ' '.join(dict.fromkeys(tags)))

interest_tags = {
    'why-we-design': 'Medium essay writing 文章 随笔 人工智能',
    'ascii-art': 'animal animation video 动物 春节 视频 动画',
}
for key, caption in re.findall(r'<figure id="([^"]+)"[^>]*>.*?<h2 ([^>]+)>', page('interest'), re.S):
    add('interest', 'interest#' + key, *labels(caption), interest_tags.get(key, ''))

docs = page('design-system')
sidebar = re.search(r'<aside class="docs-sidebar">.*?</aside>', docs, re.S)[0]
for key, en, zh in re.findall(r'<a href="#([^"]+)"><span data-en="([^"]+)">([^<]+)', sidebar):
    element = re.search(f'<[^>]+ id="{key}"[^>]*>', docs)[0]
    keywords = re.search(r'data-keywords="([^"]+)"', element)
    tags = keywords[1] if keywords else ''
    if key.startswith('brand-') and key != 'brand-motion':
        tags = tags.replace('Halo Silk ', '')
    if key == 'brand-mark':
        tags += ' logo 标志 字标 句点 wordmark full stop'
    if key != 'overview':
        add('docs', 'design-system#' + key, en, zh, tags)
for key, en, zh, tags in [
    ('chinese-wrapping', 'Chinese line breaks', '中文换行', 'Typography 字体 排版 标点 断行 行首 行尾 中文正文 栏宽 text-wrap line-break punctuation'),
    ('case-page-layout', 'Case study layout', '案例页布局', 'Tate Date'),
    ('halo-playground', 'Halo playground', '光环实验区', 'motion animation silk 动效 动画'),
    ('gallery-motion', 'The homepage gallery', '首页画廊', 'motion 动效 scroll zoom hover 入场 悬停 放大'),
    ('motion-guidance', 'Reduced motion', '减少动态效果', '动画 accessibility 动效'),
    ('accordion-motion', 'Accordion transitions', '折叠面板动效', 'motion'),
    ('header-motion', 'Header transitions', '导航栏过渡', 'motion 动效'),
]:
    add('docs', 'design-system#' + key, en, zh, tags)
for key, content in re.findall(r'<(?:button|tr) [^>]*data-(?:copy|role-font)="--([\w-]+)"[^>]*>(.*?)</(?:button|tr)>', docs, re.S):
    text = re.sub('<[^>]+>', ' ', content).replace('--' + key, '')
    tags = ' '.join(re.findall('data-en="([^"]+)"', content)) + ' ' + ' '.join(text.split())
    add('token', 'design-system#' + key, '--' + key, '', tags.strip())

output = '// Generated by scripts/sync-search.py\nconst portfolioSearchIndex = [\n'
output += ''.join('  ' + json.dumps(item, ensure_ascii=False) + ',\n' for item in entries) + ']\n'
path = ROOT / 'search-index.js'
if '--check' in sys.argv:
    if path.read_text() != output:
        raise SystemExit('Run python3 scripts/sync-search.py to refresh search-index.js')
else:
    path.write_text(output)
print(f'{len(entries)} search destinations verified.')
