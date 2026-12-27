"""index.html 안의 게임 스크립트가 문법 오류 없이 읽히는지 확인해요.

사용법:  pip install esprima   (처음 한 번)
         python tools/check_syntax.py            (index.html 확인)
         python tools/check_syntax.py 다른파일.html
"""
import re
import sys

import esprima

path = sys.argv[1] if len(sys.argv) > 1 else "index.html"
html = open(path, encoding="utf-8").read()
scripts = [s for s in re.findall(r"<script>(.*?)</script>", html, re.S) if s.strip()]
if not scripts:
    sys.exit("스크립트를 찾지 못했어요: " + path)
for i, code in enumerate(scripts, 1):
    try:
        esprima.parseScript(code)
    except Exception as err:  # noqa: BLE001
        sys.exit(f"스크립트 {i}번에서 문법 오류: {err}")
print(f"문법 확인 통과 ({len(scripts)}개 스크립트, {len(html)//1024} KB)")
