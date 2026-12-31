from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]

class SiteParser(HTMLParser):
    pass

html_files = sorted(ROOT.rglob("*.html"))
if not html_files:
    raise SystemExit("No HTML pages found.")

for page in html_files:
    parser = SiteParser()
    try:
        parser.feed(page.read_text(encoding="utf-8"))
        parser.close()
    except Exception as exc:
        raise SystemExit(f"HTML parse failed: {page.relative_to(ROOT)}: {exc}")

sitemap = ROOT / "sitemap.xml"
if sitemap.exists():
    try:
        tree = ET.parse(sitemap)
    except ET.ParseError as exc:
        raise SystemExit(f"sitemap.xml is invalid: {exc}")
    for loc in tree.findall(".//{*}loc"):
        path = urlparse(loc.text or "").path.strip("/")
        target = ROOT / (path if path else "index.html")
        if target.is_dir():
            target = target / "index.html"
        if not target.exists():
            raise SystemExit(f"Sitemap URL has no matching local file: {loc.text}")

robots = ROOT / "robots.txt"
if robots.exists():
    content = robots.read_text(encoding="utf-8")
    if "Sitemap:" not in content:
        raise SystemExit("robots.txt exists but does not declare the sitemap.")

print(f"Validated {len(html_files)} HTML pages and sitemap/robots metadata.")
