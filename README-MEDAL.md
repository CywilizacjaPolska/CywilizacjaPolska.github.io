# Automatyczne zczytywanie klipów z kanału Medal do `galeria.html`

Paczka zawiera:
- `galeria.html` — zaktualizowaną galerię z filtrem `🎬 Klipy Medal`, automatycznym doczytywaniem `medal-clips.json` (co 30 sekund) oraz obsługą otwierania klipów Medal.
- `medal-clips.json` — przykładowy plik danych z klipem z kanału `#medal`.
- `medal_discord_bot.py` — skrypt bota Discord (`discord.py`), który monitoruje kanał `#medal`, wyciąga linki `medal.tv` oraz automatycznie dopisuje nowe pozycje do `medal-clips.json`.

## Szybkie uruchomienie bota
1. Zainstaluj zależność: `pip install discord.py`
2. Włącz w Discord Developer Portal uprawnienie **Message Content Intent** dla bota.
3. Ustaw zmienne środowiskowe:
   - `DISCORD_TOKEN` — token bota
   - `MEDAL_CHANNEL_ID` — ID kanału `#medal`
4. Uruchom: `python medal_discord_bot.py`
