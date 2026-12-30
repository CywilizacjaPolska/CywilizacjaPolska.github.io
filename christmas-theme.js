(function () {
  // =========================================================
  // JEDYNY GŁÓWNY WYŁĄCZNIK ŚWIĄTECZNY — CYWILIZACJA POLSKA
  // Zmień `enabled` na `false`, aby wyłączyć wszystkie efekty jednym ruchem!
  // =========================================================
  const CP_CHRISTMAS_CONFIG = {
    enabled: true,                  // główny przełącznik na całą stronę
    showUserToggle: true,           // przycisk w lewym dolnym rogu dla odwiedzających
    enableSnow: true,               // wielowarstwowy padający śnieg (bliski, średni, daleki + rozmycie)
    enableGoldEmbers: true,         // ciepłe złote iskry z paleniska
    enableTopFrostLine: true,       // subtelna lodowo-złota linia szronu na samej górze
    enableNavLights: true,          // delikatne lampeczki na dole paska nawigacji (nav)
    enableBoxSnowCaps: true,        // smukły śnieg z błękitno-lodowym nawisem (nie zasłania napisów i plakietek)
    enableFooterWinterFx: true,     // śnieg + kolorowe lampki wektorowe w footerze
    enableHeroAndDiscordFx: true,   // zimowy podpis w hero + lodowo-złoty szron na panelu Discord
    enableServerCardFx: true,       // plakietka „❄️ Zima” + szron na kartach serwerów (bez śniegu na herbach)
    enableServerHolidayRichFx: true,// wyważone świąteczne akcenty na kartach serwerów (szron, poświata, dopisek)
    enableLiveAndVoiceFx: true,     // odznaka przy sekcji LIVE + ciepły blask paleniska przy Strefie Głosowej
    enableStepsAndBannerFx: true,   // zimowa poświata na krokach 01-03, lampki nad banerem i baner końcowy
    enableCtaShimmer: true,         // powolny złoto-lodowy połysk na głównych przyciskach CTA
    enableHolidayButtons: true,     // świąteczna paleta kolorów i poświat przycisków (szmaragd + karmazyn + szampańskie złoto)
    enableBannerGarland: true,
    enableMidAndFooterBgFx: true,   // świąteczna atmosfera tła w środkowej sekcji strony i w footerze
    enableHolidayPreloader: true,     // świąteczny efekt preloadera przy wejściu na stronę
    enableLogoWinterFx: true,         // zimowo-świąteczna oprawa logo (czapka Mikołaja, szron, gwiazdki i połysk)
    storageKey: 'cp_holiday_climate_enabled',
    legacyKey: 'cp_holiday_snow_enabled'
  };

  if (!CP_CHRISTMAS_CONFIG.enabled) {
    document.documentElement.classList.add('winter-mode-off');
    document.documentElement.classList.remove('cp-christmas-active');
    const existingCanvas = document.getElementById('cp-snow-canvas');
    const existingBtn = document.getElementById('cp-holiday-toggle');
    if (existingCanvas) existingCanvas.remove();
    if (existingBtn) existingBtn.remove();
    return;
  }

  document.documentElement.classList.add('cp-christmas-active');

  // =========================================================
  // ŚWIĄTECZNY PRELOADER v4 (PEWNY EFEKT PRZY ZMIANIE PODSTRON)
  // =========================================================
  (function initHolidayPreloader() {
    if (!CP_CHRISTMAS_CONFIG.enableHolidayPreloader) return;
    if (window.__cpHolidayPreloaderInit) return;
    window.__cpHolidayPreloaderInit = true;

    const NAV_FLAG_KEY = 'cp_xmas_nav_preloader_pending';
    const NAV_NAME_PREFIX = 'CP_XMAS_NAV_PRELOADER:';

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function isWinterDisabled() {
      if (document.documentElement.classList.contains('winter-mode-off')) return true;
      try {
        const saved = localStorage.getItem(CP_CHRISTMAS_CONFIG.storageKey);
        if (saved === '0') return true;
        if (saved === null && localStorage.getItem(CP_CHRISTMAS_CONFIG.legacyKey) === '0') return true;
      } catch (_) {}
      return false;
    }

    function consumePendingNavFlag() {
      let found = false;
      try {
        if (sessionStorage.getItem(NAV_FLAG_KEY) === '1') {
          sessionStorage.removeItem(NAV_FLAG_KEY);
          found = true;
        }
      } catch (_) {}

      try {
        if (typeof window.name === 'string' && window.name.indexOf(NAV_NAME_PREFIX) === 0) {
          const payload = window.name.slice(NAV_NAME_PREFIX.length);
          const parts = payload.split('|');
          const ts = Number(parts[0] || 0);
          window.name = parts.slice(1).join('|') || '';
          if (Date.now() - ts < 8000) {
            found = true;
          }
        }
      } catch (_) {}

      return found;
    }

    function setPendingNavFlag() {
      try {
        sessionStorage.setItem(NAV_FLAG_KEY, '1');
      } catch (_) {}

      try {
        const cleanOldName = typeof window.name === 'string' && window.name.indexOf(NAV_NAME_PREFIX) === 0
          ? ''
          : (window.name || '');
        window.name = NAV_NAME_PREFIX + String(Date.now()) + '|' + cleanOldName;
      } catch (_) {}
    }

    if (prefersReducedMotion) return;

    const preloaderCss = document.createElement('style');
    preloaderCss.id = 'cp-holiday-preloader-styles';
    preloaderCss.textContent = `
      #cp-holiday-preloader {
        position: fixed !important;
        inset: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        z-index: 2147483647 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 20px;
        opacity: 1;
        visibility: visible;
        transform: scale(1);
        background:
          radial-gradient(ellipse 72% 46% at 50% 36%, rgba(245, 158, 11, 0.2), transparent 65%),
          radial-gradient(circle at 18% 24%, rgba(186, 230, 253, 0.14), transparent 48%),
          radial-gradient(circle at 82% 76%, rgba(125, 211, 252, 0.1), transparent 52%),
          linear-gradient(180deg, #060911 0%, #090d16 55%, #05080f 100%) !important;
        transition: opacity 0.42s ease, visibility 0.42s ease, transform 0.42s ease;
      }

      #cp-holiday-preloader::before {
        content: "";
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: 2px;
        background: linear-gradient(90deg, transparent, rgba(186, 230, 253, 0.88), rgba(250, 204, 21, 0.92), rgba(186, 230, 253, 0.88), transparent);
        box-shadow: 0 0 16px rgba(186, 230, 253, 0.48);
        pointer-events: none;
      }

      #cp-holiday-preloader.is-hiding {
        opacity: 0 !important;
        visibility: hidden !important;
        transform: scale(1.02);
        pointer-events: none !important;
      }

      .cp-xmas-preloader-card {
        position: relative;
        width: 100%;
        max-width: 390px;
        text-align: center;
        padding: 2rem 2.1rem;
        border-radius: 18px;
        background: linear-gradient(160deg, rgba(16, 24, 40, 0.96), rgba(8, 12, 21, 0.98));
        border: 1px solid rgba(229, 185, 78, 0.42);
        box-shadow:
          0 24px 56px rgba(0, 0, 0, 0.72),
          0 0 32px rgba(229, 185, 78, 0.18),
          inset 0 1px 0 rgba(224, 242, 254, 0.24);
      }

      .cp-xmas-preloader-crest {
        position: relative;
        width: 62px;
        height: 62px;
        margin: 0 auto 1rem;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle, rgba(245, 158, 11, 0.24), rgba(15, 23, 42, 0.92));
        border: 1px solid rgba(250, 204, 21, 0.54);
        box-shadow: 0 0 24px rgba(250, 204, 21, 0.25);
      }

      .cp-xmas-preloader-star {
        font-size: 1.45rem;
        color: #fde047;
        text-shadow: 0 0 14px rgba(253, 224, 71, 0.65);
        animation: cpPreloaderStarPulse 1.8s ease-in-out infinite;
      }

      .cp-xmas-preloader-flake {
        position: absolute;
        top: -5px;
        right: -5px;
        font-size: 1rem;
        filter: drop-shadow(0 0 6px rgba(186, 230, 253, 0.7));
        animation: cpPreloaderFlakeSpin 5.5s linear infinite;
      }

      .cp-xmas-preloader-eyebrow {
        font-size: 0.72rem;
        font-weight: 800;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #bae6fd;
        margin-bottom: 0.38rem;
      }

      .cp-xmas-preloader-title {
        font-family: 'Cinzel', Georgia, serif;
        font-size: 1.28rem;
        font-weight: 700;
        color: #f8fafc;
        margin-bottom: 0.45rem;
      }

      .cp-xmas-preloader-sub {
        font-size: 0.8rem;
        color: #cbd5e1;
        margin-bottom: 1.2rem;
      }

      .cp-xmas-preloader-bar {
        width: 100%;
        max-width: 240px;
        height: 4px;
        margin: 0 auto;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        overflow: hidden;
      }

      .cp-xmas-preloader-bar-fill {
        display: block;
        width: 45%;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #bae6fd, #facc15, #e5b94e);
        animation: cpPreloaderBarSweep 1.2s ease-in-out infinite;
      }

      @keyframes cpPreloaderStarPulse {
        0%, 100% { transform: scale(0.95); opacity: 0.85; }
        50% { transform: scale(1.12); opacity: 1; }
      }

      @keyframes cpPreloaderFlakeSpin {
        to { transform: rotate(360deg); }
      }

      @keyframes cpPreloaderBarSweep {
        0% { transform: translateX(-110%); width: 45%; }
        50% { transform: translateX(85%); width: 65%; }
        100% { transform: translateX(220%); width: 45%; }
      }

      html.winter-mode-off #cp-holiday-preloader {
        display: none !important;
      }
    `;

    let hideTimer = null;
    let maxSafetyTimer = null;

    function buildOverlayMarkup(isSubpageEntry) {
      return `
        <div class="cp-xmas-preloader-card">
          <div class="cp-xmas-preloader-crest">
            <span class="cp-xmas-preloader-star">✦</span>
            <span class="cp-xmas-preloader-flake">❄️</span>
          </div>
          <div class="cp-xmas-preloader-eyebrow">Zimowa odsłona · Cywilizacja Polska</div>
          <div class="cp-xmas-preloader-title">${isSubpageEntry ? 'Przechodzimy na podstronę...' : 'Rozpalamy palenisko...'}</div>
          <div class="cp-xmas-preloader-sub">${isSubpageEntry ? 'Ładujemy nową podstronę w zimowej oprawie' : 'Przygotowujemy śnieżne szlaki i biesiadę'}</div>
          <div class="cp-xmas-preloader-bar">
            <span class="cp-xmas-preloader-bar-fill"></span>
          </div>
        </div>
      `;
    }

    function getOrCreateOverlay(isSubpageEntry) {
      if (!document.getElementById('cp-holiday-preloader-styles')) {
        (document.head || document.documentElement).appendChild(preloaderCss);
      }
      let overlay = document.getElementById('cp-holiday-preloader');
      if (!overlay && document.body) {
        overlay = document.createElement('div');
        overlay.id = 'cp-holiday-preloader';
        overlay.setAttribute('aria-hidden', 'true');
        overlay.innerHTML = buildOverlayMarkup(isSubpageEntry);
        document.body.appendChild(overlay);
      } else if (overlay) {
        overlay.innerHTML = buildOverlayMarkup(isSubpageEntry);
      }
      return overlay;
    }

    function clearTimers() {
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
      if (maxSafetyTimer) {
        window.clearTimeout(maxSafetyTimer);
        maxSafetyTimer = null;
      }
    }

    function hidePreloaderImmediate() {
      clearTimers();
      const overlay = document.getElementById('cp-holiday-preloader');
      if (!overlay) return;
      overlay.classList.add('is-hiding');
      window.setTimeout(() => {
        const current = document.getElementById('cp-holiday-preloader');
        if (current && current.classList.contains('is-hiding') && current.parentNode) {
          current.parentNode.removeChild(current);
        }
      }, 450);
    }

    function scheduleHide(holdMs, safetyMs) {
      clearTimers();
      hideTimer = window.setTimeout(hidePreloaderImmediate, holdMs);
      maxSafetyTimer = window.setTimeout(hidePreloaderImmediate, safetyMs || 1800);
    }

    function showPreloader(isSubpageEntry) {
      if (isWinterDisabled()) {
        hidePreloaderImmediate();
        return;
      }
      const overlay = getOrCreateOverlay(isSubpageEntry);
      if (!overlay) return;
      overlay.classList.remove('is-hiding');
      if (isSubpageEntry) {
        scheduleHide(550, 1600);
      } else {
        scheduleHide(450, 1600);
      }
    }

    const cameFromSubpageLink = consumePendingNavFlag();

    if (document.body) {
      showPreloader(cameFromSubpageLink);
    } else {
      document.addEventListener('DOMContentLoaded', () => showPreloader(cameFromSubpageLink), { once: true });
    }

    window.addEventListener('load', () => {
      if (cameFromSubpageLink) {
        scheduleHide(550, 1600);
      } else {
        scheduleHide(420, 1600);
      }
    }, { once: true });

    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        showPreloader(true);
      }
    });

    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (typeof event.button === 'number' && event.button !== 0) return;

      const anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null;
      if (!anchor) return;

      const hrefAttr = (anchor.getAttribute('href') || '').trim();
      if (
        !hrefAttr ||
        hrefAttr.startsWith('#') ||
        hrefAttr.startsWith('mailto:') ||
        hrefAttr.startsWith('tel:') ||
        hrefAttr.startsWith('javascript:')
      ) {
        return;
      }

      if (anchor.hasAttribute('download') || anchor.getAttribute('target') === '_blank') {
        return;
      }

      let targetUrl;
      try {
        targetUrl = new URL(anchor.href, window.location.href);
      } catch (_) {
        return;
      }

      if (targetUrl.origin !== window.location.origin) return;

      const samePageHashOnly =
        targetUrl.pathname === window.location.pathname &&
        targetUrl.search === window.location.search &&
        targetUrl.hash !== '';
      if (samePageHashOnly) return;

      setPendingNavFlag();
      showPreloader(true);
      scheduleHide(900, 1600);
    }, true);
  })();

  const styleEl = document.createElement('style');
  styleEl.id = 'cp-christmas-dynamic-styles';
  styleEl.textContent = `
    /* Górna lodowo-złota linia szronu */
    .cp-christmas-active:not(.winter-mode-off) .cp-top-frost-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      z-index: 1005;
      pointer-events: none;
      background: linear-gradient(90deg, transparent, rgba(186, 230, 253, 0.8), rgba(250, 204, 21, 0.85), rgba(186, 230, 253, 0.8), transparent);
      box-shadow: 0 0 14px rgba(186, 230, 253, 0.4);
    }

    /* Śnieg + girlanda lampek na górnej krawędzi footera (wyrównana, nie nachodzi na kolumny) */
    .cp-christmas-active:not(.winter-mode-off) .site-footer.cp-xmas-footer-host {
      position: relative;
      overflow: visible;
    }

    .cp-footer-snow-layer {
      position: absolute;
      top: -4px;
      left: 0;
      right: 0;
      height: 28px;
      pointer-events: none;
      z-index: 6;
      background-image: url("footer-snow-vector.svg");
      background-repeat: no-repeat;
      background-position: top center;
      background-size: 100% 100%;
    }

    .cp-footer-lights-layer {
      position: absolute;
      top: 2px;
      left: 0;
      right: 0;
      height: 32px;
      pointer-events: none;
      z-index: 7;
      background-image: url("footer-lights-vector.svg");
      background-repeat: no-repeat;
      background-position: top center;
      background-size: 100% 100%;
      animation: cpFooterLightsPulse 4.2s ease-in-out infinite;
    }

    @keyframes cpFooterLightsPulse {
      0%, 100% { opacity: 0.86; }
      50% { opacity: 1; }
    }

    /* Lampeczki na dole paska nawigacji (.site-header) */
    .cp-nav-garland {
      position: absolute;
      left: 0;
      right: 0;
      bottom: -8px;
      height: 12px;
      display: flex;
      justify-content: space-around;
      align-items: flex-start;
      padding: 0 18px;
      pointer-events: none;
      z-index: 1002;
      overflow: hidden;
    }

    .cp-nav-garland::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, transparent, rgba(212, 160, 23, 0.35), rgba(186, 230, 253, 0.3), rgba(212, 160, 23, 0.35), transparent);
    }

    .cp-nav-bulb {
      position: relative;
      width: 6px;
      height: 9px;
      margin-top: 1px;
      border-radius: 50% 50% 45% 45%;
      background: #fde047;
      box-shadow: 0 2px 8px rgba(250, 204, 21, 0.78);
      animation: cpNavBulbTwinkle 3.4s ease-in-out infinite;
      flex-shrink: 0;
    }

    .cp-nav-bulb::before {
      content: "";
      position: absolute;
      top: -2px;
      left: 1.5px;
      width: 3px;
      height: 2px;
      border-radius: 1px;
      background: #475569;
    }

    .cp-nav-bulb:nth-child(4n + 2) {
      background: #bae6fd;
      box-shadow: 0 2px 9px rgba(125, 211, 252, 0.82);
      animation-delay: -0.9s;
    }

    .cp-nav-bulb:nth-child(4n + 3) {
      background: #fbbf24;
      box-shadow: 0 2px 8px rgba(245, 158, 11, 0.8);
      animation-delay: -1.8s;
    }

    .cp-nav-bulb:nth-child(4n) {
      background: #fef9c3;
      box-shadow: 0 2px 8px rgba(254, 249, 195, 0.75);
      animation-delay: -2.6s;
    }

    @keyframes cpNavBulbTwinkle {
      0%, 100% { opacity: 0.5; }
      50% { opacity: 0.96; }
    }

    /* Smukły śnieg z błękitno-lodowym nawisem */
    .cp-christmas-active:not(.winter-mode-off) .cp-snow-drift-box {
      position: relative;
    }

    .cp-snow-cap-overlay {
      position: absolute;
      top: -2px;
      left: 0;
      right: 0;
      width: 100%;
      height: 24px;
      pointer-events: none;
      z-index: 8;
      background-image: url("box-snow-vector.svg");
      background-repeat: no-repeat;
      background-position: top center;
      background-size: 100% 100%;
      opacity: 0.92;
    }

    .cp-snow-cap-overlay--subtle {
      top: -2px;
      left: 0;
      right: 0;
      width: 100%;
      height: 17px;
      opacity: 0.8;
    }

    /* Wyłączenie śniegu na kartach galerii i Discorda, żeby nie zasłaniał plakietek */
    .discord-custom-banner .cp-snow-cap-overlay,
    .lanyard-user-box .cp-snow-cap-overlay,
    .custom-card1 .cp-snow-cap-overlay,
    .custom-card .cp-snow-cap-overlay,
    .showcase-spot .cp-snow-cap-overlay,
    .gal-filters-sticky .cp-snow-cap-overlay,
    .gal-filters-wrap .cp-snow-cap-overlay {
      display: none !important;
    }

    /* Zimowa plakietka w Hero */
    .cp-xmas-hero-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      margin-bottom: 12px;
      padding: 5px 14px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.78);
      border: 1px solid rgba(186, 230, 253, 0.35);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.14);
      color: #fde68a;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      backdrop-filter: blur(6px);
    }

    /* Zimowy szron na panelu Discord w Hero */
    .cp-christmas-active:not(.winter-mode-off) .hero-discord-box.cp-xmas-frost-panel {
      border-color: rgba(186, 230, 253, 0.38) !important;
      box-shadow:
        0 18px 42px rgba(0, 0, 0, 0.58),
        0 0 24px rgba(147, 197, 253, 0.12),
        inset 0 1px 0 rgba(224, 242, 254, 0.3) !important;
    }

    .cp-xmas-discord-note {
      margin-top: 0.75rem;
      padding-top: 0.65rem;
      border-top: 1px solid rgba(186, 230, 253, 0.14);
      text-align: center;
      font-size: 0.76rem;
      color: #cbd5e1;
      letter-spacing: 0.02em;
    }

    /* Karty serwerów */
    .cp-server-winter-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-left: 7px;
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 0.66rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: #fde68a;
      background: linear-gradient(135deg, rgba(212, 160, 23, 0.24), rgba(125, 211, 252, 0.15));
      border: 1px solid rgba(250, 204, 21, 0.45);
      box-shadow: 0 0 10px rgba(250, 204, 21, 0.18);
      vertical-align: middle;
      pointer-events: none;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-forge-card.cp-xmas-server-rich,
    .cp-christmas-active:not(.winter-mode-off) .cp-server-card.cp-xmas-server-rich {
      box-shadow:
        0 14px 34px rgba(0, 0, 0, 0.5),
        0 0 20px rgba(186, 230, 253, 0.14),
        0 0 10px rgba(250, 204, 21, 0.08);
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-server-frost-corner {
      position: absolute;
      top: 0;
      right: 0;
      width: 104px;
      height: 104px;
      pointer-events: none;
      z-index: 6;
      border-top-right-radius: inherit;
      background:
        radial-gradient(circle at 100% 0%, rgba(224, 242, 254, 0.26) 0%, rgba(125, 211, 252, 0.12) 46%, transparent 74%);
      opacity: 0.9;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-server-frost-corner::after {
      content: "❄";
      position: absolute;
      top: 24px;
      right: 14px;
      font-size: 0.72rem;
      color: rgba(224, 242, 254, 0.8);
      text-shadow: 0 0 8px rgba(186, 230, 253, 0.65);
      pointer-events: none;
    }

    .cp-server-holiday-perk {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      margin-top: 7px;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.69rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: #e0f2fe;
      background: linear-gradient(90deg, rgba(15, 23, 42, 0.78), rgba(30, 41, 59, 0.65));
      border: 1px solid rgba(186, 230, 253, 0.3);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);
      pointer-events: none;
    }

    .cp-xmas-live-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      margin-left: 8px;
      padding: 2px 9px;
      border-radius: 999px;
      background: rgba(186, 230, 253, 0.12);
      border: 1px solid rgba(186, 230, 253, 0.3);
      color: #e0f2fe;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.04em;
    }

    .cp-christmas-active:not(.winter-mode-off) .voice-zone-box.cp-xmas-hearth-box {
      position: relative;
      overflow: hidden;
      border-color: rgba(250, 204, 21, 0.24) !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .voice-zone-box.cp-xmas-hearth-box::before {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(circle at 50% 35%, rgba(245, 158, 11, 0.11), rgba(212, 160, 23, 0.03) 48%, transparent 75%);
      z-index: 1;
    }

    .cp-christmas-active:not(.winter-mode-off) .voice-icon-circle.cp-xmas-hearth-glow {
      border-color: rgba(250, 204, 21, 0.65) !important;
      background: radial-gradient(circle, rgba(245, 158, 11, 0.22), rgba(212, 160, 23, 0.08)) !important;
      box-shadow: 0 0 28px rgba(245, 158, 11, 0.28), inset 0 0 12px rgba(253, 224, 71, 0.16) !important;
    }

    .cp-xmas-voice-note {
      display: inline-block;
      margin-bottom: 0.75rem;
      padding: 3px 10px;
      border-radius: 999px;
      background: rgba(245, 158, 11, 0.12);
      border: 1px solid rgba(250, 204, 21, 0.3);
      color: #fde68a;
      font-size: 0.74rem;
      font-weight: 600;
    }

    .cp-christmas-active:not(.winter-mode-off) .step.cp-xmas-step-frost {
      position: relative;
      background-image: linear-gradient(180deg, rgba(186, 230, 253, 0.03), transparent 45%);
      transition: border-color 0.25s ease, box-shadow 0.25s ease;
    }

    .cp-christmas-active:not(.winter-mode-off) .step.cp-xmas-step-frost::after {
      content: "✦";
      position: absolute;
      top: 10px;
      right: 12px;
      font-size: 0.72rem;
      color: rgba(253, 224, 71, 0.45);
      pointer-events: none;
    }

    .cp-christmas-active:not(.winter-mode-off) .step.cp-xmas-step-frost:hover {
      border-color: rgba(186, 230, 253, 0.45) !important;
      box-shadow: 0 14px 32px rgba(14, 165, 233, 0.12), 0 0 16px rgba(250, 204, 21, 0.14);
    }

    .cp-banner-top-garland {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      gap: 12px;
      margin-bottom: 0.65rem;
      pointer-events: none;
    }

    .cp-banner-bulb {
      width: 6px;
      height: 8px;
      border-radius: 50% 50% 45% 45%;
      background: #fde047;
      box-shadow: 0 0 8px rgba(250, 204, 21, 0.7);
      animation: cpNavBulbTwinkle 3.8s ease-in-out infinite;
    }

    .cp-banner-bulb:nth-child(even) {
      background: #bae6fd;
      box-shadow: 0 0 8px rgba(125, 211, 252, 0.75);
      animation-delay: -1.4s;
    }

    .cp-christmas-active:not(.winter-mode-off) .discord-banner-illustrated.cp-xmas-banner-frost {
      border-color: rgba(186, 230, 253, 0.32) !important;
      box-shadow: 0 18px 44px rgba(0, 0, 0, 0.52), 0 0 26px rgba(125, 211, 252, 0.09);
    }

    .cp-christmas-active:not(.winter-mode-off) .showcase-spot {
      position: relative;
      z-index: 1;
      isolation: isolate;
      border-color: rgba(186, 230, 253, 0.32) !important;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5), 0 0 22px rgba(186, 230, 253, 0.12);
    }

    .cp-christmas-active:not(.winter-mode-off) .showcase-spot .cp-snow-cap-overlay {
      display: none !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .showcase-spot .showcase-img {
      background-image: var(--cp-xmas-showcase-img, url("img/valheim1-xmas.jpg")) !important;
      background-size: cover !important;
      background-position: center !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .gal-filters-sticky {
      position: sticky;
      top: var(--cp-header-height, 76px);
      z-index: 950;
      margin-bottom: 2.2rem;
    }

    .cp-christmas-active:not(.winter-mode-off) .gal-filters-wrap {
      position: relative;
      background: linear-gradient(160deg, rgba(13, 21, 36, 0.92), rgba(7, 11, 20, 0.95));
      border: 1px solid rgba(186, 230, 253, 0.34);
      box-shadow:
        0 16px 38px rgba(0, 0, 0, 0.62),
        0 0 22px rgba(186, 230, 253, 0.14),
        inset 0 1px 0 rgba(224, 242, 254, 0.22);
    }

    .cp-christmas-active:not(.winter-mode-off) .gal-filters-wrap::before {
      content: "";
      position: absolute;
      top: -1px;
      left: 18px;
      right: 18px;
      height: 2px;
      border-radius: 999px;
      background: linear-gradient(90deg, transparent, rgba(186, 230, 253, 0.85), rgba(250, 204, 21, 0.9), rgba(186, 230, 253, 0.85), transparent);
      pointer-events: none;
    }

    .cp-xmas-banner-tag {
      display: block;
      width: fit-content;
      max-width: 100%;
      margin-bottom: 0.65rem;
      padding: 4px 12px;
      border-radius: 999px;
      background: rgba(212, 160, 23, 0.15);
      border: 1px solid rgba(250, 204, 21, 0.38);
      color: #fde68a;
      font-size: 0.76rem;
      font-weight: 700;
      line-height: 1.35;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-xmas-cta-shimmer {
      position: relative;
      overflow: hidden;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-xmas-cta-shimmer::after {
      content: "";
      position: absolute;
      top: 0;
      left: -130%;
      width: 65%;
      height: 100%;
      background: linear-gradient(
        115deg,
        transparent 0%,
        rgba(255, 255, 255, 0.04) 35%,
        rgba(254, 249, 195, 0.28) 50%,
        rgba(186, 230, 253, 0.14) 65%,
        transparent 100%
      );
      animation: cpCtaSlowSweep 8.5s ease-in-out infinite;
      pointer-events: none;
    }

    @keyframes cpCtaSlowSweep {
      0%, 72% { left: -130%; }
      92%, 100% { left: 165%; }
    }

    .cp-christmas-active:not(.winter-mode-off) main#main.cp-xmas-mid-bg {
      background-image:
        radial-gradient(ellipse 85% 420px at 50% 18%, rgba(56, 189, 248, 0.065), transparent 72%),
        radial-gradient(ellipse 75% 460px at 18% 52%, rgba(212, 160, 23, 0.055), transparent 74%),
        radial-gradient(ellipse 75% 460px at 82% 76%, rgba(125, 211, 252, 0.06), transparent 74%);
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-xmas-mid-bg > section.section {
      position: relative;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-xmas-mid-bg > section.section::before {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      background-image:
        radial-gradient(circle at 12% 24%, rgba(224, 242, 254, 0.08) 0px, transparent 140px),
        radial-gradient(circle at 88% 72%, rgba(250, 204, 21, 0.065) 0px, transparent 160px),
        radial-gradient(circle at 50% 6%, rgba(186, 230, 253, 0.055) 0px, transparent 220px);
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-xmas-mid-bg > section.section > *:not(.gal-filters-sticky):not(:has(.gal-filters-sticky)) {
      position: relative;
      z-index: 1;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-xmas-mid-bg > section.section > *:has(.gal-filters-sticky) {
      position: static;
      z-index: auto;
      overflow: visible;
    }

    .cp-christmas-active:not(.winter-mode-off) .gal-filters-sticky,
    .gal-filters-sticky {
      position: sticky;
      top: var(--cp-header-height, 76px);
      z-index: 950;
    }

    .cp-christmas-active:not(.winter-mode-off) .site-footer.cp-xmas-footer-bg {
      position: relative;
      background-color: #07090e;
      background-image:
        radial-gradient(ellipse 95% 280px at 50% 0%, rgba(186, 230, 253, 0.16), transparent 72%),
        radial-gradient(ellipse 75% 250px at 18% 82%, rgba(245, 158, 11, 0.14), transparent 74%),
        radial-gradient(ellipse 75% 250px at 82% 82%, rgba(56, 189, 248, 0.13), transparent 74%);
      border-top: 1px solid rgba(186, 230, 253, 0.34);
      box-shadow: inset 0 20px 38px -18px rgba(186, 230, 253, 0.28);
    }

    .cp-christmas-active:not(.winter-mode-off) .site-footer.cp-xmas-footer-bg .footer-bottom {
      border-top-color: rgba(186, 230, 253, 0.16);
    }

    .cp-xmas-footer-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 10px;
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
      color: #fde68a;
      background: rgba(212, 160, 23, 0.16);
      border: 1px solid rgba(250, 204, 21, 0.36);
    }

    html.winter-mode-off main#main.cp-xmas-mid-bg,
    html.winter-mode-off .site-footer.cp-xmas-footer-bg {
      background-image: none !important;
    }

    html.winter-mode-off .cp-xmas-mid-bg > section.section::before {
      display: none !important;
    }

    html.winter-mode-off .cp-top-frost-bar,
    html.winter-mode-off .cp-footer-snow-layer,
    html.winter-mode-off .cp-footer-lights-layer,
    html.winter-mode-off .cp-nav-garland,
    html.winter-mode-off .cp-snow-cap-overlay,
    html.winter-mode-off .cp-xmas-hero-pill,
    html.winter-mode-off .cp-xmas-discord-note,
    html.winter-mode-off .cp-server-winter-tag,
    html.winter-mode-off .cp-server-frost-corner,
    html.winter-mode-off .cp-server-holiday-perk,
    html.winter-mode-off .cp-xmas-live-pill,
    html.winter-mode-off .cp-xmas-voice-note,
    html.winter-mode-off .cp-xmas-footer-badge,
    html.winter-mode-off .cp-xmas-banner-tag,
    html.winter-mode-off .cp-banner-top-garland,
    html.winter-mode-off .cp-xmas-step-frost::after,
    html.winter-mode-off .cp-xmas-cta-shimmer::after {
      display: none !important;
    }

    html.winter-mode-off .step.cp-xmas-step-frost {
      background-image: none;
    }

    /* ŚWIĄTECZNE KOLORY I POŚWIATY PRZYCISKÓW */
    .cp-christmas-active:not(.winter-mode-off) .button-primary,
    .cp-christmas-active:not(.winter-mode-off) .hero-discord-btn,
    .cp-christmas-active:not(.winter-mode-off) .voice-zone-btn,
    .cp-christmas-active:not(.winter-mode-off) .discord-banner-cta,
    .cp-christmas-active:not(.winter-mode-off) .yt-live-cta,
    .cp-christmas-active:not(.winter-mode-off) .cp-lightbox-open-btn {
      background: linear-gradient(135deg, #fde68a 0%, #eab308 48%, #b45309 100%) !important;
      color: #090d16 !important;
      border: 1px solid rgba(254, 240, 138, 0.78) !important;
      box-shadow:
        0 8px 24px rgba(217, 119, 6, 0.34),
        0 0 18px rgba(253, 224, 71, 0.28),
        inset 0 1px 0 rgba(255, 255, 255, 0.55) !important;
      transition: transform 0.22s ease, box-shadow 0.25s ease, filter 0.22s ease !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .button-primary:hover,
    .cp-christmas-active:not(.winter-mode-off) .hero-discord-btn:hover,
    .cp-christmas-active:not(.winter-mode-off) .voice-zone-btn:hover,
    .cp-christmas-active:not(.winter-mode-off) .discord-banner-cta:hover,
    .cp-christmas-active:not(.winter-mode-off) .yt-live-cta:hover,
    .cp-christmas-active:not(.winter-mode-off) .cp-lightbox-open-btn:hover {
      filter: brightness(1.06);
      box-shadow:
        0 12px 30px rgba(217, 119, 6, 0.48),
        0 0 26px rgba(254, 240, 138, 0.46),
        0 0 42px rgba(186, 230, 253, 0.22),
        inset 0 1px 0 rgba(255, 255, 255, 0.75) !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-join-btn,
    .cp-christmas-active:not(.winter-mode-off) .game-join-btn,
    .cp-christmas-active:not(.winter-mode-off) .cp-forge-btn,
    .cp-christmas-active:not(.winter-mode-off) .cp-copy-btn {
      transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.25s ease, background 0.22s ease !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .button-secondary,
    .cp-christmas-active:not(.winter-mode-off) .profile-back-btn,
    .cp-christmas-active:not(.winter-mode-off) .cp-lightbox-close {
      background: linear-gradient(155deg, rgba(16, 26, 44, 0.9), rgba(9, 14, 25, 0.95)) !important;
      color: #e0f2fe !important;
      border: 1px solid rgba(186, 230, 253, 0.34) !important;
      box-shadow:
        0 6px 18px rgba(0, 0, 0, 0.42),
        0 0 14px rgba(125, 211, 252, 0.12),
        inset 0 1px 0 rgba(224, 242, 254, 0.2) !important;
      transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.25s ease, color 0.22s ease !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .button-secondary:hover,
    .cp-christmas-active:not(.winter-mode-off) .profile-back-btn:hover,
    .cp-christmas-active:not(.winter-mode-off) .cp-lightbox-close:hover {
      border-color: rgba(250, 204, 21, 0.65) !important;
      color: #fef3c7 !important;
      box-shadow:
        0 10px 24px rgba(0, 0, 0, 0.52),
        0 0 18px rgba(250, 204, 21, 0.22),
        0 0 24px rgba(125, 211, 252, 0.18) !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .filter-btn,
    .cp-christmas-active:not(.winter-mode-off) .gal-filter-btn,
    .cp-christmas-active:not(.winter-mode-off) .ev-filter-btn,
    .cp-christmas-active:not(.winter-mode-off) .cat-btn,
    .cp-christmas-active:not(.winter-mode-off) .cp-page-btn {
      border-color: rgba(186, 230, 253, 0.2) !important;
      box-shadow: inset 0 1px 0 rgba(224, 242, 254, 0.08);
      transition: transform 0.2s ease, border-color 0.22s ease, box-shadow 0.25s ease, background 0.25s ease !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .filter-btn:hover:not(:disabled),
    .cp-christmas-active:not(.winter-mode-off) .gal-filter-btn:hover:not(:disabled),
    .cp-christmas-active:not(.winter-mode-off) .ev-filter-btn:hover:not(:disabled),
    .cp-christmas-active:not(.winter-mode-off) .cat-btn:hover:not(:disabled),
    .cp-christmas-active:not(.winter-mode-off) .cp-page-btn:hover:not(:disabled) {
      border-color: rgba(250, 204, 21, 0.55) !important;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.38), 0 0 14px rgba(186, 230, 253, 0.18) !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .filter-btn.active,
    .cp-christmas-active:not(.winter-mode-off) .gal-filter-btn.active,
    .cp-christmas-active:not(.winter-mode-off) .ev-filter-btn.active,
    .cp-christmas-active:not(.winter-mode-off) .cat-btn.active,
    .cp-christmas-active:not(.winter-mode-off) .cp-page-btn.is-active {
      background: linear-gradient(135deg, #991b1b 0%, #7f1d1d 55%, #450a0a 100%) !important;
      color: #fef3c7 !important;
      border: 1px solid rgba(250, 204, 21, 0.68) !important;
      box-shadow:
        0 6px 20px rgba(153, 27, 27, 0.45),
        0 0 16px rgba(250, 204, 21, 0.26),
        inset 0 1px 0 rgba(254, 240, 138, 0.32) !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .floating-discord-btn {
      background: linear-gradient(145deg, #991b1b 0%, #7f1d1d 60%, #450a0a 100%) !important;
      color: #fde68a !important;
      border: 1px solid rgba(253, 224, 71, 0.65) !important;
      box-shadow:
        0 10px 26px rgba(127, 29, 29, 0.55),
        0 0 20px rgba(250, 204, 21, 0.32) !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .floating-discord-btn:hover {
      box-shadow:
        0 14px 32px rgba(153, 27, 27, 0.68),
        0 0 28px rgba(254, 240, 138, 0.5) !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-holiday-toggle:not(.is-off) {
      background: linear-gradient(145deg, rgba(13, 46, 35, 0.94), rgba(8, 24, 20, 0.96)) !important;
      border: 1px solid rgba(250, 204, 21, 0.55) !important;
      color: #fef3c7 !important;
      box-shadow:
        0 10px 26px rgba(0, 0, 0, 0.55),
        0 0 18px rgba(16, 185, 129, 0.24),
        0 0 12px rgba(250, 204, 21, 0.16) !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-holiday-toggle:not(.is-off):hover {
      border-color: #fde047 !important;
      box-shadow:
        0 12px 30px rgba(0, 0, 0, 0.62),
        0 0 24px rgba(250, 204, 21, 0.34) !important;
    }

    .cp-christmas-active:not(.winter-mode-off) .subpage-hero .container,
    .cp-christmas-active:not(.winter-mode-off) .crew-hero .container,
    .cp-christmas-active:not(.winter-mode-off) .events-hero .container,
    .cp-christmas-active:not(.winter-mode-off) .gallery-hero .container {
      position: relative;
      z-index: 2;
    }

    .cp-christmas-active:not(.winter-mode-off) .rule-card,
    .cp-christmas-active:not(.winter-mode-off) .event-card,
    .cp-christmas-active:not(.winter-mode-off) .featured-event-card,
    .cp-christmas-active:not(.winter-mode-off) .chronicle-card,
    .cp-christmas-active:not(.winter-mode-off) .photo-card,
    .cp-christmas-active:not(.winter-mode-off) .mods-box,
    .cp-christmas-active:not(.winter-mode-off) .cp-top3-card,
    .cp-christmas-active:not(.winter-mode-off) .param-tile,
    .cp-christmas-active:not(.winter-mode-off) .mini-feature-card {
      transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
    }

    .cp-christmas-active:not(.winter-mode-off) .rule-card:hover,
    .cp-christmas-active:not(.winter-mode-off) .event-card:hover,
    .cp-christmas-active:not(.winter-mode-off) .featured-event-card:hover,
    .cp-christmas-active:not(.winter-mode-off) .chronicle-card:hover,
    .cp-christmas-active:not(.winter-mode-off) .photo-card:hover,
    .cp-christmas-active:not(.winter-mode-off) .mods-box:hover {
      border-color: rgba(186, 230, 253, 0.36) !important;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.55), 0 0 18px rgba(186, 230, 253, 0.12);
    }

    /* ZIMOWO-ŚWIĄTECZNA OPRAWA LOGO */
    .cp-christmas-active:not(.winter-mode-off) .brand-shield {
      position: relative;
      overflow: visible !important;
      filter: drop-shadow(0 0 11px rgba(229, 185, 78, 0.34)) drop-shadow(0 0 16px rgba(186, 230, 253, 0.24));
      transition: filter 0.28s ease, transform 0.28s ease;
    }

    .cp-christmas-active:not(.winter-mode-off) .brand:hover .brand-shield {
      transform: translateY(-1px) scale(1.03);
      filter: drop-shadow(0 0 15px rgba(250, 204, 21, 0.5)) drop-shadow(0 0 22px rgba(186, 230, 253, 0.36));
    }

    .cp-logo-santa-hat {
      position: absolute;
      top: -14px;
      left: -8px;
      width: 44px;
      height: 36px;
      pointer-events: none;
      z-index: 6;
      transform-origin: 24px 24px;
      animation: cpLogoSantaHatSway 4.8s ease-in-out infinite;
      filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.6));
    }

    .cp-logo-santa-pom {
      transform-origin: 7.4px 25.8px;
      animation: cpLogoSantaPomBounce 2.6s ease-in-out infinite;
    }

    .cp-logo-sparkle {
      position: absolute;
      top: -6px;
      right: -6px;
      font-size: 0.78rem;
      line-height: 1;
      color: #fde047;
      text-shadow: 0 0 8px rgba(253, 224, 71, 0.9), 0 0 14px rgba(186, 230, 253, 0.55);
      pointer-events: none;
      z-index: 5;
      animation: cpLogoSparklePulse 2.8s ease-in-out infinite;
    }

    .cp-logo-flake-accent {
      position: absolute;
      bottom: 1px;
      left: -6px;
      font-size: 0.62rem;
      line-height: 1;
      color: #bae6fd;
      text-shadow: 0 0 8px rgba(186, 230, 253, 0.85);
      pointer-events: none;
      z-index: 5;
      animation: cpLogoSparklePulse 3.6s ease-in-out infinite;
      animation-delay: -1.2s;
    }

    .cp-christmas-active:not(.winter-mode-off) .brand-title {
      background: linear-gradient(
        110deg,
        #ffffff 0%,
        #ffffff 38%,
        #fef08a 48%,
        #e0f2fe 54%,
        #ffffff 64%,
        #ffffff 100%
      );
      background-size: 240% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: cpLogoTitleShimmer 6.5s ease-in-out infinite;
    }

    .cp-christmas-active:not(.winter-mode-off) .brand-subtitle {
      text-shadow: 0 0 12px rgba(229, 185, 78, 0.36), 0 0 18px rgba(186, 230, 253, 0.16);
    }

    @keyframes cpLogoSantaHatSway {
      0%, 100% { transform: rotate(-2deg); }
      50% { transform: rotate(2deg); }
    }

    @keyframes cpLogoSantaPomBounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(1.4px); }
    }

    @keyframes cpLogoSparklePulse {
      0%, 100% { transform: scale(0.88) rotate(-8deg); opacity: 0.72; }
      50% { transform: scale(1.14) rotate(12deg); opacity: 1; }
    }

    @keyframes cpLogoTitleShimmer {
      0%, 62% { background-position: 100% 0; }
      100% { background-position: -100% 0; }
    }

    html.winter-mode-off .cp-logo-santa-hat,
    html.winter-mode-off .cp-logo-sparkle,
    html.winter-mode-off .cp-logo-flake-accent {
      display: none !important;
    }

    html.winter-mode-off .brand-title {
      background: none !important;
      -webkit-text-fill-color: currentColor !important;
      animation: none !important;
    }

    @media (prefers-reduced-motion: reduce) {
      .cp-nav-bulb,
      .cp-banner-bulb,
      .cp-footer-lights-layer,
      .cp-xmas-cta-shimmer::after,
      .cp-logo-santa-hat,
      .cp-logo-santa-pom,
      .cp-logo-sparkle,
      .cp-logo-flake-accent,
      .brand-title {
        animation: none;
      }
    }
  `;
  document.head.appendChild(styleEl);

  if (CP_CHRISTMAS_CONFIG.enableTopFrostLine && !document.querySelector('.cp-top-frost-bar')) {
    const frostBar = document.createElement('div');
    frostBar.className = 'cp-top-frost-bar';
    frostBar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(frostBar);
  }

  if (CP_CHRISTMAS_CONFIG.enableFooterWinterFx) {
    const footerEl = document.querySelector('.site-footer, footer.footer, footer');
    if (footerEl) {
      footerEl.classList.add('cp-xmas-footer-host');
      if (!footerEl.querySelector('.cp-footer-snow-layer')) {
        const fSnow = document.createElement('div');
        fSnow.className = 'cp-footer-snow-layer';
        fSnow.setAttribute('aria-hidden', 'true');
        footerEl.appendChild(fSnow);
      }
      if (!footerEl.querySelector('.cp-footer-lights-layer')) {
        const fLights = document.createElement('div');
        fLights.className = 'cp-footer-lights-layer';
        fLights.setAttribute('aria-hidden', 'true');
        footerEl.appendChild(fLights);
      }
    }
  }

  if (CP_CHRISTMAS_CONFIG.enableNavLights) {
    const header = document.getElementById('site-header') || document.querySelector('.site-header');
    if (header && !header.querySelector('.cp-nav-garland')) {
      const garland = document.createElement('div');
      garland.className = 'cp-nav-garland';
      garland.setAttribute('aria-hidden', 'true');
      const bulbCount = window.innerWidth < 768 ? 14 : 26;
      for (let i = 0; i < bulbCount; i++) {
        const bulb = document.createElement('span');
        bulb.className = 'cp-nav-bulb';
        garland.appendChild(bulb);
      }
      header.appendChild(garland);
    }
  }

  function isDiscordUserCard(el) {
    if (!el) return false;
    return Boolean(
      el.matches('.discord-custom-banner, .lanyard-user-box, .custom-card1, .custom-card') ||
      el.closest('.discord-banners-grid, .lanyard-user-box, .discord-custom-banner')
    );
  }

  function attachSnowCap(el, subtle) {
    if (
      !el ||
      el.classList.contains('brand-shield') ||
      el.closest('.brand-shield') ||
      el.matches('.showcase-spot, .gal-filters-sticky, .gal-filters-wrap') ||
      el.closest('.showcase-spot, .gal-filters-sticky, .gal-filters-wrap') ||
      isDiscordUserCard(el) ||
      el.querySelector(':scope > .cp-snow-cap-overlay')
    ) return;
    el.classList.add('cp-snow-drift-box');
    const cap = document.createElement('div');
    cap.className = subtle ? 'cp-snow-cap-overlay cp-snow-cap-overlay--subtle' : 'cp-snow-cap-overlay';
    cap.setAttribute('aria-hidden', 'true');
    el.appendChild(cap);
  }

  if (CP_CHRISTMAS_CONFIG.enableBoxSnowCaps) {
    document.querySelectorAll(
      '.hero-discord-box, .cp-forge-card, .cp-server-card, .yt-live-card, .voice-zone-box, .discord-banner-illustrated'
    ).forEach((box) => attachSnowCap(box, false));

    document.querySelectorAll(
      '.world-tile, .step'
    ).forEach((tile) => attachSnowCap(tile, true));
  }

  if (CP_CHRISTMAS_CONFIG.enableHeroAndDiscordFx) {
    const heroContent = document.querySelector('.world-hero .hero-content');
    const heroH1 = heroContent ? heroContent.querySelector('h1') : null;
    if (heroContent && heroH1 && !heroContent.querySelector('.cp-xmas-hero-pill')) {
      const pill = document.createElement('div');
      pill.className = 'cp-xmas-hero-pill';
      pill.textContent = '❄️ Zimowa edycja · Wesołych Świąt od Cywilizacji Polskiej';
      heroContent.insertBefore(pill, heroH1);
    }

    const discordBox = document.querySelector('.hero-discord-box');
    if (discordBox) {
      discordBox.classList.add('cp-xmas-frost-panel');
      if (!discordBox.querySelector('.cp-xmas-discord-note')) {
        const note = document.createElement('div');
        note.className = 'cp-xmas-discord-note';
        note.textContent = '🔥 Zimowe wyprawy i świąteczne biesiady na kanałach głosowych!';
        discordBox.appendChild(note);
      }
    }
  }

  function getServerHolidayLabel(titleText) {
    const t = (titleText || '').toLowerCase();
    if (t.includes('valheim')) return '🎄 Zimowy jarł / biesiada';
    if (t.includes('conan')) return '❄️ Śnieżne rubieże i twierdze';
    if (t.includes('enshrouded')) return '✨ Zimowa mgła i ogniska';
    return '❄️ Świąteczny sezon na serwerze';
  }

  let isEnhancingCards = false;

  function enhanceServerCards() {
    if (!CP_CHRISTMAS_CONFIG.enableServerCardFx || isEnhancingCards) return;
    isEnhancingCards = true;

    try {
      document.querySelectorAll('.cp-forge-card, .cp-server-card').forEach((card) => {
        if (CP_CHRISTMAS_CONFIG.enableBoxSnowCaps) {
          attachSnowCap(card, false);
        }

        if (CP_CHRISTMAS_CONFIG.enableServerHolidayRichFx && !card.classList.contains('cp-xmas-server-rich')) {
          card.classList.add('cp-xmas-server-rich');
        }

        if (!card.querySelector(':scope > .cp-server-frost-corner')) {
          const frostCorner = document.createElement('div');
          frostCorner.className = 'cp-server-frost-corner';
          frostCorner.setAttribute('aria-hidden', 'true');
          card.appendChild(frostCorner);
        }

        const titleEl = card.querySelector('.cp-forge-title-block h3, .cp-server-title-wrap h3');
        if (titleEl && !titleEl.querySelector('.cp-server-winter-tag')) {
          const tag = document.createElement('span');
          tag.className = 'cp-server-winter-tag';
          tag.textContent = '❄️ Zima';
          titleEl.appendChild(tag);
        }

        if (CP_CHRISTMAS_CONFIG.enableServerHolidayRichFx) {
          const subtitleEl = card.querySelector('.cp-forge-title-block p, .cp-server-title-wrap p, .cp-forge-desc, .cp-server-desc');
          const hostBlock = subtitleEl ? subtitleEl.parentElement : (titleEl ? titleEl.parentElement : null);
          if (hostBlock && !hostBlock.querySelector('.cp-server-holiday-perk')) {
            const perk = document.createElement('div');
            perk.className = 'cp-server-holiday-perk';
            perk.textContent = getServerHolidayLabel(titleEl ? titleEl.textContent : '');
            if (subtitleEl && subtitleEl.nextSibling) {
              hostBlock.insertBefore(perk, subtitleEl.nextSibling);
            } else {
              hostBlock.appendChild(perk);
            }
          }
        }
      });
    } finally {
      isEnhancingCards = false;
    }
  }

  enhanceServerCards();

  if (CP_CHRISTMAS_CONFIG.enableServerCardFx && typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver((mutations) => {
      if (isEnhancingCards) return;
      const hasAddedNodes = mutations.some((m) => m.addedNodes && m.addedNodes.length > 0);
      if (hasAddedNodes) {
        enhanceServerCards();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 10000);
  }

  if (CP_CHRISTMAS_CONFIG.enableLiveAndVoiceFx) {
    const ytBadge = document.getElementById('yt-badge-container');
    if (ytBadge && !ytBadge.querySelector('.cp-xmas-live-pill')) {
      const livePill = document.createElement('span');
      livePill.className = 'cp-xmas-live-pill';
      livePill.textContent = '🎄 Zimowa relacja';
      ytBadge.appendChild(livePill);
    }

    const voiceBox = document.querySelector('.voice-zone-box');
    if (voiceBox) {
      voiceBox.classList.add('cp-xmas-hearth-box');
    }

    const voiceCircle = document.querySelector('.voice-zone-content .voice-icon-circle');
    if (voiceCircle) {
      voiceCircle.classList.add('cp-xmas-hearth-glow');
      if (!voiceCircle.parentElement.querySelector('.cp-xmas-voice-note')) {
        const voiceNote = document.createElement('span');
        voiceNote.className = 'cp-xmas-voice-note';
        voiceNote.textContent = '🔥 Rozgrzej się przy palenisku z ekipą';
        voiceCircle.insertAdjacentElement('afterend', voiceNote);
      }
    }
  }

  if (CP_CHRISTMAS_CONFIG.enableStepsAndBannerFx) {
    document.querySelectorAll('#kroki .step').forEach((stepCard) => {
      stepCard.classList.add('cp-xmas-step-frost');
    });

    const footerBanner = document.querySelector('#wsparcie .discord-banner-illustrated');
    if (footerBanner) {
      footerBanner.classList.add('cp-xmas-banner-frost');
      const copyBox = footerBanner.querySelector('.discord-copy');
      const eyebrow = copyBox ? copyBox.querySelector('.eyebrow') : null;

      if (CP_CHRISTMAS_CONFIG.enableBannerGarland && copyBox && !copyBox.querySelector('.cp-banner-top-garland')) {
        const bGarland = document.createElement('div');
        bGarland.className = 'cp-banner-top-garland';
        bGarland.setAttribute('aria-hidden', 'true');
        for (let i = 0; i < 9; i++) {
          const bBulb = document.createElement('span');
          bBulb.className = 'cp-banner-bulb';
          bGarland.appendChild(bBulb);
        }
        copyBox.insertBefore(bGarland, copyBox.firstChild);
      }

      if (copyBox && eyebrow && !copyBox.querySelector('.cp-xmas-banner-tag')) {
        const tag = document.createElement('div');
        tag.className = 'cp-xmas-banner-tag';
        tag.textContent = '❄️ Świąteczny sezon w Cywilizacji Polskiej';
        copyBox.insertBefore(tag, eyebrow);
      }
    }
  }

  if (CP_CHRISTMAS_CONFIG.enableMidAndFooterBgFx) {
    const mainEl = document.getElementById('main') || document.querySelector('main');
    if (mainEl) {
      mainEl.classList.add('cp-xmas-mid-bg');
    }
    const footerBgEl = document.querySelector('.site-footer, footer.footer, footer');
    if (footerBgEl) {
      footerBgEl.classList.add('cp-xmas-footer-bg');
      const brandBox = footerBgEl.querySelector('.footer-brand');
      if (brandBox && !brandBox.querySelector('.cp-xmas-footer-badge')) {
        const fBadge = document.createElement('div');
        fBadge.className = 'cp-xmas-footer-badge';
        fBadge.textContent = '❄️ Zimowa edycja · Wesołych Świąt';
        brandBox.appendChild(fBadge);
      }
    }
  }

  if (CP_CHRISTMAS_CONFIG.enableCtaShimmer) {
    document.querySelectorAll(
      '.hero-discord-btn, .voice-zone-btn, .discord-banner-cta, .yt-live-cta, .button-primary'
    ).forEach((btnEl) => {
      btnEl.classList.add('cp-xmas-cta-shimmer');
    });
  }

  const XMAS_SHOWCASE_CONFIG = {
    imageSrc: 'img/valheim1-xmas.jpg',
    fallbackImageSrc: 'img/valheim1.jpg',
    badgeText: '🎄 Zimowa budowla miesiąca',
    titleText: 'Wielka Sala Biesiadna Odyna w zimowej szacie',
    descText: 'Świąteczna biesiada przy rozświetlonej choince i trzaskającym ogniu na zimowym wybrzeżu. Wzniesiona z drewna i kamienia przystań, w której szykujemy się do zimowych wypraw i wspólnych spotkań.',
    worldText: '❄️ Świat: Valheim PVE · Edycja świąteczna'
  };

  function preloadShowcaseImage(src, fallbackSrc, onReady) {
    const probe = new Image();
    probe.onload = () => onReady(src);
    probe.onerror = () => onReady(fallbackSrc || src);
    probe.src = src;
  }

  function applyChristmasGalleryShowcase() {
    const spot = document.querySelector('body .showcase-spot');
    if (!spot) return;

    const imgEl = spot.querySelector('.showcase-img');
    const bgImgEl = spot.querySelector('.showcase-bg');
    const pictureImgEl = spot.querySelector('picture img');
    const anyImgEl = bgImgEl || pictureImgEl || spot.querySelector('img');
    const bodyEl = spot.querySelector('.showcase-body');
    const eyebrowEl = bodyEl ? bodyEl.querySelector('.eyebrow') : null;
    const titleEl = bodyEl ? bodyEl.querySelector('h2') : null;
    const descEl = bodyEl ? bodyEl.querySelector('p') : null;
    const worldEl = bodyEl ? bodyEl.querySelector('span[style*="color: var(--gold)"]') : null;

    if (!spot.dataset.origSaved) {
      spot.dataset.origSaved = '1';
      if (imgEl) spot.dataset.origBg = imgEl.style.backgroundImage || '';
      spot.dataset.origSpotBg = spot.style.backgroundImage || '';
      if (anyImgEl) spot.dataset.origSrc = anyImgEl.getAttribute('src') || '';
      if (eyebrowEl) spot.dataset.origEyebrow = eyebrowEl.textContent || '';
      if (titleEl) spot.dataset.origTitle = titleEl.textContent || '';
      if (descEl) spot.dataset.origDesc = descEl.textContent || '';
      if (worldEl) spot.dataset.origWorld = worldEl.textContent || '';
    }

    const isWinterOn =
      document.documentElement.classList.contains('cp-christmas-active') &&
      !document.documentElement.classList.contains('winter-mode-off');

    if (!isWinterOn) {
      if (spot.dataset.xmasApplied === '1') {
        if (imgEl && typeof spot.dataset.origBg === 'string') {
          imgEl.style.backgroundImage = spot.dataset.origBg;
        }
        if (typeof spot.dataset.origSpotBg === 'string') {
          spot.style.backgroundImage = spot.dataset.origSpotBg;
        }
        if (anyImgEl && typeof spot.dataset.origSrc === 'string' && spot.dataset.origSrc) {
          anyImgEl.setAttribute('src', spot.dataset.origSrc);
        }
        if (eyebrowEl && typeof spot.dataset.origEyebrow === 'string') eyebrowEl.textContent = spot.dataset.origEyebrow;
        if (titleEl && typeof spot.dataset.origTitle === 'string') titleEl.textContent = spot.dataset.origTitle;
        if (descEl && typeof spot.dataset.origDesc === 'string') descEl.textContent = spot.dataset.origDesc;
        if (worldEl && typeof spot.dataset.origWorld === 'string') worldEl.textContent = spot.dataset.origWorld;
        delete spot.dataset.xmasApplied;
        delete spot.dataset.xmasAppliedSrc;
      }
      return;
    }

    spot.style.marginTop = '';
    spot.style.zIndex = '1';
    spot.querySelectorAll(':scope > .cp-snow-cap-overlay').forEach((cap) => cap.remove());

    const preferredSrc = XMAS_SHOWCASE_CONFIG.imageSrc || 'img/valheim1-xmas.jpg';
    const fallbackSrc = XMAS_SHOWCASE_CONFIG.fallbackImageSrc || 'img/valheim1.jpg';

    const applySrc = (finalSrc) => {
      const cssUrl = `url("${finalSrc}")`;
      spot.style.setProperty('--cp-xmas-showcase-img', cssUrl);
      if (imgEl) {
        imgEl.style.setProperty('background-image', cssUrl, 'important');
        imgEl.style.backgroundSize = 'cover';
        imgEl.style.backgroundPosition = 'center';
        imgEl.dataset.xmasImg = finalSrc;
      }
      if (spot.style.backgroundImage && spot.style.backgroundImage.includes('url(')) {
        spot.style.setProperty('background-image', cssUrl, 'important');
      }
      spot.querySelectorAll('source[srcset]').forEach((srcEl) => {
        srcEl.setAttribute('srcset', finalSrc);
      });
      if (bgImgEl) {
        bgImgEl.setAttribute('src', finalSrc);
        bgImgEl.dataset.xmasImg = finalSrc;
      }
      if (pictureImgEl && pictureImgEl !== bgImgEl) {
        pictureImgEl.setAttribute('src', finalSrc);
        pictureImgEl.dataset.xmasImg = finalSrc;
      }
      spot.onclick = () => {
        if (typeof window.openLightbox === 'function') {
          window.openLightbox(
            finalSrc,
            XMAS_SHOWCASE_CONFIG.titleText,
            `${XMAS_SHOWCASE_CONFIG.descText} · ${XMAS_SHOWCASE_CONFIG.worldText}`
          );
        }
      };
    };

    // Zastosuj od razu img/valheim1-xmas.jpg, a w tle sprawdź fallback tylko jeśli plik nie istnieje
    applySrc(preferredSrc);
    preloadShowcaseImage(preferredSrc, fallbackSrc, (resolvedSrc) => {
      if (resolvedSrc === preferredSrc) {
        applySrc(preferredSrc);
      }
    });

    spot.dataset.xmasApplied = '1';
    if (eyebrowEl) eyebrowEl.textContent = XMAS_SHOWCASE_CONFIG.badgeText;
    if (titleEl) titleEl.textContent = XMAS_SHOWCASE_CONFIG.titleText;
    if (descEl) descEl.textContent = XMAS_SHOWCASE_CONFIG.descText;
    if (worldEl) worldEl.textContent = XMAS_SHOWCASE_CONFIG.worldText;
  }

  function decorateAllSubpages() {
    if (!CP_CHRISTMAS_CONFIG.enableBoxSnowCaps) return;
    document.querySelectorAll(
      [
        '.rule-card',
        '.event-card',
        '.featured-event-card',
        '.chronicle-card',
        '.photo-card',
        '.mods-box',
        '.cp-top3-card',
        '.rules-sidebar'
      ].join(', ')
    ).forEach((box) => attachSnowCap(box, false));

    document.querySelectorAll(
      '.param-tile, .mini-feature-card, .gallery-card, .cp-podium-panel'
    ).forEach((tile) => attachSnowCap(tile, true));

    if (CP_CHRISTMAS_CONFIG.enableHeroAndDiscordFx) {
      const subHeroContainer = document.querySelector(
        '.subpage-hero .container, .crew-hero .container, .events-hero .container, .gallery-hero .container'
      );
      const subHeroH1 = subHeroContainer ? subHeroContainer.querySelector('h1') : null;
      if (subHeroContainer && subHeroH1 && !subHeroContainer.querySelector('.cp-xmas-hero-pill')) {
        const pill = document.createElement('div');
        pill.className = 'cp-xmas-hero-pill';
        pill.textContent = '❄️ Zimowa edycja · Cywilizacja Polska';
        subHeroContainer.insertBefore(pill, subHeroH1);
      }
    }

    if (CP_CHRISTMAS_CONFIG.enableCtaShimmer) {
      document.querySelectorAll(
        '.button-primary, .button-discord'
      ).forEach((btnEl) => {
        btnEl.classList.add('cp-xmas-cta-shimmer');
      });
    }
  }

  decorateAllSubpages();

  function decorateBrandLogos() {
    if (!CP_CHRISTMAS_CONFIG.enableLogoWinterFx) return;
    document.querySelectorAll('.brand-shield').forEach((shield, idx) => {
      const legacyCap = shield.querySelector(':scope > .cp-logo-snow-cap');
      if (legacyCap) legacyCap.remove();

      const legacyOverlay = shield.querySelector(':scope > .cp-snow-cap-overlay');
      if (legacyOverlay) legacyOverlay.remove();

      if (!shield.querySelector(':scope > .cp-logo-santa-hat')) {
        const hat = document.createElement('span');
        hat.className = 'cp-logo-santa-hat';
        hat.setAttribute('aria-hidden', 'true');
        hat.innerHTML = `
          <svg viewBox="0 0 48 40" width="44" height="36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="cpLogoHatRed" x1="12" y1="4" x2="38" y2="24" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#f87171"/>
                <stop offset="32%" stop-color="#dc2626"/>
                <stop offset="100%" stop-color="#7f1d1d"/>
              </linearGradient>
              <linearGradient id="cpLogoHatFold" x1="6" y1="10" x2="15" y2="25" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#b91c1c"/>
                <stop offset="100%" stop-color="#450a0a"/>
              </linearGradient>
              <linearGradient id="cpLogoHatFur" x1="12" y1="14" x2="40" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#ffffff"/>
                <stop offset="65%" stop-color="#f1f5f9"/>
                <stop offset="100%" stop-color="#cbd5e1"/>
              </linearGradient>
            </defs>
            <path d="M14.5 13.5C9.5 15 6.8 19.5 6.2 24.5L9.8 24.5C10.5 20.5 12.5 18 16 17Z" fill="url(#cpLogoHatFold)"/>
            <path d="M12.5 24.5C11.5 14.5 15.5 5.2 22.5 4.8C29 4.4 36.5 10.5 41.2 17.5L12.5 24.5Z" fill="url(#cpLogoHatRed)"/>
            <path d="M16 14C20 11 26 11.5 31 14" stroke="#7f1d1d" stroke-width="1.2" stroke-linecap="round" opacity="0.35"/>
            <rect x="9.5" y="19.5" width="33.5" height="7.4" rx="3.7" transform="rotate(-16 26 23)" fill="url(#cpLogoHatFur)"/>
            <circle class="cp-logo-santa-pom" cx="7.4" cy="25.8" r="3.9" fill="url(#cpLogoHatFur)"/>
          </svg>
        `;
        shield.appendChild(hat);
      }

      if (idx === 0 && !shield.querySelector(':scope > .cp-logo-sparkle')) {
        const sparkle = document.createElement('span');
        sparkle.className = 'cp-logo-sparkle';
        sparkle.setAttribute('aria-hidden', 'true');
        sparkle.textContent = '✦';
        shield.appendChild(sparkle);
      }

      if (idx === 0 && !shield.querySelector(':scope > .cp-logo-flake-accent')) {
        const flake = document.createElement('span');
        flake.className = 'cp-logo-flake-accent';
        flake.setAttribute('aria-hidden', 'true');
        flake.textContent = '❄';
        shield.appendChild(flake);
      }
    });
  }

  decorateBrandLogos();
  applyChristmasGalleryShowcase();

  if (typeof MutationObserver !== 'undefined' && document.body) {
    let subScheduled = false;
    const subObs = new MutationObserver(() => {
      if (subScheduled) return;
      subScheduled = true;
      requestAnimationFrame(() => {
        decorateAllSubpages();
        decorateBrandLogos();
        applyChristmasGalleryShowcase();
        subScheduled = false;
      });
    });
    subObs.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => subObs.disconnect(), 12000);
  }

  let canvas = document.getElementById('cp-snow-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'cp-snow-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let btn = document.getElementById('cp-holiday-toggle');
  if (CP_CHRISTMAS_CONFIG.showUserToggle && !btn) {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'cp-holiday-toggle';
    btn.className = 'cp-holiday-toggle';
    btn.title = 'Włącz lub wyłącz klimat świąteczny';
    document.body.appendChild(btn);
  } else if (!CP_CHRISTMAS_CONFIG.showUserToggle && btn) {
    btn.remove();
    btn = null;
  }

  const headerEl = document.getElementById('site-header');
  let userEnabled = true;

  try {
    const saved = localStorage.getItem(CP_CHRISTMAS_CONFIG.storageKey);
    if (saved === '0') {
      userEnabled = false;
    } else if (saved === null && localStorage.getItem(CP_CHRISTMAS_CONFIG.legacyKey) === '0') {
      userEnabled = false;
    }
  } catch (_) {}

  function syncHeaderOffset() {
    if (!headerEl) return;
    const h = Math.round(headerEl.getBoundingClientRect().height);
    if (h > 0) {
      document.documentElement.style.setProperty('--cp-header-height', `${h}px`);
    }
  }

  function applyWinterState() {
    document.documentElement.classList.toggle('winter-mode-off', !userEnabled);
    applyChristmasGalleryShowcase();
    if (btn) {
      btn.textContent = userEnabled ? '❄️ Klimat świąteczny: Wł.' : '❄️ Klimat świąteczny: Wył.';
      btn.classList.toggle('is-off', !userEnabled);
      btn.setAttribute('aria-pressed', String(userEnabled));
    }
  }

  let width = window.innerWidth;
  let height = window.innerHeight;
  let particles = [];
  let animId = null;

  function resize() {
    syncHeaderOffset();
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticles() {
    const total = Math.min(84, Math.max(36, Math.floor(width / 22)));
    const list = [];

    for (let i = 0; i < total; i++) {
      const makeEmber = CP_CHRISTMAS_CONFIG.enableGoldEmbers && (!CP_CHRISTMAS_CONFIG.enableSnow || i % 6 === 0);
      if (makeEmber) {
        list.push({
          type: 'ember',
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.1 + Math.random() * 1.5,
          vy: -(0.22 + Math.random() * 0.35),
          vx: -0.2 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
          swayAmp: 0.25 + Math.random() * 0.25,
          alpha: 0.28 + Math.random() * 0.34
        });
      } else if (CP_CHRISTMAS_CONFIG.enableSnow) {
        const depthRoll = Math.random();
        const layer = depthRoll < 0.45 ? 'far' : depthRoll < 0.82 ? 'mid' : 'near';
        const r = layer === 'far'
          ? 0.9 + Math.random() * 1.1
          : layer === 'mid'
            ? 1.7 + Math.random() * 1.3
            : 2.8 + Math.random() * 1.5;
        const vy = layer === 'far'
          ? 0.35 + Math.random() * 0.45
          : layer === 'mid'
            ? 0.65 + Math.random() * 0.65
            : 1.05 + Math.random() * 0.85;
        const alpha = layer === 'far'
          ? 0.2 + Math.random() * 0.2
          : layer === 'mid'
            ? 0.35 + Math.random() * 0.25
            : 0.48 + Math.random() * 0.3;

        list.push({
          type: 'snow',
          layer,
          x: Math.random() * width,
          y: Math.random() * height,
          r,
          vy,
          vx: -0.22 + Math.random() * 0.44,
          phase: Math.random() * Math.PI * 2,
          swayAmp: layer === 'near' ? 0.55 : layer === 'mid' ? 0.35 : 0.18,
          alpha
        });
      }
    }
    particles = list;
  }

  function drawParticle(p) {
    if (p.type === 'ember') {
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
      grad.addColorStop(0, `rgba(253, 224, 71, ${Math.min(0.85, p.alpha * 1.3).toFixed(2)})`);
      grad.addColorStop(0.45, `rgba(245, 158, 11, ${(p.alpha * 0.55).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      return;
    }

    const glowRadius = p.layer === 'near' ? p.r * 2.6 : p.r * 2.1;
    const grad = ctx.createRadialGradient(p.x, p.y, p.r * 0.15, p.x, p.y, glowRadius);
    grad.addColorStop(0, `rgba(255, 255, 255, ${p.alpha.toFixed(2)})`);
    grad.addColorStop(0.55, `rgba(224, 242, 254, ${(p.alpha * 0.55).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(186, 230, 253, 0)');

    ctx.beginPath();
    ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function step() {
    ctx.clearRect(0, 0, width, height);
    if (!userEnabled) {
      animId = null;
      return;
    }

    for (const p of particles) {
      p.phase += 0.014;
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.phase) * p.swayAmp;

      if (p.type === 'snow' && p.y > height + 12) {
        p.y = -12;
        p.x = Math.random() * width;
      } else if (p.type === 'ember' && p.y < -12) {
        p.y = height + 12;
        p.x = Math.random() * width;
      }

      if (p.x > width + 14) p.x = -14;
      if (p.x < -14) p.x = width + 14;

      drawParticle(p);
    }

    animId = requestAnimationFrame(step);
  }

  window.toggleHolidayClimate = function toggleHolidayClimate() {
    userEnabled = !userEnabled;
    try {
      localStorage.setItem(CP_CHRISTMAS_CONFIG.storageKey, userEnabled ? '1' : '0');
      localStorage.setItem(CP_CHRISTMAS_CONFIG.legacyKey, userEnabled ? '1' : '0');
    } catch (_) {}
    applyWinterState();
    if (userEnabled && !animId) {
      animId = requestAnimationFrame(step);
    } else if (!userEnabled) {
      ctx.clearRect(0, 0, width, height);
    }
  };

  window.toggleHolidaySnow = window.toggleHolidayClimate;

  if (btn) {
    btn.addEventListener('click', window.toggleHolidayClimate);
  }

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  }, { passive: true });

  resize();
  createParticles();
  applyWinterState();
  if (userEnabled) {
    animId = requestAnimationFrame(step);
  }
})();
