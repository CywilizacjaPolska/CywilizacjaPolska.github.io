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
SCREENY_CHANNEL_ID = int(os.getenv("SCREENY_CHANNEL_ID", "1579255713631305900"))
_raw_screeny_ids = os.getenv("SCREENY_CHANNEL_IDS", "1579255713631305900,1302154251811684353")
SCREENY_CHANNEL_IDS = [int(x.strip()) for x in _raw_screeny_ids.split(",") if x.strip().isdigit()]
if SCREENY_CHANNEL_ID > 0 and SCREENY_CHANNEL_ID not in SCREENY_CHANNEL_IDS:
    SCREENY_CHANNEL_IDS.insert(0, SCREENY_CHANNEL_ID)
OUTPUT_JSON_PATH = Path(os.getenv("MEDAL_JSON_PATH", "medal-clips.json"))
POLL_INTERVAL_SECONDS = int(os.getenv("MEDAL_POLL_INTERVAL", "300"))
HISTORY_LIMIT = int(os.getenv("MEDAL_HISTORY_LIMIT", "50"))

MEDAL_URL_RE = re.compile(r"https?://(?:www\.)?medal\.tv/[^\s<>)\']+", re.IGNORECASE)

GAME_KEYWORDS = {
    "valheim": ("Valheim", ["valheim", "drakkar", "ashlands", "mistlands", "odin", "odyn"]),
    "conan": ("Conan Exiles", ["conan", "exiles", "siptah", "wygnancy", "klan"]),
    "enshrouded": ("Enshrouded", ["enshrouded", "embervale", "całun", "calun"]),
    "bannerlord": ("Bannerlord", ["bannerlord", "mount & blade", "mount  blade", "mount-blade", "calradia", "kalradia", "influencer"]),
    "witcher3": (
        "Wiedźmin 3",
        [
            "#witcher3", "#wiedzmin3", "#wiedźmin3",
            "witcher 3", "witcher3", "the witcher 3",
            "wiedźmin 3", "wiedźmin3", "wiedzmin 3", "wiedzmin3",
            "dziki gon", "wild hunt", "geralt", "novigrad", "kaer morhen",
            "skellige", "velen", "białym sadem", "bialym sadem", "toussaint",
            "yennifer", "triss", "ciri",
        ],
    ),
    "bellwright": (
        "Bellwright",
        [
            "#bellwright",
            "bellwright",
        ],
    ),
}




def detect_game_info(text: str, url: str = "", default_key: str = "medal", default_label: str = "Medal.tv") -> tuple[str, str]:
    slug_part = ""
    if url:
        try:
            parsed = urlparse(url)
            m = re.search(r"/games/([^/]+)", parsed.path or "", re.IGNORECASE)
            if m:
                slug_part = m.group(1).replace("-", " ").lower()
        except Exception:
            pass

    haystack = f"{slug_part} {text or ''}".lower()
    for game_key, (label, keywords) in GAME_KEYWORDS.items():
        if any(kw in haystack for kw in keywords):
            return game_key, label

    if slug_part and slug_part not in ("imported clips", "imported-clips", "clips", "clip", "medal"):
        clean_label = re.sub(r"\s+", " ", slug_part).strip().title()[:28]
        clean_key = re.sub(r"[^a-z0-9]+", "-", slug_part).strip("-")[:24] or default_key
        if clean_label:
            return clean_key, clean_label

    return default_key, default_label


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


def clean_medal_title(raw_title: str) -> str:
    title = (raw_title or "").strip()
    if not title:
        return ""
    title = re.sub(r"\s*-\s*Clipped(?:\s+Imported)?\s+with\s+Medal(?:\.tv)?\s*$", "", title, flags=re.IGNORECASE)
    title = re.sub(r"\s*\|\s*Medal(?:\.tv)?\s*$", "", title, flags=re.IGNORECASE)
    title = re.sub(r"\s+", " ", title).strip(" -|")
    return title[:110]


