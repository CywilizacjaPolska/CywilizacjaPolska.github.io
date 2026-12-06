import asyncio
import json
import os
import re
import subprocess
from datetime import datetime
from pathlib import Path
from urllib.parse import quote, urlparse

import aiohttp
import discord
from discord.ext import tasks

DISCORD_TOKEN = os.getenv("DISCORD_TOKEN", "TWÓJ_TOKEN_BOTA_DISCORD")
MEDAL_CHANNEL_ID = int(os.getenv("MEDAL_CHANNEL_ID", "0"))
REPO_DIR = Path(os.getenv("GITHUB_REPO_DIR", ".")).resolve()
OUTPUT_JSON_PATH = Path(os.getenv("MEDAL_JSON_PATH", REPO_DIR / "medal-clips.json")).resolve()
CLIPS_IMG_DIR = Path(os.getenv("MEDAL_CLIPS_IMG_DIR", REPO_DIR / "img" / "clips")).resolve()
POLL_INTERVAL_SECONDS = int(os.getenv("MEDAL_POLL_INTERVAL", "300"))
HISTORY_LIMIT = int(os.getenv("MEDAL_HISTORY_LIMIT", "50"))
AUTO_GIT_PUSH = os.getenv("AUTO_GIT_PUSH", "true").strip().lower() in {"1", "true", "yes", "on"}
GIT_REMOTE = os.getenv("GIT_REMOTE", "origin")
GIT_BRANCH = os.getenv("GIT_BRANCH", "")

MEDAL_URL_RE = re.compile(r"https?://(?:www\.)?medal\.tv/[^\s<>)"']+", re.IGNORECASE)
META_OG_IMAGE_RE = re.compile(
    r'<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)["']|'
    r'<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']',
    re.IGNORECASE,
)
META_OG_TITLE_RE = re.compile(
    r'<meta[^>]+(?:property|name)=["']og:title["'][^>]+content=["']([^"']+)["']|'
    r'<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']og:title["']',
    re.IGNORECASE,
)

GAME_KEYWORDS = {
    "valheim": ("Valheim", ["valheim", "drakkar", "berserk", "ashlands", "mistlands", "odin", "odyn"]),
    "conan": ("Conan Exiles", ["conan", "exiles", "siptah", "wygnancy", "klan"]),
    "enshrouded": ("Enshrouded", ["enshrouded", "embervale", "całun", "calun"]),
}


def detect_game(text: str) -> tuple[str, str]:
    lowered = (text or "").lower()
    for game_key, (label, keywords) in GAME_KEYWORDS.items():
        if any(kw in lowered for kw in keywords):
            return game_key, label
    return "medal", "Medal.tv"


def extract_clip_slug(url: str) -> str:
    path = urlparse(url).path.strip("/")
    parts = [p for p in path.split("/") if p and p != "clips"]
    raw = parts[-1] if parts else "medal-clip"
    cleaned = re.sub(r"[^a-zA-Z0-9_-]", "-", raw).strip("-")
    return (cleaned or "medal-clip")[:60]


def extract_title_from_message(content: str, url: str, fallback_title: str = "") -> str:
    cleaned = MEDAL_URL_RE.sub("", content or "").strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    if cleaned:
        return cleaned[:120]
    if fallback_title:
        return fallback_title.strip()[:120]

    slug = extract_clip_slug(url).replace("-", " ").replace("_", " ").strip()
    return slug[:120] if slug else "Klip społeczności Medal"


def extract_media_from_message(message: discord.Message) -> tuple[str, str, str]:
    '''Zwraca (poster_url, video_url, embed_title) z embedów lub załączników wiadomości Discorda.'''
    poster_url = ""
    video_url = ""
    embed_title = ""

    for emb in message.embeds:
        if not embed_title:
            if emb.title and "record what just happened" not in emb.title.lower():
                embed_title = emb.title.strip()
            elif emb.description and "record what just happened" not in emb.description.lower():
                first_line = emb.description.splitlines()[0].strip()
                if first_line:
                    embed_title = first_line

        if emb.video and emb.video.url and not video_url:
            video_url = emb.video.url

        if not poster_url:
            if emb.image and emb.image.url:
                poster_url = emb.image.url
            elif emb.thumbnail and emb.thumbnail.url:
                poster_url = emb.thumbnail.url

        # Czasami embed ma raw dict z proxy_url / thumbnail / video
        raw_dict = emb.to_dict() if hasattr(emb, "to_dict") else {}
        if not poster_url and isinstance(raw_dict, dict):
            for key in ("thumbnail", "image", "video"):
                obj = raw_dict.get(key)
                if isinstance(obj, dict):
                    for field in ("proxy_url", "url"):
                        val = str(obj.get(field) or "").strip()
                        if val.startswith(("http://", "https://")) and not val.endswith((".mp4", ".webm", ".mov")):
                            poster_url = val
                            break
                if poster_url:
                    break

    for att in message.attachments:
        ctype = (att.content_type or "").lower()
        if ctype.startswith("image/") and not poster_url:
            poster_url = att.url
        elif ctype.startswith("video/") and not video_url:
            video_url = att.url

    return poster_url, video_url, embed_title


