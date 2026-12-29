#!/usr/bin/env python3
"""Keep the package-root entry point pointed at the canonical VoltLab site."""
from pathlib import Path

BASE = Path(__file__).resolve().parent
REDIRECT_PAGE = '''<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url=voltlab/index.html">
  <title>TSmartLabs — doorsturen</title>
  <script>window.location.replace('voltlab/index.html');</script>
</head>
<body>
  <p>Je wordt doorgestuurd naar het TSmartLabs-dashboard.</p>
  <p><a href="voltlab/index.html">Open het dashboard</a></p>
</body>
</html>
'''


def main():
    out = BASE / 'index.html'
    if not out.exists() or out.read_text(encoding='utf-8') != REDIRECT_PAGE:
        out.write_text(REDIRECT_PAGE, encoding='utf-8')
    print('Hoofdingang verwijst naar voltlab/index.html')


if __name__ == '__main__':
    main()
