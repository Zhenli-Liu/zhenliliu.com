"""Export only tracked public site files into dist/ for Cloudflare Pages."""
from pathlib import Path
from shutil import copyfile
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist'
PUBLIC = (
    '_headers', 'assets/MiSans-license.pdf', 'assets/MiSans-notice.txt',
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
    print(f'Exported {len(files)} files to dist/')


if __name__ == '__main__':
    main()