def fetch_remote_medal_title(url: str) -> str:
    clip_id = extract_medal_clip_id(url)
    try:
        import urllib.request
        import urllib.parse

        target_url = f"https://medal.tv/clip/{clip_id}" if clip_id else url
        oembed_url = f"https://medal.tv/api/oembed?url={urllib.parse.quote(target_url, safe='')}"
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
        }

        try:
            req = urllib.request.Request(oembed_url, headers=headers)
            with urllib.request.urlopen(req, timeout=6) as resp:
                if resp.status == 200:
                    payload = json.loads(resp.read().decode("utf-8", errors="replace"))
                    cleaned = clean_medal_title(str(payload.get("title") or ""))
                    if cleaned:
                        return cleaned
        except Exception:
            pass

        for page_url in [url, target_url]:
            try:
                req = urllib.request.Request(page_url, headers=headers)
                with urllib.request.urlopen(req, timeout=7) as resp:
                    if resp.status == 200:
                        html_page = resp.read().decode("utf-8", errors="ignore")
                        og_match = re.search(
                            r"""<meta[^>]+(?:property=["']og:title["']|name=["']twitter:title["'])[^>]+content=["']([^"']+)["']""",
                            html_page,
                            re.IGNORECASE
                        ) or re.search(
                            r"""<meta[^>]+content=["']([^"']+)["'][^>]+(?:property=["']og:title["']|name=["']twitter:title["'])""",
                            html_page,
                            re.IGNORECASE
                        )
                        if og_match and og_match.group(1):
                            cleaned = clean_medal_title(og_match.group(1).replace("&amp;", "&"))
                            if cleaned:
                                return cleaned
            except Exception:
                continue
    except Exception:
        pass
    return ""


async def resolve_medal_title(msg: discord.Message | None, content: str, url: str) -> str:
    cleaned_msg = clean_medal_title(MEDAL_URL_RE.sub("", content or ""))
    if cleaned_msg:
        return cleaned_msg

    if msg is not None:
        for emb in getattr(msg, "embeds", []) or []:
            emb_title = clean_medal_title(getattr(emb, "title", "") or "")
            if emb_title and "record what just happened" not in emb_title.lower():
                return emb_title

    remote_title = await asyncio.to_thread(fetch_remote_medal_title, url)
    if remote_title:
        return remote_title

    return "Klip społeczności Medal"


def extract_title_from_message(content: str, url: str) -> str:
    cleaned = clean_medal_title(MEDAL_URL_RE.sub("", content or ""))
    if cleaned:
        return cleaned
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




def describe_token_status() -> str:
    if not DISCORD_TOKEN or DISCORD_TOKEN == "TWÓJ_TOKEN_BOTA_DISCORD":
        return "brak tokena (zmienna pusta lub domyślna)"
    parts = DISCORD_TOKEN.split(".")
    return f"token obecny (długość: {len(DISCORD_TOKEN)}, segmenty: {len(parts)})"

intents = discord.Intents.default()
intents.message_content = True
client = discord.Client(intents=intents)
sync_lock = asyncio.Lock()



IMAGE_EXT_RE = re.compile(r"\.(?:png|jpe?g|webp|gif)(?:\?.*)?$", re.IGNORECASE)
CDN_IMG_URL_RE = re.compile(r"https?://(?:cdn\.discordapp\.com|media\.discordapp\.net)/[^\s<>)']+", re.IGNORECASE)


