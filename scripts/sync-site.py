"""Refresh derived site files in dependency order, or verify without writing."""
import argparse
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
# The documentation embeds page samples. Search reads the finished pages.
STEPS = (
    "sync-site-header.py",
    "sync-projects.py",
    "sync-case-study-spec.py",
    "sync-spacing-samples.py",
    "sync-search.py",
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Report stale files without writing")
    check = parser.parse_args().check
    subprocess.run([sys.executable, str(ROOT / "scripts/audit-design.py"), "--check"], cwd=ROOT, check=True)
    for step in STEPS:
        command = [sys.executable, str(ROOT / "scripts" / step)]
        if check:
            command.append("--check")
        if subprocess.run(command, cwd=ROOT).returncode:
            raise SystemExit(f"{step} failed. Check the source files and run python3 scripts/sync-site.py")


if __name__ == "__main__":
    main()