async def fetch_medal_metadata(session: aiohttp.ClientSession, clip_url: str) -> tuple[str, str]:
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept-Language": "pl-PL,pl;q=0.9,en-US;q=0.8,en;q=0.7",
    }
    thumb = ""
    og_title = ""

    try:
        oembed_url = f"https://medal.tv/oembed?url={quote(clip_url, safe='')}"
        async with session.get(oembed_url, headers=headers, timeout=aiohttp.ClientTimeout(total=10)) as resp:
            if resp.status == 200:
                payload = await resp.json(content_type=None)
                if isinstance(payload, dict):
                    thumb = str(payload.get("thumbnail_url") or "").strip()
                    og_title = str(payload.get("title") or "").strip()
    except Exception:
        pass

    if not thumb or not og_title:
        try:
            async with session.get(clip_url, headers=headers, timeout=aiohttp.ClientTimeout(total=12)) as resp:
                if resp.status == 200:
                    html = await resp.text(errors="ignore")
                    if not thumb:
                        img_match = META_OG_IMAGE_RE.search(html)
                        if img_match:
                            thumb = (img_match.group(1) or img_match.group(2) or "").strip()
                    if not og_title:
                        title_match = META_OG_TITLE_RE.search(html)
                        if title_match:
                            og_title = (title_match.group(1) or title_match.group(2) or "").strip()
        except Exception:
            pass

    return thumb, og_title


async def download_thumb_to_repo(session: aiohttp.ClientSession, thumb_url: str, clip_url: str, msg_id: int) -> str:
    if not thumb_url or not thumb_url.startswith(("http://", "https://")):
        return ""

    CLIPS_IMG_DIR.mkdir(parents=True, exist_ok=True)
    slug = extract_clip_slug(clip_url)
    ext = ".jpg"
    lower_path = urlparse(thumb_url).path.lower()
    for candidate_ext in (".png", ".webp", ".jpeg", ".jpg"):
        if lower_path.endswith(candidate_ext):
            ext = ".jpg" if candidate_ext == ".jpeg" else candidate_ext
            break

    filename = f"{msg_id}-{slug}{ext}"
    local_file = CLIPS_IMG_DIR / filename

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Referer": "https://discord.com/",
    }

    try:
        async with session.get(thumb_url, headers=headers, timeout=aiohttp.ClientTimeout(total=15)) as resp:
            if resp.status != 200:
                return thumb_url
            content_type = (resp.headers.get("Content-Type") or "").lower()
            data = await resp.read()
            if not data or len(data) < 512:
                return thumb_url
            if content_type and not content_type.startswith("image/") and "octet-stream" not in content_type:
                return thumb_url

            local_file.write_bytes(data)
            try:
                return local_file.relative_to(REPO_DIR).as_posix()
            except ValueError:
                return str(local_file)
    except Exception:
        return thumb_url