def parse_screenshot_caption(raw_content: str, fallback_name: str = "") -> tuple[str, str]:
    default_desc = "Screen wrzucony przez społeczność na Discordzie"
    text = re.sub(r"https?://\S+", "", raw_content or "")
    text = re.sub(r"\s+", " ", text).strip(" -|")

    # Usuń hashtagi z nazwami gier lub tagi z # na końcu/w treści tytułu (np. #bannerlord, #valheim, #conan, #enshrouded itp.)
    text_no_game_tags = re.sub(
        r"\s*#(?:bellwright|witcher3|wiedzmin3|wiedźmin3|the[-_ ]?witcher|wiedzmin|wiedźmin|bannerlord|mount[-_ ]?blade|valheim|conan(?:[-_ ]?exiles)?|enshrouded|[a-z0-9ąćęłńóśźż_-]{2,24})\b",
        "",
        text,
        flags=re.IGNORECASE,
    )
    text_clean = re.sub(r"\s+", " ", text_no_game_tags).strip(" -|:,")

    if text_clean:
        parts = re.split(r"\s*(?:\|\|?|\s+-\s+|\s+—\s+|\s+–\s+|\s*/\s*|\n)\s*", text_clean, maxsplit=1)
        if len(parts) == 2 and parts[0].strip():
            return parts[0].strip(" -|:,")[:110], default_desc
        if len(text_clean) > 55 and " " in text_clean:
            cut = text_clean[:55].rsplit(" ", 1)[0].strip(" -|:,")
            if cut:
                return cut[:110], default_desc
        return text_clean[:110], default_desc

    if fallback_name:
        stem = Path(fallback_name).stem
        if not re.fullmatch(r"[0-9a-fA-F]{8}[-_ ]?[0-9a-fA-F]{4}[-_ ]?[0-9a-fA-F]{4}[-_ ]?[0-9a-fA-F]{4}[-_ ]?[0-9a-fA-F]{12}", stem):
            readable = stem.replace("_", " ").replace("-", " ").strip()
            if readable:
                return readable[:110], default_desc

    return "Screen ze społeczności", default_desc


def is_image_attachment(att: discord.Attachment) -> bool:
    ctype = (att.content_type or "").lower()
    if ctype.startswith("image/"):
        return True
    return bool(IMAGE_EXT_RE.search(att.filename or "") or IMAGE_EXT_RE.search(att.url or ""))


def extract_message_images(msg: discord.Message) -> list[tuple[str, str]]:
    found: list[tuple[str, str]] = []
    seen_local: set[str] = set()

    for att in getattr(msg, "attachments", []) or []:
        if is_image_attachment(att) and att.url:
            clean_u = str(att.url).strip()
            if clean_u not in seen_local:
                seen_local.add(clean_u)
                found.append((clean_u, att.filename or "screen.png"))

    for emb in getattr(msg, "embeds", []) or []:
        for sub in (getattr(emb, "image", None), getattr(emb, "thumbnail", None)):
            sub_url = getattr(sub, "url", None)
            if sub_url and str(sub_url).strip():
                clean_u = str(sub_url).strip()
                if clean_u not in seen_local:
                    seen_local.add(clean_u)
                    found.append((clean_u, "screen.png"))

    for raw_u in CDN_IMG_URL_RE.findall(msg.content or ""):
        clean_u = raw_u.rstrip(".,!?;:)>]").strip()
        if clean_u and clean_u not in seen_local:
            seen_local.add(clean_u)
            fname = urlparse(clean_u).path.split("/")[-1] or "screen.png"
            found.append((clean_u, fname))

    return found


def _entry_type(entry: dict) -> str:
    t = str(entry.get("type") or entry.get("kind") or "").strip().lower()
    if t in ("image", "photo", "screenshot", "screen"):
        return "image"
    return "medal"


def _entry_dedup_key(entry_type: str, u: str) -> str:
    u_clean = (u or "").strip()
    if not u_clean:
        return ""
    if entry_type == "medal":
        cid = extract_medal_clip_id(u_clean).lower()
        if cid:
            return f"medal:id:{cid}"
    return f"{entry_type}:{u_clean.split('?', 1)[0].rstrip('/').lower()}"


async def _get_channel_safe(channel_id: int):
    if channel_id <= 0:
        return None
    ch = client.get_channel(channel_id)
    if ch is not None:
        return ch
    try:
        return await client.fetch_channel(channel_id)
    except Exception as exc:
        print(f"[ERR] Nie udało się pobrać kanału {channel_id}: {exc}")
        return None




