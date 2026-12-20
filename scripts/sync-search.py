"""Build a bilingual search catalogue from public labels only. Run after editing pages."""
from html import unescape
from pathlib import Path
import re
import json
import sys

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

# Only index the project card, table of contents and seven cover captions.
# No reader content, attachments, prompts, transcripts or image paths.
projects = {
    'segway': ('Segway-Ninebot', '九号 赛格威 出行 mobility design research 设计研究 AI workshop 工作坊'),
    'volvo': ('Volvo Cars', '沃尔沃 汽车 出行 mobility HMI user research 用户研究 UX 设计研究 design research'),
    'iasdr': ('IASDR', 'HMI 车机 汽车 出行 mobility paper 论文 academic design research 设计研究'),
    'portfolio-journal': ('Design journal', 'AI 人机协作 设计手记 个人网站 作品集 升级 改版 方法论 品牌 human AI collaboration portfolio redesign website branding'),
    'aeffect': ('ÆFFECT', 'aeffect 书籍 出版 平面设计 editorial publishing print book graphic design CSM'),
    'tate': ('Tate Date', '泰特 美术馆 艺术 art museum culture dating Hinge UX service design 服务设计 用户研究 user research'),
    'isdin': ('ISDIN', '怡思丁 防晒 网球 可持续 sunscreen sustainability tennis service design 服务设计'),
    'boeing': ('Boeing', '波音 航空 宠物 托运 aviation pets flight travel service design 服务设计'),
    'bosch': ('Bosch', '博世 工人 数字化 职业发展 user research 用户研究 UX design research 设计研究'),
}
chapter_tags = {
    'portfolio-journal#architecture': '设计系统架构 设计基础 组件 页面布局 章节导航 项目卡片 AI 人机协作 从零开始 design system architecture foundations components page patterns co-design',
    'portfolio-journal#pilot': '实验 模板 案例 设计系统 四个项目 Figma 问题定义 templates case studies',
    'portfolio-journal#directions': '首页 原型 homepage prototypes',
    'portfolio-journal#motion': 'Silk orbit 圆盘 动效 设计原则 品牌 符号 branding',
    'portfolio-journal#type-check': 'typography 双语 字号 排版 缓存',
    'portfolio-journal#shared-rules': '设计系统 栅格 design system grid Tate Date',
    'portfolio-journal#tokens': 'design tokens spacing 间距 设计变量 Tate Date',
    'portfolio-journal#documentation': 'documentation typography 规范 字体 文档 design system',
    'portfolio-journal#identity': 'brand identity branding 标识 品牌设计 品牌理念 光晕 brand concept Quiet Radicalism',
    'segway#starting-point': 'interviews 用户访谈 审美偏好',
    'segway#beyond': 'workshop 工作坊 共创 co-creation',
    'segway#design-context': 'knowledge platform information architecture 知识平台 信息架构',
    'segway#ai-platform': 'AI 人工智能 访谈 interviews service design 服务设计',
    'volvo#chapter-3': 'HMI usability testing 可用性测试 XC70 AR-HUD EX30',
    'volvo#chapter-4': 'prototype 原型',
    'iasdr#chapter-2': 'HMI 用户研究 user research',
    'tate#chapter-1': 'interviews 用户访谈 用户研究 user research',
    'tate#chapter-3': 'interaction 交互 参观路线 visitor journey',
    'bosch#chapter-3': 'testing 测试',
}
for name, (brand, tags) in projects.items():
    card = re.search(f'<a class="project-card" href="{name}.html".*?<h3 ([^>]+)>', page('index'), re.S)
    add('project', name, *labels(card[1]), brand + ' ' + tags, brand)
    toc = re.search(r'<nav class="toc".*?</nav>', page(name), re.S)[0]
    for anchor, title in re.findall(r'<a href="#([^"]+)"(.*?)</a>', toc, re.S):
        target = name + '#' + anchor
        add('chapter', target, *labels(title), chapter_tags.get(target, ''), brand)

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

for org, en, zh, tags in [
    ('segway', 'Segway-Ninebot Design Lab', 'Segway-Ninebot 设计实验室', '九号 设计研究员 design researcher AI'),
    ('volvo', 'Volvo Cars, APAC', 'Volvo Cars 亚太设计中心', '沃尔沃 UX researcher 用户体验研究员'),
    ('tate', 'Tate, London', '泰特美术馆', 'Tate UX strategy 体验策略'),
    ('boeing', 'Boeing', '波音', 'Boeing product service designer 产品 服务设计'),
    ('csm', 'Central Saint Martins', '中央圣马丁艺术与设计学院', 'UAL CSM MA innovation management 创新管理'),
    ('tongji', 'Tongji University', '同济大学', 'industrial design 工业设计'),
]:
    add('experience', 'about#experience-' + org, en, zh, tags)
for key, caption in re.findall(r'<figure id="([^"]+)"[^>]*>.*?<h2 ([^>]+)>', page('interest'), re.S):
    tags = 'animal animation video 动物 春节 视频 动画' if key == 'ascii-art' else ''
    add('interest', 'interest#' + key, *labels(caption), tags)

docs = page('design-system')
sidebar = re.search(r'<aside class="docs-sidebar">.*?</aside>', docs, re.S)[0]
for key, en, zh in re.findall(r'<a href="#([^"]+)"><span data-en="([^"]+)">([^<]+)', sidebar):
    element = re.search(f'<[^>]+ id="{key}"[^>]*>', docs)[0]
    keywords = re.search(r'data-keywords="([^"]+)"', element)
    tags = keywords[1] if keywords else ''
    if key.startswith('brand-') and key != 'brand-motion':
        tags = tags.replace('Halo Silk ', '')
    if key == 'brand-mark':
        tags += ' logo 标志'
    if key != 'overview':
        add('docs', 'design-system#' + key, en, zh, tags)
for key, en, zh, tags in [
    ('case-page-layout', 'Case study layout', '案例页布局', 'Tate Date'),
    ('halo-playground', 'Halo playground', '光环实验区', 'motion animation silk 动效 动画'),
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
