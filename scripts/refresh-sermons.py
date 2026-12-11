"""Refresh the static sermon markup before publishing the Pages artifact."""

from email.utils import parsedate_to_datetime
from html import escape
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urlsplit
from xml.etree import ElementTree

PODBEAN = "https://feed.podbean.com/joshhershey/feed.xml"
CHANNEL = "UCNQ81vGxmdIB4VTydLDTIPg"
UPLOADS = f"UU{CHANNEL[2:]}"
YOUTUBE = (
    f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL}",
    f"https://www.youtube.com/feeds/videos.xml?playlist_id={UPLOADS}",
)


def fetch_feed(urls, read_entries):
    for url in urls:
        try:
            xml = subprocess.check_output([
                "curl", "--fail", "--silent", "--show-error", "--location",
                "--proto", "=https", "--proto-redir", "=https", "--max-redirs", "5",
                "--max-filesize", "4194304", "--retry", "2", "--retry-max-time", "30",
                "--max-time", "15", url,
            ])
            entries = read_entries(ElementTree.fromstring(xml))
            if entries:
                return entries
        except (subprocess.CalledProcessError, ElementTree.ParseError) as error:
            print(f"{url}: {error}", file=sys.stderr)
    return []


def audio_entries(feed):
    entries = {}
    for item in feed.findall("channel/item"):
        title = (item.findtext("title") or "").strip()
        enclosure = item.find("enclosure")
        if enclosure is None or not title or not enclosure.get("type", "").startswith("audio/"):
            continue
        url = enclosure.get("url", "")
        try:
            address = urlsplit(url)
            if address.scheme != "https" or address.netloc != "mcdn.podbean.com":
                continue
            date = parsedate_to_datetime(item.findtext("pubDate") or "")
        except (TypeError, ValueError):
            continue
        entries.setdefault(url, (date, title, url))
    return sorted(entries.values(), reverse=True)[:30]


def video_entries(feed):
    entries = {}
    for item in feed.findall("{*}entry"):
        title = (item.findtext("{*}title") or "").strip()
        video_id = item.findtext("{*}videoId") or ""
        link = item.find("{*}link")
        if not title or not re.fullmatch(r"[\w-]{11}", video_id, flags=re.ASCII):
            continue
        if item.findtext("{*}channelId") != CHANNEL or link is None:
            continue
        if urlsplit(link.get("href", "")).path not in {"/watch", "/live"}:
            continue
        published = item.findtext("{*}published") or ""
        entries.setdefault(video_id, (published, title, video_id))
    return sorted(entries.values(), reverse=True)[:15]


def replace_once(markup, pattern, replacement):
    markup, count = re.subn(pattern, lambda _: replacement, markup, flags=re.DOTALL)
    if count != 1:
        raise SystemExit(f"Expected one match for {pattern}, found {count}")
    return markup


def refresh(path, audio, videos):
    markup = path.read_text(encoding="utf-8")
    video_rows = []
    for index, (_, title, video_id) in enumerate(videos):
        current = ' aria-current="true"' if index == 0 else ""
        video_rows.append(
            f'<li><a href="https://www.youtube.com/watch?v={video_id}" data-video="{video_id}"{current}>'
            f'<img src="https://i.ytimg.com/vi/{video_id}/mqdefault.jpg" width="320" height="180"'
            f' loading="lazy" alt=""><strong>{escape(title)}</strong></a></li>'
        )

    audio_rows = []
    for index, (date, title, url) in enumerate(audio):
        current = ' aria-current="true"' if index == 0 else ""
        label = f"{date:%B} {date.day}, {date.year}"
        audio_rows.append(
            f'<li><button type="button"{current} data-audio="{escape(url)}">'
            f'<strong>{escape(title)}</strong><span>{label}</span></button></li>'
        )

    for list_id, rows in (("video-list", video_rows), ("episode-list", audio_rows)):
        if not rows:
            continue
        start = f'<ul class="{list_id}" id="{list_id}">'
        markup = replace_once(markup, start + r".*?</ul>", start + "\n" + "\n".join(rows) + "\n</ul>")

    if videos:
        _, video_title, video_id = videos[0]
        video_source = f"https://www.youtube-nocookie.com/embed/{video_id}"
        video_url = f"https://www.youtube.com/watch?v={video_id}"
    else:
        video_title = "Latest YouTube uploads"
        video_source = f"https://www.youtube-nocookie.com/embed/videoseries?list={UPLOADS}"
        video_url = f"https://www.youtube.com/playlist?list={UPLOADS}"
        markup = re.sub(r'(data-video="[\w-]+") aria-current="true"', r'\1', markup)

    _, audio_title, audio_url = audio[0]
    markup = replace_once(markup, r'https://www.youtube-nocookie.com/embed/[^"]+" title="[^"]*',
                          f'{video_source}" title="{escape(video_title)}')
    markup = replace_once(markup, r'<p id="video-title" aria-live="polite">.*?</p>',
                          f'<p id="video-title" aria-live="polite">{escape(video_title)}</p>')
    markup = replace_once(markup, r'id="video-link" href="[^"]*',
                          f'id="video-link" href="{video_url}')
    markup = replace_once(markup, r'<h4 id="episode-title" aria-live="polite">.*?</h4>',
                          f'<h4 id="episode-title" aria-live="polite">{escape(audio_title)}</h4>')
    markup = replace_once(markup, r'(<audio id="episode-player" controls preload="none") src="[^"]*',
                          f'<audio id="episode-player" controls preload="none" src="{escape(audio_url)}')
    path.write_text(markup, encoding="utf-8")


if __name__ == "__main__":
    audio = fetch_feed((PODBEAN,), audio_entries)
    if not audio:
        raise SystemExit("No podcast episodes found. The previous deployment remains live.")
    videos = fetch_feed(YOUTUBE, video_entries)
    if not videos:
        print("YouTube feed unavailable; using the channel's live uploads playlist.")
    refresh(Path(sys.argv[1]), audio, videos)
    print(f"Refreshed {len(audio)} podcast episodes and {len(videos)} YouTube videos.")