def _check_media_url_alive(url: str) -> bool:
    u = (url or "").strip()
    if not u.startswith(("http://", "https://")):
        return False
    try:
        import urllib.request
        import urllib.error

        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
        }
        req = urllib.request.Request(u, headers=headers, method="HEAD")
        try:
            with urllib.request.urlopen(req, timeout=6) as resp:
                return 200 <= resp.status < 400
        except urllib.error.HTTPError as he:
            if he.code in (404, 410):
                return False
            if he.code in (403, 405):
                # Dla Discord CDN / niektórych serwerów HEAD może zwrócić 403/405 przy poprawnym GET
                try:
                    req_get = urllib.request.Request(u, headers=headers, method="GET")
                    with urllib.request.urlopen(req_get, timeout=6) as resp_g:
                        return 200 <= resp_g.status < 400
                except urllib.error.HTTPError as he2:
                    if he2.code in (404, 410):
                        return False
                    # Jeśli to link cdn.discordapp.com, wygasły podpis ?ex= może dawać 403 — nie kasujemy go pochopnie, jeśli wiadomość jest na kanale
                    if "cdn.discordapp.com" in u or "media.discordapp.net" in u:
                        return True
                    return he2.code != 403
            return True
    except Exception:
        return True


async def sync_all_media() -> int:
    async with sync_lock:
        existing = load_existing_clips(OUTPUT_JSON_PATH)
        seen_urls = {str(item.get("url", "")).strip() for item in existing}
        seen_keys = {
            _entry_dedup_key(_entry_type(item), str(item.get("url", "")))
            for item in existing
            if str(item.get("url", "")).strip()
        }
        added_count = 0
        updated_existing = False
        new_items: list[dict] = []

        medal_scanned_ok = False
        active_medal_keys: set[str] = set()
        active_medal_msg_ids: set[str] = set()

        medal_channel = await _get_channel_safe(MEDAL_CHANNEL_ID)
        if medal_channel is not None:
            medal_scanned_ok = True
            async for msg in medal_channel.history(limit=HISTORY_LIMIT):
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

                active_medal_msg_ids.add(str(msg.id))
                for raw_url in urls:
                    clean_url = raw_url.rstrip(".,!?;:")
                    clip_key = _entry_dedup_key("medal", clean_url)
                    if clip_key:
                        active_medal_keys.add(clip_key)
                    title = await resolve_medal_title(msg, msg.content or "", clean_url)
                    real_thumb = await resolve_medal_thumbnail(clean_url, msg)
                    game_key, game_label = detect_game_info(
                        f"{combined_text} {title}",
                        clean_url,
                        default_key="medal",
                        default_label="Medal.tv",
                    )

                    if clean_url in seen_urls or (clip_key and clip_key in seen_keys):
                        for item in existing:
                            if _entry_type(item) != "medal":
                                continue
                            item_url = str(item.get("url", "")).strip()
                            if item_url == clean_url or (clip_key and _entry_dedup_key("medal", item_url) == clip_key):
                                cur_thumb = str(item.get("thumb") or "").strip()
                                if real_thumb and real_thumb != cur_thumb:
                                    item["thumb"] = real_thumb
                                    item["posterUrl"] = real_thumb
                                    updated_existing = True

                                cur_title = str(item.get("title") or "").strip()
                                clip_id = extract_medal_clip_id(clean_url)
                                looks_like_id = bool(clip_id and cur_title.replace(" ", "").lower() == clip_id.replace("_", "").lower())
                                if not cur_title or looks_like_id or cur_title == "Klip społeczności Medal":
                                    if title and title != cur_title and title.replace(" ", "").lower() != (clip_id or "").replace("_", "").lower():
                                        item["title"] = title
                                        updated_existing = True

                                if game_key != "medal" and (
                                    item.get("game") in (None, "", "medal")
                                    or item.get("gameLabel") in (None, "", "Medal.tv", "Medal")
                                ):
                                    item["game"] = game_key
                                    item["gameLabel"] = game_label
                                    updated_existing = True
                        continue

                    seen_urls.add(clean_url)
                    if clip_key:
                        seen_keys.add(clip_key)

                    if real_thumb:
                        new_items.append({
                            "id": f"discord-{msg.id}-{len(new_items) + 1}",
                            "type": "medal",
                            "title": title,
                            "description": "Klip z kanału #medal na Discordzie.",
                            "game": game_key,
                            "gameLabel": game_label,
                            "author": author_name,
                            "date": date_str,
                            "url": clean_url,
                            "thumb": real_thumb,
                            "posterUrl": real_thumb
                        })
                        added_count += 1

        screeny_scanned_ok = False
        active_image_keys: set[str] = set()
        active_screen_msg_ids: set[str] = set()
        scanned_screen_channels = 0

        for ch_id in SCREENY_CHANNEL_IDS:
            screeny_channel = await _get_channel_safe(ch_id)
            if screeny_channel is None:
                continue
            scanned_screen_channels += 1
            print(f"[INFO] Skanuję kanał screenów {ch_id} (limit: {HISTORY_LIMIT})")
            async for msg in screeny_channel.history(limit=HISTORY_LIMIT):
                images = extract_message_images(msg)
                if not images:
                    continue

                author_name = (
                    getattr(msg.author, "display_name", None)
                    or getattr(msg.author, "global_name", None)
                    or msg.author.name
                    or "Gracz"
                )
                date_str = format_polish_date(msg.created_at)

                active_screen_msg_ids.add(str(msg.id))
                for idx, (img_url, filename) in enumerate(images, start=1):
                    title, desc = parse_screenshot_caption(msg.content or "", filename)
                    game_key, game_label = detect_game_info(
                        f"{msg.content or ''} {title} {desc} {filename}",
                        img_url,
                        default_key="screen",
                        default_label="Screen",
                    )
                    img_key = _entry_dedup_key("image", img_url)
                    if img_key:
                        active_image_keys.add(img_key)
                    msg_prefix = f"screen-{msg.id}-"
                    if img_url in seen_urls or (img_key and img_key in seen_keys) or any(str(it.get("id") or "").startswith(msg_prefix) for it in existing):
                        for item in existing:
                            if _entry_type(item) != "image":
                                continue
                            item_id = str(item.get("id") or "").strip()
                            item_url = str(item.get("url", "")).strip()
                            if item_id == f"screen-{msg.id}-{idx}" or item_url == img_url or (img_key and _entry_dedup_key("image", item_url) == img_key):
                                if str(item.get("thumb") or "").strip() != img_url:
                                    item["url"] = img_url
                                    item["thumb"] = img_url
                                    item["posterUrl"] = img_url
                                    updated_existing = True
                                if item.get("description") != desc:
                                    item["description"] = desc
                                    updated_existing = True
                                cur_t = str(item.get("title") or "").strip()
                                cleaned_cur_t = re.sub(
                                    r"\s*#(?:bellwright|witcher3|wiedzmin3|wiedźmin3|the[-_ ]?witcher|wiedzmin|wiedźmin|bannerlord|mount[-_ ]?blade|valheim|conan(?:[-_ ]?exiles)?|enshrouded|[a-z0-9ąćęłńóśźż_-]{2,24})\b",
                                    "",
                                    cur_t,
                                    flags=re.IGNORECASE,
                                )
                                cleaned_cur_t = re.sub(r"\s+", " ", cleaned_cur_t).strip(" -|:,")
                                if cleaned_cur_t and cleaned_cur_t != cur_t:
                                    item["title"] = cleaned_cur_t
                                    updated_existing = True
                                elif msg.content and msg.content.strip() and item.get("title") != title:
                                    item["title"] = title
                                    updated_existing = True
                                if game_key != "screen" and (
                                    item.get("game") in (None, "", "screen", "image")
                                    or item.get("gameLabel") in (None, "", "Screen", "Image")
                                ):
                                    item["game"] = game_key
                                    item["gameLabel"] = game_label
                                    updated_existing = True
                        continue

                    seen_urls.add(img_url)
                    if img_key:
                        seen_keys.add(img_key)

                    new_items.append({
                        "id": f"screen-{msg.id}-{idx}",
                        "type": "image",
                        "title": title,
                        "description": desc,
                        "game": game_key,
                        "gameLabel": game_label,
                        "author": author_name,
                        "date": date_str,
                        "url": img_url,
                        "thumb": img_url,
                        "posterUrl": img_url
                    })
                    added_count += 1

        screeny_scanned_ok = (scanned_screen_channels == len(SCREENY_CHANNEL_IDS) and scanned_screen_channels > 0)

        # Usuwamy wpisy usunięte z Discorda oraz linki, które przestały działać (403/404/410)
        removed_count = 0
        filtered_existing: list[dict] = []
        for entry in existing:
            e_type = _entry_type(entry)
            e_id = str(entry.get("id") or "").strip()
            e_url = str(entry.get("url") or "").strip()
            e_thumb = str(entry.get("thumb") or entry.get("posterUrl") or e_url).strip()
            e_key = _entry_dedup_key(e_type, e_url)

            if not e_thumb:
                removed_count += 1
                continue

            # 1. Jeśli wiadomość została usunięta z Discorda (w obrębie skanowanej historii kanału)
            if e_type == "medal" and medal_scanned_ok and e_id.startswith("discord-"):
                msg_part = e_id.split("-")[1] if len(e_id.split("-")) >= 2 else ""
                if (e_key and e_key not in active_medal_keys) and (not msg_part or msg_part not in active_medal_msg_ids):
                    removed_count += 1
                    print(f"[DEL] Usunięto klip (brak na Discordzie): {entry.get('title') or e_url}")
                    continue

            if e_type == "image" and screeny_scanned_ok and e_id.startswith("screen-"):
                msg_part = e_id.split("-")[1] if len(e_id.split("-")) >= 2 else ""
                if (e_key and e_key not in active_image_keys) and (not msg_part or msg_part not in active_screen_msg_ids):
                    removed_count += 1
                    print(f"[DEL] Usunięto screen (brak na Discordzie): {entry.get('title') or e_url}")
                    continue

            # 2. Sprawdzenie czy link do obrazka / miniatury nadal działa (nie wygasł / nie został skasowany)
            is_alive = await asyncio.to_thread(_check_media_url_alive, e_thumb)
            if not is_alive:
                removed_count += 1
                print(f"[DEL] Usunięto niedziałający zasób ({e_type}): {entry.get('title') or e_url}")
                continue

            filtered_existing.append(entry)

        if new_items or updated_existing or removed_count > 0:
            deduped_merged: list[dict] = []
            merged_keys: set[str] = set()
            for entry in (new_items + filtered_existing):
                e_type = _entry_type(entry)
                e_url = str(entry.get("url") or "").strip()
                e_thumb = str(entry.get("thumb") or entry.get("posterUrl") or e_url).strip()
                if not e_thumb:
                    continue
                if "type" not in entry:
                    entry["type"] = e_type
                e_key = _entry_dedup_key(e_type, e_url)
                if e_key and e_key in merged_keys:
                    continue
                if e_key:
                    merged_keys.add(e_key)
                deduped_merged.append(entry)

            save_clips(OUTPUT_JSON_PATH, deduped_merged)
            print(f"[OK] Zapisano zmiany w {OUTPUT_JSON_PATH} (nowych: {added_count}, usuniętych: {removed_count}, zaktualizowano: {updated_existing})")
        else:
            print(f"[INFO] Brak zmian do zapisania (kanały screenów: {SCREENY_CHANNEL_IDS})")

        return added_count


