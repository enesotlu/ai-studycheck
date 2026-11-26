"""Build a single, shareable HTML file of AI StudyCheck.

All CSS and JavaScript are put inside one file, so it can be sent on
WhatsApp or e-mail and opened with a double-click (no unzipping).

Run:  python build_single_file.py
Out:  dist/AI_StudyCheck.html
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent
html = (ROOT / "index.html").read_text(encoding="utf-8")

css = (ROOT / "css" / "style.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="css/style.css">', "<style>\n" + css + "\n</style>")


def inline_script(match):
    src = match.group(1)
    code = (ROOT / src).read_text(encoding="utf-8")
    code = code.replace("</script", "<\\/script")  # never close the tag early
    return "<script>\n/* " + src + " */\n" + code + "\n</script>"


html, n = re.subn(r'<script src="(js/[\w.]+)"></script>', inline_script, html)
assert n == 4, f"expected 4 scripts, inlined {n}"
assert 'href="css/' not in html and 'src="js/' not in html

out = ROOT / "dist" / "AI_StudyCheck.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"Wrote {out} ({out.stat().st_size // 1024} KB, {n} scripts inlined)")
