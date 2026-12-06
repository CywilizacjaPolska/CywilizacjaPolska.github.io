import asyncio
import json
import os
import re
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse

import aiohttp
import discord
from discord.ext import tasks

DISCORD_TOKEN = os.getenv("DISCORD_TOKEN", "TWÓJ_TOKEN_BOTA_DISCORD")
MEDAL_CHANNEL_ID = int(os.getenv("MEDAL_CHANNEL_ID", "0"))
OUTPUT_JSON_PATH = Path(os.getenv("MEDAL_JSON_PATH", "medal-clips.json"))
POLL_INTERVAL_SECONDS = int(os.getenv("MEDAL_POLL_INTERVAL", "300"))
HISTORY_LIMIT = int(os.getenv("MEDAL_HISTORY_LIMIT", "50"))

MEDAL_URL_RE = re.compile(r"https?://(?:www\.)?medal\.tv/[^\s<>)"']+", re.IGNORECASE)
META_OG_IMAGE_RE = re.compile(
    r'<meta[^>]+(?:property|name)=["']og:image["'][^>]+content=["']([^"']+)["']|'
    r'<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']og:image["']',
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


def extract_title_from_message(content: str, url: str, fallback_title: str = "") -> str:
    cleaned = MEDAL_URL_RE.sub("", content or "").strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    if cleaned:
        return cleaned[:120]
    if fallback_title:
        return fallback_title.strip()[:120]

    path = urlparse(url).path.strip("/")
    parts = [p for p in path.split("/") if p and p != "clips"]
    if parts:
        slug = parts[-1].replace("-", " ").replace("_", " ").strip()
        if slug:
            return slug[:120]
    return "Klip społeczności Medal"


def extract_thumb_from_message(message: discord.Message) -> str:
    for emb in message.embeds:
        if emb.image and emb.image.url:
            return emb.image.url
        if emb.thumbnail and emb.thumbnail.url:
            return emb.thumbnail.url
    for att in message.attachments:
        if att.content_type and att.content_type.startswith("image/"):
            return att.url
    return ""


def extract_embed_title_from_message(message: discord.Message) -> str:
    for emb in message.embeds:
        if emb.title and "record what just happened" not in emb.title.lower():
            return emb.title.strip()
        if emb.description and "record what just happened" not in emb.description.lower():
            first_line = emb.description.splitlines()[0].strip()
            if first_line:
                return first_line
    return ""


async def fetch_medal_page_metadata(session: aiohttp.ClientSession, clip_url: str) -> tuple[str, str]:
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept-Language": "pl-PL,pl;q=0.9,en-US;q=0.8,en;q=0.7",
    }
    try:
        async with session.get(clip_url, headers=headers, timeout=aiohttp.ClientTimeout(total=10)) as resp:
            if resp.status != 200:
                return "", ""
            html = await resp.text(errors="ignore")
            img_match = META_OG_IMAGE_RE.search(html)
            title_match = META_OG_TITLE_RE.search(html)
            thumb = (img_match.group(1) or img_match.group(2) or "").strip() if img_match else ""
            og_title = (title_match.group(1) or title_match.group(2) or "").strip() if title_match else ""
            return thumb, og_title
    except Exception:
        return "", ""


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
                msg_thumb = extract_thumb_from_message(msg)
                msg_embed_title = extract_embed_title_from_message(msg)

                for raw_url in urls:
                    clean_url = raw_url.rstrip(".,!?;:")
                    if clean_url in seen_urls:
                        continue

                    seen_urls.add(clean_url)
                    thumb_url = msg_thumb
                    og_title = msg_embed_title

                    if not thumb_url or not og_title:
                        fetched_thumb, fetched_title = await fetch_medal_page_metadata(http_session, clean_url)
                        if not thumb_url and fetched_thumb:
                            thumb_url = fetched_thumb
                        if not og_title and fetched_title:
                            og_title = fetched_title

                    game_key, game_label = detect_game(f"{combined_text} {og_title}")
                    title = extract_title_from_message(msg.content or "", clean_url, og_title)

                    new_items.append({
                        "id": f"discord-{msg.id}-{len(new_items) + 1}",
                        "title": title,
                        "game": game_key,
                        "gameLabel": game_label,
                        "author": author_name,
                        "date": date_str,
                        "url": clean_url,
                        "thumb": thumb_url,
                    })
                    added_count += 1

        if new_items:
            merged = new_items + existing
            save_clips(OUTPUT_JSON_PATH, merged)
            print(f"[OK] Dodano {added_count} nowych klipów do {OUTPUT_JSON_PATH}")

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
        await asyncio.sleep(2.5)
        await sync_medal_channel()


def main():
    if not DISCORD_TOKEN or DISCORD_TOKEN == "TWÓJ_TOKEN_BOTA_DISCORD":
        raise SystemExit("Ustaw zmienną środowiskową DISCORD_TOKEN przed uruchomieniem bota.")
    client.run(DISCORD_TOKEN)


if __name__ == "__main__":
    main()