async def _unused_orig_sync_medal_channel() -> int:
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
        def _clip_dedup_key(u: str) -> str:
            u_clean = (u or "").strip()
            cid = extract_medal_clip_id(u_clean).lower()
            if cid:
                return f"id:{cid}"
            return u_clean.split("?", 1)[0].rstrip("/").lower()

        seen_urls = {str(item.get("url", "")).strip() for item in existing}
        seen_keys = {_clip_dedup_key(str(item.get("url", ""))) for item in existing if str(item.get("url", "")).strip()}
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
                clip_key = _clip_dedup_key(clean_url)
                if clean_url in seen_urls or (clip_key and clip_key in seen_keys):
                    for item in existing:
                        item_url = str(item.get("url", "")).strip()
                        if item_url == clean_url or (clip_key and _clip_dedup_key(item_url) == clip_key):
                            cur_thumb = str(item.get("thumb") or "").strip()
                            refreshed = await resolve_medal_thumbnail(clean_url, msg)
                            if refreshed and refreshed != cur_thumb:
                                item["thumb"] = refreshed
                                item["posterUrl"] = refreshed
                                updated_existing = True

                            cur_title = str(item.get("title") or "").strip()
                            clip_id = extract_medal_clip_id(clean_url)
                            looks_like_id = bool(clip_id and cur_title.replace(" ", "").lower() == clip_id.replace("_", "").lower())
                            if not cur_title or looks_like_id or cur_title == "Klip społeczności Medal":
                                resolved_t = await resolve_medal_title(msg, msg.content or "", clean_url)
                                if resolved_t and resolved_t != cur_title and resolved_t.replace(" ", "").lower() != (clip_id or "").replace("_", "").lower():
                                    item["title"] = resolved_t
                                    updated_existing = True
                    continue

                seen_urls.add(clean_url)
                if clip_key:
                    seen_keys.add(clip_key)
                game_key, game_label = detect_game(combined_text)
                title = await resolve_medal_title(msg, msg.content or "", clean_url)
                real_thumb = await resolve_medal_thumbnail(clean_url, msg)

                if real_thumb:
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
            deduped_merged: list[dict] = []
            merged_keys: set[str] = set()
            for entry in (new_items + existing):
                e_url = str(entry.get("url") or "").strip()
                e_thumb = str(entry.get("thumb") or entry.get("posterUrl") or "").strip()
                if not e_thumb:
                    updated_existing = True
                    continue
                e_key = _clip_dedup_key(e_url)
                if e_key and e_key in merged_keys:
                    continue
                if e_key:
                    merged_keys.add(e_key)
                deduped_merged.append(entry)
            save_clips(OUTPUT_JSON_PATH, deduped_merged)
            print(f"[OK] Zapisano zmiany w {OUTPUT_JSON_PATH} (nowych: {added_count}, zaktualizowano istniejące: {updated_existing})")

        return added_count


