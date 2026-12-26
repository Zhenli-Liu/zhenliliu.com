"""Exercise content changes in a disposable copy. No production files are written."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

from site_content import ROOT, load


class ContentTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        for directory in ('content', 'scripts'):
            shutil.copytree(ROOT / directory, self.root / directory, ignore=shutil.ignore_patterns('__pycache__'))
        for path in ROOT.glob('*.html'):
            shutil.copyfile(path, self.root / path.name)
        shutil.copyfile(ROOT / 'search-index.js', self.root / 'search-index.js')

    def edit(self, name, change):
        file = self.root / 'content' / (name + '.json')
        data = json.loads(file.read_text())
        change(data)
        file.write_text(json.dumps(data))

    def run_step(self, name, *args):
        return subprocess.run([sys.executable, f'scripts/sync-{name}.py', *args],
                              cwd=self.root, capture_output=True, text=True)

    def index(self):
        js = (self.root / 'search-index.js').read_text()
        rows = json.loads(js.split(' = ', 1)[1].replace(',\n]', '\n]'))
        return {row[1]: row for row in rows}

    def test_sync(self):
        before = self.index()
        self.edit('projects/volvo', lambda d: d.update(
            card_title={'en': 'R&D "test"', 'zh': '测试卡片'}, year=2030,
            role={'en': 'Case role', 'zh': '测试署名'}))
        self.edit('experiences', lambda d: d['volvo'].update(
            title={'en': 'Work role', 'zh': '测试职位'}, period='2029-2030'))
        self.assertNotEqual(self.run_step('projects', '--check').returncode, 0)
        self.assertNotIn('测试卡片', (self.root / 'index.html').read_text())
        for args in ((), ('--check',)):
            for step in ('projects', 'spacing-samples', 'search'):
                result = self.run_step(step, *args)
                self.assertEqual(result.returncode, 0, result.stderr)
        home = (self.root / 'index.html').read_text()
        self.assertIn('R&amp;D &quot;test&quot;', home)
        self.assertIn('测试卡片', home)
        self.assertIn('<time>2030</time>', home)
        self.assertIn('测试署名', (self.root / 'volvo.html').read_text())
        self.assertIn('测试职位', (self.root / 'about.html').read_text())
        guide = (self.root / 'design-system.html').read_text()
        self.assertIn('测试卡片', guide)
        self.assertIn('测试职位', guide)
        after = self.index()
        self.assertEqual(before.keys(), after.keys())
        self.assertEqual(after['volvo'][2:4], ['R&D "test"', '测试卡片'])
        self.assertIn('测试署名', after['volvo'][4])
        self.assertIn('测试职位', after['about#experience-volvo'][4])
        self.assertEqual(before['tate'], after['tate'])

    def test_topic_destinations(self):
        rows = self.index()
        for term in ('可用性测试', 'usability testing'):
            self.assertEqual({key for key, row in rows.items()
                              if row[0] == 'chapter' and term in row[4].lower()},
                             {'volvo#chapter-3', 'bosch#chapter-3'})
        self.assertIn('沃尔沃', rows['volvo#chapter-3'][4])
        self.assertIn('研究员的角色', rows['segway#next'][4])

    def test_invalid_metadata(self):
        for file, change, error in [
            ('projects/tate', lambda d: d['card_title'].pop('zh'), 'card_title'),
            ('projects/tate', lambda d: d['role'].update(en='<em>'), 'role.en'),
            ('projects/tate', lambda d: d.update(year=True), 'year'),
            ('projects/tate', lambda d: d['chapter_terms'].update(missing='test'), 'tate#missing'),
            ('experiences', lambda d: d['csm'].update(period='2025-2023'), 'period'),
            ('experiences', lambda d: d['volvo'].update(project='missing'), 'project'),
            ('topics', lambda d: d['interviews'].update(sources=['about#education']), 'about#education'),
            ('topics', lambda d: d['interviews'].update(sources=['tate#chapter-1'] * 2), 'sources'),
        ]:
            with self.subTest(file=file, error=error):
                self.edit(file, change)
                with self.assertRaisesRegex(ValueError, error):
                    load(self.root)
                name = Path('content') / (file + '.json')
                shutil.copyfile(ROOT / name, self.root / name)


if __name__ == '__main__':
    unittest.main()
