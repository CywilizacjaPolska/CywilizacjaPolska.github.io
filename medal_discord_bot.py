import asyncio
import json
import os
import re
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse

import discord
from discord.ext import tasks

# Konfiguracja przez zmienne środowiskowe (lub wpisz wartości bezpośrednio)
raw_discord_token = (
    os.getenv("DISCORD_BOT_TOKEN")
    or os.getenv("DISCORD_TOKEN")
    or "TWÓJ_TOKEN_BOTA_DISCORD"
)
DISCORD_TOKEN = raw_discord_token.strip().strip('"').strip("'")
GUILD_ID = int(os.getenv("GUILD_ID", "1016310238141481010"))
MEDAL_CHANNEL_ID = int(os.getenv("MEDAL_CHANNEL_ID", "1348464987387072585"))
OUTPUT_JSON_PATH = Path(os.getenv("MEDAL_JSON_PATH", "medal-clips.json"))
POLL_INTERVAL_SECONDS = int(os.getenv("MEDAL_POLL_INTERVAL", "300"))
HISTORY_LIMIT = int(os.getenv("MEDAL_HISTORY_LIMIT", "50"))

MEDAL_URL_RE = re.compile(r"https?://(?:www\.)?medal\.tv/[^\s<>)\']+", re.IGNORECASE)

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


MEDAL_CLIP_ID_RE = re.compile(r"/(?:clips?|v)/([A-Za-z0-9_-]+)", re.IGNORECASE)


def extract_medal_clip_id(url: str) -> str:
    try:
        parsed = urlparse(url)
        match = MEDAL_CLIP_ID_RE.search(parsed.path or "")
        if match:
            return match.group(1)
        parts = [p for p in (parsed.path or "").split("/") if p]
        if parts:
            return re.sub(r"[^A-Za-z0-9_-]", "", parts[-1])
    except Exception:
        return ""
    return ""


async def resolve_medal_thumbnail(url: str, msg: discord.Message | None = None) -> str:
    # 1. Sprawdź obraz/miniaturę w embedzie wiadomości Discorda (dokładnie to, co pokazuje Discord)
    if msg is not None:
        for emb in msg.embeds:
            if getattr(emb, "image", None) and getattr(emb.image, "url", None):
                return str(emb.image.url)
            if getattr(emb, "thumbnail", None) and getattr(emb.thumbnail, "url", None):
                return str(emb.thumbnail.url)

    clip_id = extract_medal_clip_id(url)
    # 2. Pobierz miniaturę przez oEmbed Medal.tv lub tagi og:image / twitter:image ze strony klipu
    try:
        import urllib.request
        import urllib.parse

        target_url = f"https://medal.tv/clip/{clip_id}" if clip_id else url
        oembed_url = f"https://medal.tv/api/oembed?url={urllib.parse.quote(target_url, safe='')}"

        def _fetch_remote_thumb() -> str:
            headers = {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
            }
            # 2a. oEmbed
            try:
                req = urllib.request.Request(oembed_url, headers=headers)
                with urllib.request.urlopen(req, timeout=6) as resp:
                    if resp.status == 200:
                        payload = json.loads(resp.read().decode("utf-8", errors="replace"))
                        thumb = str(payload.get("thumbnail_url") or payload.get("poster") or payload.get("image") or "").strip()
                        if thumb.startswith(("https://", "http://")):
                            return thumb
            except Exception:
                pass

            # 2b. Meta tagi og:image / twitter:image ze strony klipu Medal.tv
            for page_url in [url, target_url]:
                try:
                    req = urllib.request.Request(page_url, headers=headers)
                    with urllib.request.urlopen(req, timeout=7) as resp:
                        if resp.status == 200:
                            html_page = resp.read().decode("utf-8", errors="ignore")
                            og_match = re.search(
                                r"""<meta[^>]+(?:property=["']og:image(?::secure_url)?["']|name=["']twitter:image(?::src)?["'])[^>]+content=["'](https?://[^"']+)["']""",
                                html_page,
                                re.IGNORECASE
                            ) or re.search(
                                r"""<meta[^>]+content=["'](https?://[^"']+)["'][^>]+(?:property=["']og:image(?::secure_url)?["']|name=["']twitter:image(?::src)?["'])""",
                                html_page,
                                re.IGNORECASE
                            )
                            if og_match and og_match.group(1):
                                candidate = og_match.group(1).replace("&amp;", "&").strip()
                                if candidate.startswith(("https://", "http://")):
                                    return candidate
                except Exception:
                    continue

            return ""

        remote_thumb = await asyncio.to_thread(_fetch_remote_thumb)
        if remote_thumb:
            return remote_thumb
    except Exception:
        pass

    return ""