@tasks.loop(seconds=POLL_INTERVAL_SECONDS)
async def periodic_sync():
    await sync_all_media()


@periodic_sync.before_loop
async def before_periodic_sync():
    await client.wait_until_ready()


@client.event
async def on_ready():
    print(f"[BOT] Zalogowano jako {client.user} (ID: {client.user.id}) | Serwer: {GUILD_ID} | Kanał Medal: {MEDAL_CHANNEL_ID}")
    await sync_all_media()
    if not periodic_sync.is_running():
        periodic_sync.start()


@client.event
async def on_message(message: discord.Message):
    if message.author.bot:
        return
    if message.channel.id in SCREENY_CHANNEL_IDS:
        if extract_message_images(message):
            await asyncio.sleep(1.0)
            await sync_all_media()
        return
    if message.channel.id != MEDAL_CHANNEL_ID:
        return
    if MEDAL_URL_RE.search(message.content or "") or any(
        MEDAL_URL_RE.search(f"{e.url or ''} {e.title or ''} {e.description or ''}")
        for e in message.embeds
    ):
        await asyncio.sleep(1.5)
        await sync_all_media()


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
        await sync_all_media()




@client.event
async def on_raw_message_delete(payload: discord.RawMessageDeleteEvent):
    if payload.channel_id == MEDAL_CHANNEL_ID or payload.channel_id in SCREENY_CHANNEL_IDS:
        await sync_all_media()


def main():
    if not DISCORD_TOKEN or DISCORD_TOKEN == "TWÓJ_TOKEN_BOTA_DISCORD":
        raise SystemExit("Ustaw zmienną środowiskową DISCORD_TOKEN przed uruchomieniem bota.")
    client.run(DISCORD_TOKEN)


if __name__ == "__main__":
    main()
