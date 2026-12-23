"""Hand new, changed and removed pages to Bing after a push to main (IndexNow).

Run by .github/workflows/indexnow.yml. `--dry-run BEFORE AFTER` prints what would be sent.
The first push that adds the key file sends every page in the sitemap.
"""
import json
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

HOST = "codingcovered.com"
ROOT = f"https://{HOST}/"
ENDPOINT = "https://www.bing.com/indexnow"
KEY_FILE = next(p for p in Path(".").glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}", p.stem))
KEY = KEY_FILE.read_text().strip()


def url_for(page):
    return ROOT if page == "index.html" else ROOT + page


def sitemap_urls():
    return re.findall(r"<loc>(.*?)</loc>", Path("sitemap.xml").read_text(encoding="utf-8"))


def hidden(page):
    return bool(re.search(r'<meta name="robots"[^>]*noindex', Path(page).read_text(encoding="utf-8"), re.I))


def changes(before, after):
    """(pages to send, pages whose live copy should match this commit)"""
    if not before.strip("0") or subprocess.run(["git", "cat-file", "-e", before], capture_output=True).returncode:
        return sitemap_urls(), ["index.html"]
    lines = subprocess.check_output(
        ["git", "diff", "--name-status", "--no-renames", before, after], text=True).splitlines()
    rows = [line.split("\t") for line in lines]
    if ["A", KEY_FILE.name] in rows:
        return sitemap_urls(), ["index.html"]
    pages = [(s, f) for s, f in rows if f.endswith(".html") and "/" not in f]
    live = [f for s, f in pages if s != "D" and not hidden(f)]
    gone = [f for s, f in pages if s == "D"]
    return [url_for(f) for f in live + gone], live


def get(url):
    req = urllib.request.Request(f"{url}?v={time.time_ns()}", headers={"User-Agent": "codingcovered-indexnow"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.read()
    except (urllib.error.URLError, TimeoutError):
        return None


def wait_until_live(files, minutes=10):
    end = time.time() + minutes * 60
    waiting = list(files)
    while waiting and time.time() < end:
        waiting = [f for f in waiting if get(ROOT + f) != Path(f).read_bytes()]
        if waiting:
            time.sleep(15)
    missing = [f for f in waiting if get(ROOT + f) is None]  # an older copy means a newer push took over: still worth sending
    if missing:
        sys.exit(f"Not live after {minutes} minutes, nothing sent: {', '.join(missing)}")


def send(urls):
    body = json.dumps({"host": HOST, "key": KEY, "keyLocation": ROOT + KEY_FILE.name, "urlList": urls}).encode()
    req = urllib.request.Request(ENDPOINT, body, {"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print("Bing answered", r.status)
    except urllib.error.HTTPError as e:
        sys.exit(f"Bing refused the pages: {e.code} {e.read()[:500]!r}")


def main():
    dry = sys.argv[1] == "--dry-run"
    before, after = sys.argv[-2:]
    urls, live = changes(before, after)
    listed = set(sitemap_urls())
    for f in live:
        if url_for(f) not in listed:
            print(f"::warning::{f} is not in sitemap.xml")
    print("\n".join(urls) or "No pages changed, nothing to send.")
    if urls and not dry:
        wait_until_live([KEY_FILE.name, *live])
        send(urls)


if __name__ == "__main__":
    main()