def extract_title_from_message(content: str, url: str) -> str:
    cleaned = MEDAL_URL_RE.sub("", content or "").strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    if cleaned:
        return cleaned[:110]

    path = urlparse(url).path.strip("/")
    parts = [p for p in path.split("/") if p and p != "clips"]
    if parts:
        slug = parts[-1].replace("-", " ").replace("_", " ").strip()
        if slug:
            return slug[:110]
    return "Klip społeczności Medal"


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
        updated_existing = False
        new_items: list[dict] = []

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

            for raw_url in urls:
                clean_url = raw_url.rstrip(".,!?;:")
                if clean_url in seen_urls:
                    # Jeśli wpis już istnieje, ale nie ma miniatury lub używa starej lokalnej grafiki, uzupełnij ją z embeda Discorda
                    for item in existing:
                        if str(item.get("url", "")).strip() == clean_url:
                            cur_thumb = str(item.get("thumb") or "").strip()
                            refreshed = await resolve_medal_thumbnail(clean_url, msg)
                            if refreshed and refreshed != cur_thumb:
                                item["thumb"] = refreshed
                                item["posterUrl"] = refreshed
                                updated_existing = True
                    continue

                seen_urls.add(clean_url)
                game_key, game_label = detect_game(combined_text)
                title = extract_title_from_message(msg.content or "", clean_url)
                real_thumb = await resolve_medal_thumbnail(clean_url, msg)

                new_items.append({
                    "id": f"discord-{msg.id}-{len(new_items) + 1}",
                    "title": title,
                    "game": game_key,
                    "gameLabel": game_label,
                    "author": author_name,
                    "date": date_str,
                    "url": clean_url,
                    "thumb": real_thumb,
                    "posterUrl": real_thumb
                })
                added_count += 1

        if new_items or updated_existing:
            merged = new_items + existing
            save_clips(OUTPUT_JSON_PATH, merged)
            print(f"[OK] Zapisano zmiany w {OUTPUT_JSON_PATH} (nowych: {added_count}, zaktualizowano istniejące: {updated_existing})")

        return added_count


@tasks.loop(seconds=POLL_INTERVAL_SECONDS)
async def periodic_sync():
    await sync_medal_channel()


@periodic_sync.before_loop
async def before_periodic_sync():
    await client.wait_until_ready()


@client.event
async def on_ready():
    print(f"[BOT] Zalogowano jako {client.user} (ID: {client.user.id}) | Serwer: {GUILD_ID} | Kanał Medal: {MEDAL_CHANNEL_ID}")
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
        await asyncio.sleep(1.5)
        await sync_medal_channel()


@client.event
async def on_message_edit(before: discord.Message, after: discord.Message):
    if after.author.bot:
        return
    if after.channel.id != MEDAL_CHANNEL_ID:
        return
    if after.embeds and (MEDAL_URL_RE.search(after.content or "") or any(
        MEDAL_URL_RE.search(f"{e.url or ''} {e.title or ''} {e.description or ''}")
        for e in after.embeds
    )):
        await sync_medal_channel()


def describe_token_status() -> str:
    if not DISCORD_TOKEN or DISCORD_TOKEN == "TWÓJ_TOKEN_BOTA_DISCORD":
        return "brak tokena (zmienna pusta lub domyślna)"
    parts = DISCORD_TOKEN.split(".")
    return f"token obecny (długość: {len(DISCORD_TOKEN)}, segmenty: {len(parts)})"


def main():
    if not DISCORD_TOKEN or DISCORD_TOKEN == "TWÓJ_TOKEN_BOTA_DISCORD":
        raise SystemExit("Ustaw zmienną środowiskową DISCORD_BOT_TOKEN lub DISCORD_TOKEN przed uruchomieniem bota.")
    print(f"[AUTH] {describe_token_status()}")
    client.run(DISCORD_TOKEN)


if __name__ == "__main__":
    main()