def load_existing_clips(path: Path) -> list[dict]:
    if not path.exists():
        return []
    try:
        with path.open("r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except (json.JSONDecodeError, OSError):
        return []


def save_clips(path: Path, clips: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = path.with_suffix(path.suffix + ".tmp")
    with tmp_path.open("w", encoding="utf-8") as f:
        json.dump(clips, f, ensure_ascii=False, indent=2)
        f.write("\n")
    tmp_path.replace(path)


def publish_to_github(added_count: int) -> None:
    if not AUTO_GIT_PUSH:
        return
    if not (REPO_DIR / ".git").exists():
        print("[GIT] Brak katalogu .git w REPO_DIR — pomijam git push.")
        return

    try:
        subprocess.run(["git", "-C", str(REPO_DIR), "add", str(OUTPUT_JSON_PATH)], check=True)
        if CLIPS_IMG_DIR.exists():
            subprocess.run(["git", "-C", str(REPO_DIR), "add", str(CLIPS_IMG_DIR)], check=True)

        status = subprocess.run(
            ["git", "-C", str(REPO_DIR), "status", "--porcelain"],
            capture_output=True,
            text=True,
            check=True,
        )
        if not status.stdout.strip():
            return

        commit_msg = f"chore(galeria): dodaj nowe klipy medal ({added_count})"
        subprocess.run(["git", "-C", str(REPO_DIR), "commit", "-m", commit_msg], check=True)

        push_cmd = ["git", "-C", str(REPO_DIR), "push", GIT_REMOTE]
        if GIT_BRANCH:
            push_cmd.append(f"HEAD:{GIT_BRANCH}")
        subprocess.run(push_cmd, check=True)
        print("[GIT] Wysłano nowe klipy i miniatury na GitHub.")
    except Exception as exc:
        print(f"[GIT ERR] Nie udało się wypchnąć zmian na GitHub: {exc}")


def format_polish_date(dt: datetime) -> str:
    months = {
        1: "stycznia", 2: "lutego", 3: "marca", 4: "kwietnia",
        5: "maja", 6: "czerwca", 7: "lipca", 8: "sierpnia",
        9: "września", 10: "października", 11: "listopada", 12: "grudnia",
    }
    return f"{dt.day} {months.get(dt.month, '')} {dt.year}"


intents = discord.Intents.default()
intents.message_content = True
client = discord.Client(intents=intents)
sync_lock = asyncio.Lock()


async def sync_medal_channel() -> int:
    if MEDAL_CHANNEL_ID <= 0:
        print("[WARN] Nie ustawiono MEDAL_CHANNEL_ID.")
        return 0

    channel = client.get_channel(MEDAL_CHANNEL_ID)
    if channel is None:
        try:
            channel = await client.fetch_channel(MEDAL_CHANNEL_ID)
        except Exception as exc:
            print(f"[ERR] Nie udało się pobrać kanału {MEDAL_CHANNEL_ID}: {exc}")
            return 0

    async with sync_lock:
        existing = load_existing_clips(OUTPUT_JSON_PATH)
        seen_urls = {str(item.get("url", "")).strip() for item in existing}
        added_count = 0
        new_items: list[dict] = []

        async with aiohttp.ClientSession() as http_session:
            async for msg in channel.history(limit=HISTORY_LIMIT):
                if msg.author.bot:
                    continue

                combined_text = msg.content or ""
                for emb in msg.embeds:
                    if emb.url:
                        combined_text += f" {emb.url}"
                    if emb.title:
                        combined_text += f" {emb.title}"
                    if emb.description:
                        combined_text += f" {emb.description}"

                urls = MEDAL_URL_RE.findall(combined_text)
                if not urls:
                    continue

                author_name = (
                    getattr(msg.author, "display_name", None)
                    or getattr(msg.author, "global_name", None)
                    or msg.author.name
                )
                date_str = format_polish_date(msg.created_at)
                msg_poster, msg_video, msg_embed_title = extract_media_from_message(msg)

                for raw_url in urls:
                    clean_url = raw_url.rstrip(".,!?;:")
                    if clean_url in seen_urls:
                        continue

                    seen_urls.add(clean_url)
                    thumb_source = msg_poster
                    og_title = msg_embed_title

                    if not thumb_source or not og_title:
                        fetched_thumb, fetched_title = await fetch_medal_metadata(http_session, clean_url)
                        if not thumb_source and fetched_thumb:
                            thumb_source = fetched_thumb
                        if not og_title and fetched_title:
                            og_title = fetched_title

                    local_or_url_thumb = await download_thumb_to_repo(http_session, thumb_source, clean_url, msg.id)
                    game_key, game_label = detect_game(f"{combined_text} {og_title}")
                    title = extract_title_from_message(msg.content or "", clean_url, og_title)

                    item_obj = {
                        "id": f"discord-{msg.id}-{len(new_items) + 1}",
                        "title": title,
                        "game": game_key,
                        "gameLabel": game_label,
                        "author": author_name,
                        "date": date_str,
                        "url": clean_url,
                        "thumb": local_or_url_thumb or thumb_source,
                    }
                    if thumb_source:
                        item_obj["posterUrl"] = thumb_source
                    if msg_video:
                        item_obj["videoUrl"] = msg_video

                    new_items.append(item_obj)
                    added_count += 1

        if new_items:
            merged = new_items + existing
            save_clips(OUTPUT_JSON_PATH, merged)
            print(f"[OK] Dodano {added_count} nowych klipów do {OUTPUT_JSON_PATH}")
            publish_to_github(added_count)

        return added_count


@tasks.loop(seconds=POLL_INTERVAL_SECONDS)
async def periodic_sync():
    await sync_medal_channel()


@periodic_sync.before_loop
async def before_periodic_sync():
    await client.wait_until_ready()


@client.event
async def on_ready():
    print(f"[BOT] Zalogowano jako {client.user} (ID: {client.user.id})")
    await sync_medal_channel()
    if not periodic_sync.is_running():
        periodic_sync.start()


@client.event
async def on_message(message: discord.Message):
    if message.author.bot:
        return
    if message.channel.id != MEDAL_CHANNEL_ID:
        return
    if MEDAL_URL_RE.search(message.content or "") or any(
        MEDAL_URL_RE.search(f"{e.url or ''} {e.title or ''} {e.description or ''}")
        for e in message.embeds
    ):
        await asyncio.sleep(3.5)
        await sync_medal_channel()


@client.event
async def on_message_edit(before: discord.Message, after: discord.Message):
    if after.author.bot:
        return
    if after.channel.id != MEDAL_CHANNEL_ID:
        return
    if MEDAL_URL_RE.search(after.content or "") or any(
        MEDAL_URL_RE.search(f"{e.url or ''} {e.title or ''} {e.description or ''}")
        for e in after.embeds
    ):
        await asyncio.sleep(1.5)
        await sync_medal_channel()


def main():
    if not DISCORD_TOKEN or DISCORD_TOKEN == "TWÓJ_TOKEN_BOTA_DISCORD":
        raise SystemExit("Ustaw zmienną środowiskową DISCORD_TOKEN przed uruchomieniem bota.")
    client.run(DISCORD_TOKEN)


if __name__ == "__main__":
    main()
