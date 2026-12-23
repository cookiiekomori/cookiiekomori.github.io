from datetime import datetime, timezone
from pathlib import Path
import json
import re
import shutil
import sys
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "_site"
SOURCES = {
    "members": ("https://discord.com/api/v10/invites/ZSUpv25GRz?with_counts=true", "approximate_member_count"),
    "servers": ("https://raw.githubusercontent.com/cookiiekomori/akki-media/main/servers.json", "servers"),
}
WORDS = {
    "members": ("участник", "участника", "участников"),
    "servers": ("сервер", "сервера", "серверов"),
}
def load_url(url):
    request = urllib.request.Request(url, headers={"User-Agent": "cookiiekomori-portfolio/1.0", "Accept": "application/json", "Cache-Control": "no-cache"})
    with urllib.request.urlopen(request, timeout=15) as response:
        return json.load(response)
def valid(entry):
    return isinstance(entry, dict) and type(entry.get("count")) is int and entry["count"] >= 0 and isinstance(entry.get("checked_at"), str)
def plural(n, forms):
    return forms[2] if 11 <= n % 100 <= 14 else forms[0] if n % 10 == 1 else forms[1] if 2 <= n % 10 <= 4 else forms[2]
def main():
    data = json.loads((ROOT / "metrics.json").read_text(encoding="utf-8"))
    offline = "--offline" in sys.argv
    if not offline:
        try:
            previous = load_url("https://cookiiekomori.github.io/metrics.json")
            for key in SOURCES:
                if valid(previous.get(key)) and previous[key]["checked_at"] > data[key]["checked_at"]:
                    data[key] = previous[key]
        except Exception as exc:
            print("Previous metrics unavailable; using verified seed:", type(exc).__name__)
        for key, (url, field) in SOURCES.items():
            try:
                value = load_url(url)[field]
                if type(value) is not int or value < 0:
                    raise ValueError("Invalid count")
                data[key] = {"count": value, "checked_at": datetime.now(timezone.utc).isoformat(timespec="seconds")}
                print(key, value)
            except Exception as exc:
                print(f"{key}: refresh failed; keeping last verified value ({type(exc).__name__})")
    OUT.mkdir(exist_ok=True)
    for name in ("style.css", "script.js", ".nojekyll"):
        shutil.copy2(ROOT / name, OUT / name)
    shutil.copytree(ROOT / "assets", OUT / "assets", dirs_exist_ok=True)
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for key in SOURCES:
        record = data[key]
        if not valid(record):
            raise ValueError(f"Missing verified metric: {key}")
        count = record["count"]
        for span, value in ((key, str(count)), (key + "-unit", plural(count, WORDS[key]))):
            html, changed = re.subn(r'(<span id="' + span + r'">)[^<]*(</span>)', lambda m: m.group(1) + value + m.group(2), html)
            if changed != 1:
                raise ValueError(f"Missing counter markup: {span}")
    (OUT / "index.html").write_text(html, encoding="utf-8")
    (OUT / "metrics.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
if __name__ == "__main__":
    main()
