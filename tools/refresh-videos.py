#!/usr/bin/env python3
"""Refresh videos.json for the daily-video sections of the site.

One playlist per class. For each class this reads the public playlist page
(newest ~100 entries) and the playlist RSS feed (newest 15, in case the page
markup changes), keeps only the daily current-affairs videos, merges them with
what is already in videos.json and writes the file back newest first.

No page rebuild is needed: the site fetches videos.json at load time, so
committing this one file is the whole daily update.

Usage:  python3 tools/refresh-videos.py [--check]
        --check  print each class's newest video id and exit without writing
"""

import datetime
import json
import os
import re
import sys
import urllib.request

CLASSES = {
    "crazyxyz": {
        "playlist": "PLXdV9DKpvmqjXwJkC3Bz5as0cFSfQMo2I",
        "name": "Crazy Gk Trick",
    },
    "rojgar": {
        "playlist": "PLw2ZiQ6OwlOUxL0g53iMMBUmlStXOljXj",
        "name": "Rojgar with Ankit",
    },
}

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")
MAX_KEEP = 400
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "videos.json")

MONTHS = {m: i for i, m in enumerate(
    ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"])}
MON_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
             "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

SKIP = re.compile(r"weekly|revision|complete|month|maha|special|live", re.I)


def get(url):
    req = urllib.request.Request(url, headers={
        "User-Agent": UA,
        "Accept-Language": "en-US,en;q=0.9",
    })
    with urllib.request.urlopen(req, timeout=45) as r:
        return r.read().decode("utf-8", "replace")


def unescape(s):
    return (s.replace("&amp;", "&").replace("&lt;", "<")
             .replace("&gt;", ">").replace("&quot;", '"').replace("&#39;", "'"))


def from_playlist_page(html):
    m = re.search(r"var ytInitialData = (\{.*?\});</script>", html, re.S)
    if not m:
        return []
    data = json.loads(m.group(1))
    out, seen = [], set()

    def walk(node):
        if isinstance(node, dict):
            if "lockupViewModel" in node:
                lv = node["lockupViewModel"]
                vid = lv.get("contentId")
                try:
                    title = lv["metadata"]["lockupMetadataViewModel"]["title"]["content"]
                except Exception:
                    title = None
                if vid and title and len(vid) == 11 and vid not in seen:
                    seen.add(vid)
                    out.append({"id": vid, "title": title})
                return
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for v in node:
                walk(v)

    walk(data)
    return out


def from_rss(xml):
    out = []
    for block in re.findall(r"<entry>(.*?)</entry>", xml, re.S):
        vid = re.search(r"<yt:videoId>([^<]+)</yt:videoId>", block)
        title = re.search(r"<title>([^<]*)</title>", block)
        if vid and title:
            out.append({"id": vid.group(1), "title": unescape(title.group(1))})
    return out


def day_of(title):
    """The current-affairs date a daily video carries, as 'D Mon YYYY'."""
    t = title or ""
    if not re.search(r"daily current affairs", t, re.I) or SKIP.search(t):
        return None
    m = re.search(r"(\d{1,2})\s+([A-Za-z]{3,9})", t)
    if not m:
        return None
    mi = MONTHS.get(m.group(2)[:3].lower())
    if mi is None:
        return None
    rest = t[m.end():m.end() + 40]
    y = re.search(r"(20\d{2})", rest)
    if not y:
        return None
    return "%d %s %s" % (int(m.group(1)), MON_SHORT[mi], y.group(1))


def refresh(cls, cfg, old):
    pid = cfg["playlist"]
    page_url = "https://www.youtube.com/playlist?list=" + pid
    rss_url = "https://www.youtube.com/feeds/videos.xml?playlist_id=" + pid

    fresh = from_playlist_page(get(page_url))
    ids = {v["id"] for v in fresh}
    fresh += [v for v in from_rss(get(rss_url)) if v["id"] not in ids]
    fresh = [v for v in fresh if day_of(v["title"])]

    merged, seen = [], set()
    for v in fresh + old:
        if v["id"] in seen or not day_of(v["title"]):
            continue
        seen.add(v["id"])
        merged.append({"id": v["id"], "title": v["title"]})

    return {
        "name": cfg["name"],
        "playlist": pid,
        "playlist_url": page_url,
        "updated": datetime.date.today().isoformat(),
        "videos": merged[:MAX_KEEP],
    }


def main():
    old_doc = {}
    if os.path.exists(OUT):
        try:
            old_doc = json.load(open(OUT, encoding="utf-8"))
        except Exception:
            old_doc = {}

    out, report = {}, {}
    for cls, cfg in CLASSES.items():
        old = (old_doc.get(cls) or {}).get("videos", [])
        out[cls] = refresh(cls, cfg, old)
        vids = out[cls]["videos"]
        report[cls] = {"videos": len(vids),
                       "newest": vids[0]["id"] if vids else None,
                       "newest_day": day_of(vids[0]["title"]) if vids else None}

    if "--check" in sys.argv:
        print(json.dumps(report))
        return

    json.dump(out, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps(report))


if __name__ == "__main__":
    main()
