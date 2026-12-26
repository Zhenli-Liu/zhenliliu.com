"""Export only tracked public site files into dist/ for Cloudflare Pages."""
from pathlib import Path
import re
from shutil import copyfile
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist'
PUBLIC = (
    '_headers', 'assets/review-24.enc', 'assets/MiSans-license.pdf', 'assets/MiSans-notice.txt',
    '*.html', '*.css', '*.js', 'patterns/case-study-layout.json',
    'assets/*.ttf', 'assets/*.svg', 'assets/*.png', 'assets/*.webp',
    'assets/*.gif', 'assets/*OFL.txt', 'assets/figma/*',
    'assets/aeffect/*.webp', 'assets/portfolio-journal/*', 'assets/video/*.mp4', 'assets/video/*.png',
    'assets/ninebot/practices.html', 'assets/ninebot/reader.css',
    'assets/ninebot/ninebot-theme.css', 'assets/ninebot/dclogo.svg',
    'assets/ninebot/fonts/*.woff', 'assets/ninebot/images/covers/*.webp',
    'assets/ninebot/images/reviewed/*.jpeg', 'assets/ninebot/images/reviewed/*.webp',
    'assets/ninebot/images/design-lab-highlights.jpg', 'assets/ninebot/studies/*.svg',
)


def public_file(path):
    return (not any(part.startswith('.') for part in path.parts)
            and any(len(path.parts) == pattern.count('/') + 1 and path.match(pattern)
                    for pattern in PUBLIC))


def optimise_aeffect(page):
    """Keep shared sources editable and assemble the first screen at publish time."""
    html = page.read_text(encoding='utf-8')

    def stylesheet(match):
        name = match.group(1)
        if name in ('site-footer.css', 'site-search.css'):
            link = match.group()
            return (link[:-1] + ' media="print" onload="this.media=\'all\'">'
                    f'<noscript>{link}</noscript>')
        # All these files live beside the HTML, so relative asset URLs still work.
        css = (page.parent / name).read_text(encoding='utf-8')
        if '</style' in css.lower() or '@import' in css.lower():
            raise ValueError(f'Cannot inline {name}')
        return f'<style>\n{css}\n</style>'

    html = re.sub(r'<link rel="stylesheet" href="([\w-]+\.css)(?:\?[^"]*)?">',
                  stylesheet, html)

    # Translate the initial view as soon as the markup is parsed, even on a
    # slow connection. Preserve the dependency of script.js on site-navigation.
    scripts = []
    for name in ('site-navigation.js', 'script.js'):
        tag = rf'<script defer src="{re.escape(name)}(?:\?[^"]*)?"></script>'
        html, count = re.subn(tag, '', html)
        js = (page.parent / name).read_text(encoding='utf-8')
        if count != 1 or '</script' in js.lower():
            raise ValueError(f'Cannot inline {name}')
        scripts.append(f'<script>\n{js}\n</script>')
    html = html.replace('</body>', ''.join(scripts) + '</body>', 1)
    page.write_text(html, encoding='utf-8')


def main():
    tracked = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT)
    files = {Path(name) for name in tracked.decode().split('\0') if name}
    files = {p for p in files if public_file(p)}
    if Path('index.html') not in files:
        sys.exit('Missing index.html')
    subprocess.run([sys.executable, 'scripts/sync-search.py', '--check'], cwd=ROOT, check=True)
    if OUT.is_symlink() or (OUT.exists() and any(OUT.iterdir())):
        sys.exit('Use a fresh checkout or move the existing dist/ aside before building.')
    for path in sorted(files):
        source = ROOT / path
        if source.resolve() != source or source.stat().st_size > 25 * 1024 * 1024:
            sys.exit(f'Unexpected symlink or oversized asset: {path}')
        target = OUT / path
        target.parent.mkdir(parents=True, exist_ok=True)
        copyfile(source, target)
    optimise_aeffect(OUT / 'aeffect.html')
    print(f'Exported {len(files)} files to dist/')


if __name__ == '__main__':
    main()
