"""Import the private PDF once or change the password of the complete web edition."""
from getpass import getpass
from hashlib import pbkdf2_hmac
from io import BytesIO
import json
from pathlib import Path
import secrets
import sys

import pdfplumber
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def reading_copy(pdf):
    """Reflow this edition's text, preserving its section and paragraph breaks."""
    blocks = []
    with pdfplumber.open(BytesIO(pdf)) as document:
        for page in document.pages:
            previous = None
            for line in page.extract_text_lines(x_tolerance=4):
                text = line['text']
                size = round(line['chars'][0]['size'])
                if page.page_number == 1:
                    kind = 'title' if size == 34 else 'meta'
                elif size == 19:
                    kind = 'heading'
                elif size == 14:
                    kind = 'quote'
                elif size < 10:
                    kind = 'meta'
                else:
                    kind = 'body'
                if kind == 'body' and previous and line['top'] - previous < 24:
                    blocks[-1][1] += text
                else:
                    blocks.append([kind, text])
                previous = line['top']
    if sum(kind == 'heading' for kind, _ in blocks) != 8:
        sys.exit('Unexpected PDF layout. Check the reading copy before publishing.')
    return json.dumps(blocks, ensure_ascii=False).encode()


def open_copy(data, password):
    key = pbkdf2_hmac('sha256', password.encode(), data[:16], 600_000, dklen=32)
    return AESGCM(key).decrypt(data[16:28], data[28:], None)


def seal(contents, password):
    # File format: random salt (16), nonce (12), authenticated ciphertext and tag.
    salt, nonce = secrets.token_bytes(16), secrets.token_bytes(12)
    key = pbkdf2_hmac('sha256', password.encode(), salt, 600_000, dklen=32)
    return salt + nonce + AESGCM(key).encrypt(nonce, contents, None)


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    target = root / 'assets/review-24.enc'
    if target.exists():
        # Later edits may only exist in the encrypted web edition.
        from cryptography.exceptions import InvalidTag
        try:
            contents = open_copy(target.read_bytes(), getpass('Current viewing password: '))
        except InvalidTag:
            sys.exit('Could not unlock the existing edition. No changes made.')
    elif len(sys.argv) == 2:
        source = Path(sys.argv[1]).resolve()
        if root in source.parents:
            sys.exit('Keep the original PDF outside the website directory.')
        pdf = source.read_bytes()
        if not pdf.startswith(b'%PDF-'):
            sys.exit('Expected a PDF.')
        contents = reading_copy(pdf)
    else:
        sys.exit('Initial import: python3 scripts/lock-review.py /path/to/private.pdf')
    password = getpass('New viewing password: ')
    if not password or password != getpass('Confirm password: '):
        sys.exit('Empty or mismatched passwords.')
    new_file = target.with_suffix('.enc.tmp')
    new_file.write_bytes(seal(contents, password))
    new_file.replace(target)
