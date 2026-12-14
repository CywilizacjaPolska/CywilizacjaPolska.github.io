(function () {
  // =========================================================
  // JEDYNY GŁÓWNY WYŁĄCZNIK WALENTYNKOWY — CYWILIZACJA POLSKA (14 LUTEGO)
  // Zmień `enabled` na `false`, aby wyłączyć wszystkie efekty jednym ruchem!
  // =========================================================
  const CP_VALENTINES_CONFIG = {
    enabled: true,                  // główny przełącznik na całą stronę
    showUserToggle: true,           // przycisk w lewym dolnym rogu dla odwiedzających
    enableHeartsAndPetals: true,     // unoszące się serduszka i złote iskry (14 lutego)
    enableGoldEmbers: true,         // ciepłe złote iskry z paleniska
    enableTopGlowLine: true,        // subtelna różowo-złota linia na samej górze
    enableNavLights: true,          // delikatne serduszkowe lampeczki na dole paska nawigacji (nav)
    enableBoxCaps: true,            // smukła walentynkowa fala z serduszkami na boksach
    enableFooterFx: true,           // walentynkowa wstęga + girlanda serduszek-lampek w footerze
    enableHeroAndDiscordFx: true,   // walentynkowy podpis w hero + poświata na panelu Discord
    enableServerCardFx: true,       // plakietka „💘 14 Lutego” + poświata na kartach serwerów
    enableServerRichFx: true,       // wyważone walentynkowe akcenty na kartach serwerów
    enableLiveAndVoiceFx: true,     // odznaka przy sekcji LIVE + ciepły blask przy Strefie Głosowej
    enableStepsAndBannerFx: true,   // poświata na krokach 01-03, lampki nad banerem i baner końcowy
    enableCtaShimmer: true,         // powolny różowo-złoty połysk na głównych przyciskach CTA
    enableValentineButtons: true,   // walentynkowa paleta kolorów i poświat przycisków
    enableBannerGarland: true,
    enableMidAndFooterBgFx: true,   // walentynkowa atmosfera tła w środkowej sekcji i w footerze
    enablePreloader: true,          // walentynkowy efekt preloadera przy wejściu na stronę
    enableLogoFx: true,             // walentynkowa oprawa logo (czapeczka z sercem + połysk)
    storageKey: 'cp_valentines_climate_enabled',
    legacyKey: 'cp_holiday_climate_enabled'
  };

  if (!CP_VALENTINES_CONFIG.enabled) {
    document.documentElement.classList.add('valentine-mode-off');
    document.documentElement.classList.remove('cp-valentine-active');
    const existingCanvas = document.getElementById('cp-valentine-canvas');
    const existingBtn = document.getElementById('cp-valentine-toggle');
    if (existingCanvas) existingCanvas.remove();
    if (existingBtn) existingBtn.remove();
    return;
  }

  document.documentElement.classList.add('cp-valentine-active');

  // =========================================================
  // WALENTYNKOWY PRELOADER (14 LUTEGO)
  // =========================================================
  (function initValentinePreloader() {
    if (!CP_VALENTINES_CONFIG.enablePreloader) return;
    if (window.__cpValentinePreloaderInit) return;
    window.__cpValentinePreloaderInit = true;

    const NAV_FLAG_KEY = 'cp_val_nav_preloader_pending';
    const NAV_NAME_PREFIX = 'CP_VAL_NAV_PRELOADER:';

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function isValentineDisabled() {
      if (document.documentElement.classList.contains('valentine-mode-off')) return true;
      try {
        const saved = localStorage.getItem(CP_VALENTINES_CONFIG.storageKey);
        if (saved === '0') return true;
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
    preloaderCss.id = 'cp-valentine-preloader-styles';
    preloaderCss.textContent = `
      #cp-valentine-preloader {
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
          radial-gradient(ellipse 72% 46% at 50% 36%, rgba(244, 63, 94, 0.22), transparent 65%),
          radial-gradient(circle at 18% 24%, rgba(251, 113, 133, 0.16), transparent 48%),
          radial-gradient(circle at 82% 76%, rgba(250, 204, 21, 0.12), transparent 52%),
          linear-gradient(180deg, #0d070b 0%, #140910 55%, #090508 100%) !important;
        transition: opacity 0.42s ease, visibility 0.42s ease, transform 0.42s ease;
      }

      #cp-valentine-preloader::before {
        content: "";
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: 2px;
        background: linear-gradient(90deg, transparent, rgba(251, 113, 133, 0.9), rgba(250, 204, 21, 0.92), rgba(251, 113, 133, 0.9), transparent);
        box-shadow: 0 0 16px rgba(244, 63, 94, 0.5);
        pointer-events: none;
      }

      #cp-valentine-preloader.is-hiding {
        opacity: 0 !important;
        visibility: hidden !important;
        transform: scale(1.02);
        pointer-events: none !important;
      }

      .cp-val-preloader-card {
        position: relative;
        width: 100%;
        max-width: 390px;
        text-align: center;
        padding: 2rem 2.1rem;
        border-radius: 18px;
        background: linear-gradient(160deg, rgba(36, 14, 24, 0.96), rgba(15, 7, 12, 0.98));
        border: 1px solid rgba(251, 113, 133, 0.45);
        box-shadow:
          0 24px 56px rgba(0, 0, 0, 0.72),
          0 0 32px rgba(244, 63, 94, 0.2),
          inset 0 1px 0 rgba(254, 205, 211, 0.24);
      }

      .cp-val-preloader-crest {
        position: relative;
        width: 62px;
        height: 62px;
        margin: 0 auto 1rem;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle, rgba(244, 63, 94, 0.26), rgba(24, 10, 17, 0.92));
        border: 1px solid rgba(251, 113, 133, 0.56);
        box-shadow: 0 0 24px rgba(244, 63, 94, 0.28);
      }

      .cp-val-preloader-star {
        font-size: 1.45rem;
        color: #fde047;
        text-shadow: 0 0 14px rgba(253, 224, 71, 0.65);
        animation: cpValPreloaderPulse 1.8s ease-in-out infinite;
      }

      .cp-val-preloader-heart {
        position: absolute;
        top: -5px;
        right: -5px;
        font-size: 1rem;
        filter: drop-shadow(0 0 6px rgba(251, 113, 133, 0.75));
        animation: cpValPreloaderPulse 2.1s ease-in-out infinite;
      }

      .cp-val-preloader-eyebrow {
        font-size: 0.72rem;
        font-weight: 800;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #fda4af;
        margin-bottom: 0.38rem;
      }

      .cp-val-preloader-title {
        font-family: 'Cinzel', Georgia, serif;
        font-size: 1.28rem;
        font-weight: 700;
        color: #fff1f2;
        margin-bottom: 0.45rem;
      }

      .cp-val-preloader-sub {
        font-size: 0.8rem;
        color: #fecdd3;
        margin-bottom: 1.2rem;
      }

      .cp-val-preloader-bar {
        width: 100%;
        max-width: 240px;
        height: 4px;
        margin: 0 auto;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        overflow: hidden;
      }

      .cp-val-preloader-bar-fill {
        display: block;
        width: 45%;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #fb7185, #facc15, #e11d48);
        animation: cpValPreloaderSweep 1.2s ease-in-out infinite;
      }

      @keyframes cpValPreloaderPulse {
        0%, 100% { transform: scale(0.95); opacity: 0.85; }
        50% { transform: scale(1.12); opacity: 1; }
      }

      @keyframes cpValPreloaderSweep {
        0% { transform: translateX(-110%); width: 45%; }
        50% { transform: translateX(85%); width: 65%; }
        100% { transform: translateX(220%); width: 45%; }
      }

      html.valentine-mode-off #cp-valentine-preloader {
        display: none !important;
      }
    `;

    let hideTimer = null;
    let maxSafetyTimer = null;

    function buildOverlayMarkup(isSubpageEntry) {
      return `
        <div class="cp-val-preloader-card">
          <div class="cp-val-preloader-crest">
            <span class="cp-val-preloader-star">✦</span>
            <span class="cp-val-preloader-heart">💘</span>
          </div>
          <div class="cp-val-preloader-eyebrow">Walentynki · 14 Lutego · Cywilizacja Polska</div>
          <div class="cp-val-preloader-title">${isSubpageEntry ? 'Przechodzimy na podstronę...' : 'Rozpalamy serca...'}</div>
          <div class="cp-val-preloader-sub">${isSubpageEntry ? 'Ładujemy nową podstronę w klimacie 14 lutego' : 'Przygotowujemy walentynkowe spotkania i biesiadę'}</div>
          <div class="cp-val-preloader-bar">
            <span class="cp-val-preloader-bar-fill"></span>
          </div>
        </div>
      `;
    }

    function getOrCreateOverlay(isSubpageEntry) {
      if (!document.getElementById('cp-valentine-preloader-styles')) {
        (document.head || document.documentElement).appendChild(preloaderCss);
      }
      let overlay = document.getElementById('cp-valentine-preloader');
      if (!overlay && document.body) {
        overlay = document.createElement('div');
        overlay.id = 'cp-valentine-preloader';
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
      const overlay = document.getElementById('cp-valentine-preloader');
      if (!overlay) return;
      overlay.classList.add('is-hiding');
      window.setTimeout(() => {
        const current = document.getElementById('cp-valentine-preloader');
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
      if (isValentineDisabled()) {
        hidePreloaderImmediate();
        return;
      }
      const overlay = getOrCreateOverlay(isSubpageEntry);
      if (!overlay) return;
      overlay.classList.remove('is-hiding');
      scheduleHide(isSubpageEntry ? 550 : 450, 1600);
    }

    const cameFromSubpageLink = consumePendingNavFlag();

    if (document.body) {
      showPreloader(cameFromSubpageLink);
    } else {
      document.addEventListener('DOMContentLoaded', () => showPreloader(cameFromSubpageLink), { once: true });
    }

    window.addEventListener('load', () => {
      scheduleHide(cameFromSubpageLink ? 550 : 420, 1600);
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
  styleEl.id = 'cp-valentine-dynamic-styles';
  styleEl.textContent = `
    /* ==========================================================
       GRAFIKA W SEKCJI HERO + LEKKA WARSTWA KOLORU STRONY
       Wyraźna grafika w tle z delikatnym przykryciem i łagodnym ociepleniem prawej strony
       ========================================================== */
    .cp-valentine-active:not(.valentine-mode-off) .world-hero,
    .cp-valentine-active:not(.valentine-mode-off) .hero {
      position: relative;
      background-color: #090608 !important;
      overflow: hidden;
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-hero .hero-bg,
    .cp-valentine-active:not(.valentine-mode-off) .hero .hero-bg,
    .cp-valentine-active:not(.valentine-mode-off) .cp-val-hero-bg-layer {
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
      object-fit: cover !important;
      background-position: center center !important;
      background-size: cover !important;
      background-repeat: no-repeat !important;
      opacity: 0.96 !important;
      filter: brightness(0.92) contrast(1.04) saturate(1.02) sepia(0.06) hue-rotate(346deg) !important;
      -webkit-mask-image: none !important;
      mask-image: none !important;
      pointer-events: none !important;
      z-index: 0 !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-hero .hero-overlay,
    .cp-valentine-active:not(.valentine-mode-off) .hero .hero-overlay,
    .cp-valentine-active:not(.valentine-mode-off) .cp-val-hero-color-tint {
      position: absolute !important;
      inset: 0 !important;
      z-index: 1 !important;
      pointer-events: none !important;
      background:
        radial-gradient(ellipse 44% 72% at 88% 46%, rgba(88, 24, 43, 0.22) 0%, rgba(28, 9, 17, 0.24) 62%, transparent 100%),
        linear-gradient(90deg, rgba(24, 9, 16, 0.22) 0%, rgba(18, 7, 13, 0.20) 62%, rgba(36, 9, 20, 0.30) 100%),
        linear-gradient(180deg, rgba(28, 9, 17, 0.26) 0%, rgba(18, 7, 13, 0.28) 60%, rgba(9, 6, 8, 0.78) 100%) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-hero::after,
    .cp-valentine-active:not(.valentine-mode-off) .hero::after {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      z-index: 2 !important;
      pointer-events: none !important;
      background:
        linear-gradient(90deg, rgba(26, 8, 16, 0.14) 0%, rgba(26, 8, 16, 0.14) 64%, rgba(34, 9, 19, 0.22) 100%) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-hero > :not(.hero-bg):not(.hero-overlay):not(.cp-val-hero-bg-layer):not(.cp-val-hero-color-tint),
    .cp-valentine-active:not(.valentine-mode-off) .hero > :not(.hero-bg):not(.hero-overlay):not(.cp-val-hero-bg-layer):not(.cp-val-hero-color-tint) {
      position: relative;
      z-index: 3;
    }

    html.valentine-mode-off .world-hero::after,
    html.valentine-mode-off .hero::after,
    html.valentine-mode-off .cp-val-hero-bg-layer,
    html.valentine-mode-off .cp-val-hero-color-tint {
      display: none !important;
    }

    /* ==========================================================
       SEPARATOR RIFT, KOLOR IKONEK, RÓŻOWE POŚWIATY, PASKI I PRZYCISKI
       ========================================================== */
    .cp-valentine-active:not(.valentine-mode-off) .cp-hero-rift {
      position: relative;
      z-index: 4;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-hero-rift-arc {
      background:
        radial-gradient(ellipse 68% 48% at 50% 50%, rgba(244, 63, 94, 0.24) 0%, rgba(225, 29, 72, 0.09) 48%, transparent 76%),
        url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%201440%2096%22%20preserveAspectRatio%3D%22none%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22valRiftGrad%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%220%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23e11d48%22%20stop-opacity%3D%220%22/%3E%3Cstop%20offset%3D%2222%25%22%20stop-color%3D%22%23fb7185%22%20stop-opacity%3D%220.42%22/%3E%3Cstop%20offset%3D%2250%25%22%20stop-color%3D%22%23fda4af%22%20stop-opacity%3D%220.92%22/%3E%3Cstop%20offset%3D%2278%25%22%20stop-color%3D%22%23fb7185%22%20stop-opacity%3D%220.42%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23e11d48%22%20stop-opacity%3D%220%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d%3D%22M%200%2C54%20Q%20720%2C18%201440%2C54%22%20fill%3D%22none%22%20stroke%3D%22url%28%23valRiftGrad%29%22%20stroke-width%3D%222.2%22/%3E%3Cpath%20d%3D%22M%20180%2C56%20Q%20720%2C30%201260%2C56%22%20fill%3D%22none%22%20stroke%3D%22url%28%23valRiftGrad%29%22%20stroke-width%3D%221.1%22%20stroke-dasharray%3D%226%208%22/%3E%3C/svg%3E") center / 100% 100% no-repeat !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-hero-rift-sparks {
      background-image:
        radial-gradient(2.2px 2.2px at 22% 68%, rgba(253, 164, 175, 0.92), transparent),
        radial-gradient(2.6px 2.6px at 34% 38%, rgba(251, 113, 133, 0.92), transparent),
        radial-gradient(2px 2px at 45% 74%, rgba(253, 224, 71, 0.85), transparent),
        radial-gradient(3px 3px at 50% 42%, rgba(253, 164, 175, 0.95), transparent),
        radial-gradient(2.2px 2.2px at 56% 66%, rgba(244, 63, 94, 0.88), transparent),
        radial-gradient(2.5px 2.5px at 67% 36%, rgba(253, 164, 175, 0.88), transparent),
        radial-gradient(2px 2px at 78% 64%, rgba(251, 113, 133, 0.85), transparent) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-hero-rift-emblem {
      background: rgba(26, 9, 17, 0.96) !important;
      border-color: rgba(251, 113, 133, 0.88) !important;
      box-shadow: 0 0 18px rgba(225, 29, 72, 0.55), inset 0 0 8px rgba(251, 113, 133, 0.32) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-hero-rift-emblem span {
      background: #fda4af !important;
      box-shadow: 0 0 10px #fb7185 !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-tile .cube {
      background: linear-gradient(145deg, rgba(225, 29, 72, 0.22), rgba(159, 18, 57, 0.14)) !important;
      border-color: rgba(251, 113, 133, 0.45) !important;
      color: #fda4af !important;
      box-shadow: 0 0 14px rgba(244, 63, 94, 0.18), inset 0 1px 0 rgba(254, 205, 211, 0.2) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-tile:hover .cube {
      border-color: rgba(253, 164, 175, 0.78) !important;
      color: #ffe4e6 !important;
      box-shadow: 0 0 18px rgba(244, 63, 94, 0.32) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-tile .arrow {
      color: #fda4af !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-tile:hover {
      border-color: rgba(251, 113, 133, 0.48) !important;
      box-shadow:
        0 16px 34px rgba(0, 0, 0, 0.52),
        0 0 22px rgba(244, 63, 94, 0.16) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-tile svg.lucide,
    .cp-valentine-active:not(.valentine-mode-off) .world-tile [data-lucide],
    .cp-valentine-active:not(.valentine-mode-off) .comm-feature-card svg.lucide,
    .cp-valentine-active:not(.valentine-mode-off) .voice-icon-circle svg {
      color: #fda4af !important;
      filter: drop-shadow(0 0 6px rgba(244, 63, 94, 0.25));
    }

    .cp-valentine-active:not(.valentine-mode-off) .comm-feature-card {
      position: relative;
      border-left: 3.5px solid #ff738f !important;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.42) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .comm-feature-card::before {
      content: none !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-hero-strip-item,
    .cp-valentine-active:not(.valentine-mode-off) .hero-perks .hero-perk,
    .cp-valentine-active:not(.valentine-mode-off) .hero-perk,
    .cp-valentine-active:not(.valentine-mode-off) .hero-pills > *,
    .cp-valentine-active:not(.valentine-mode-off) .hero-badges > *,
    .cp-valentine-active:not(.valentine-mode-off) .hero-tags > *,
    .cp-valentine-active:not(.valentine-mode-off) .hero-highlights li,
    .cp-valentine-active:not(.valentine-mode-off) .hero-features .hero-feature,
    .cp-valentine-active:not(.valentine-mode-off) .world-hero [class*="pill"],
    .cp-valentine-active:not(.valentine-mode-off) .world-hero [class*="badge"],
    .cp-valentine-active:not(.valentine-mode-off) .world-hero [class*="perk"],
    .cp-valentine-active:not(.valentine-mode-off) .world-hero [class*="chip"],
    .cp-valentine-active:not(.valentine-mode-off) .world-hero [class*="item"] {
      border-left: 3.5px solid #ff738f !important;
      border-left-color: #ff738f !important;
      --accent: #ff738f !important;
      --gold: #ff738f !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-hero-strip-item::before,
    .cp-valentine-active:not(.valentine-mode-off) .hero-perks .hero-perk::before,
    .cp-valentine-active:not(.valentine-mode-off) .hero-perk::before,
    .cp-valentine-active:not(.valentine-mode-off) .world-hero [class*="pill"]::before,
    .cp-valentine-active:not(.valentine-mode-off) .world-hero [class*="badge"]::before,
    .cp-valentine-active:not(.valentine-mode-off) .world-hero [class*="perk"]::before,
    .cp-valentine-active:not(.valentine-mode-off) .world-hero [class*="chip"]::before {
      background: #ff738f !important;
      background-color: #ff738f !important;
      width: 3.5px !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-style-switcher {
      background: rgba(14, 15, 22, 0.92) !important;
      border: 1px solid rgba(251, 113, 133, 0.28) !important;
      border-radius: 14px !important;
      padding: 4px !important;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-style-btn {
      background: transparent !important;
      color: #f8fafc !important;
      border: 1px solid transparent !important;
      border-radius: 10px !important;
      transition: all 0.2s ease !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-style-btn.is-active,
    .cp-valentine-active:not(.valentine-mode-off) .cp-style-btn[aria-pressed="true"] {
      background: linear-gradient(180deg, #ff859b 0%, #e6395c 52%, #b81d3f 100%) !important;
      color: #ffffff !important;
      border: 1px solid rgba(255, 214, 224, 0.78) !important;
      box-shadow:
        0 0 18px rgba(244, 63, 94, 0.48),
        0 4px 12px rgba(159, 18, 57, 0.45),
        inset 0 1px 0 rgba(255, 255, 255, 0.45) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) body {
      background-image:
        radial-gradient(ellipse 85% 420px at 50% 8%, rgba(244, 63, 94, 0.11), transparent 72%),
        radial-gradient(ellipse 70% 460px at 15% 46%, rgba(225, 29, 72, 0.085), transparent 74%),
        radial-gradient(ellipse 75% 480px at 85% 74%, rgba(251, 113, 133, 0.08), transparent 74%);
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-strip {
      position: relative;
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-strip::before {
      content: "";
      position: absolute;
      inset: -24px 0 auto 0;
      height: 260px;
      pointer-events: none;
      z-index: 0;
      background:
        radial-gradient(ellipse 68% 150px at 50% 24%, rgba(244, 63, 94, 0.16), transparent 72%),
        radial-gradient(ellipse 46% 120px at 22% 55%, rgba(225, 29, 72, 0.10), transparent 74%),
        radial-gradient(ellipse 46% 120px at 78% 55%, rgba(251, 113, 133, 0.10), transparent 74%);
    }

    .cp-valentine-active:not(.valentine-mode-off) .world-strip > * {
      position: relative;
      z-index: 1;
    }

    html.valentine-mode-off .world-strip::before {
      display: none !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .section-divider,
    .cp-valentine-active:not(.valentine-mode-off) .cp-divider,
    .cp-valentine-active:not(.valentine-mode-off) .hero-divider,
    .cp-valentine-active:not(.valentine-mode-off) [class*="divider"] {
      filter: hue-rotate(308deg) saturate(1.18) brightness(1.04);
    }

    .cp-valentine-active:not(.valentine-mode-off) .section-divider::before,
    .cp-valentine-active:not(.valentine-mode-off) .section-divider::after,
    .cp-valentine-active:not(.valentine-mode-off) .cp-divider::before,
    .cp-valentine-active:not(.valentine-mode-off) .cp-divider::after {
      border-color: rgba(251, 113, 133, 0.55) !important;
      background-color: rgba(244, 63, 94, 0.35) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-top-val-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      z-index: 1005;
      pointer-events: none;
      background: linear-gradient(90deg, transparent, rgba(251, 113, 133, 0.85), rgba(250, 204, 21, 0.88), rgba(251, 113, 133, 0.85), transparent);
      box-shadow: 0 0 14px rgba(244, 63, 94, 0.45);
    }

    .cp-valentine-active:not(.valentine-mode-off) .site-footer.cp-val-footer-host {
      position: relative;
      overflow: visible;
    }

    .cp-footer-val-layer {
      position: absolute;
      top: -6px;
      left: 0;
      right: 0;
      height: 44px;
      pointer-events: none;
      z-index: 6;
      background-image: url("footer-walentynki-vector.svg");
      background-repeat: no-repeat;
      background-position: top center;
      background-size: 100% 100%;
    }

    .cp-footer-lights-layer {
      position: absolute;
      top: 6px;
      left: 0;
      right: 0;
      height: 52px;
      pointer-events: none;
      z-index: 7;
      background-image: url("footer-walentynki-lights-vector.svg");
      background-repeat: no-repeat;
      background-position: top center;
      background-size: 100% 100%;
      animation: cpValFooterLightsPulse 4.2s ease-in-out infinite;
    }

    @keyframes cpValFooterLightsPulse {
      0%, 100% { opacity: 0.86; }
      50% { opacity: 1; }
    }

    /* ==========================================================
       DOPASOWANIE PASKA NAWIGACJI (NAV / HEADER) DO TŁA I PALETY STRONY
       ========================================================== */
    .cp-valentine-active:not(.valentine-mode-off) #site-header,
    .cp-valentine-active:not(.valentine-mode-off) .site-header,
    .cp-valentine-active:not(.valentine-mode-off) header.site-header nav,
    .cp-valentine-active:not(.valentine-mode-off) .site-nav {
      background: linear-gradient(180deg, rgba(22, 9, 16, 0.62) 0%, rgba(14, 7, 12, 0.44) 100%) !important;
      border-bottom-color: rgba(251, 113, 133, 0.20) !important;
      backdrop-filter: blur(10px) saturate(120%) !important;
      -webkit-backdrop-filter: blur(10px) saturate(120%) !important;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28) !important;
    }

    /* Walentynkowa girlanda SVG z serduszkami na dole paska nawigacji */
    .cp-nav-garland {
      position: absolute;
      left: 0;
      right: 0;
      bottom: -14px;
      height: 15px;
      pointer-events: none;
      z-index: 1002;
      overflow: visible;
      background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20160%2015%22%20width%3D%22160%22%20height%3D%2215%22%20fill%3D%22none%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22navHeartGrad%22%20x1%3D%220%22%20y1%3D%222%22%20x2%3D%220%22%20y2%3D%2214%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23fda4af%22/%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23f43f5e%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23be123c%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d%3D%22M%200%2C2%20Q%2040%2C6%2080%2C2%20T%20160%2C2%22%20stroke%3D%22%23fb7185%22%20stroke-opacity%3D%220.48%22%20stroke-width%3D%221.1%22/%3E%3Cline%20x1%3D%2240%22%20y1%3D%224%22%20x2%3D%2240%22%20y2%3D%227.5%22%20stroke%3D%22%23fde047%22%20stroke-opacity%3D%220.65%22%20stroke-width%3D%220.9%22/%3E%3Cpath%20d%3D%22M%2040%2C8.2%20C%2038.1%2C6.2%2035.2%2C6.6%2035.2%209.1%20C%2035.2%2011.2%2040%2014.4%2040%2014.4%20C%2040%2014.4%2044.8%2011.2%2044.8%209.1%20C%2044.8%206.6%2041.9%2C6.2%2040%2C8.2%20Z%22%20fill%3D%22url%28%23navHeartGrad%29%22%20stroke%3D%22%23fff1f2%22%20stroke-opacity%3D%220.75%22%20stroke-width%3D%220.6%22/%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%223.8%22%20r%3D%221.4%22%20fill%3D%22%23fde047%22/%3E%3Cline%20x1%3D%22120%22%20y1%3D%224%22%20x2%3D%22120%22%20y2%3D%227.5%22%20stroke%3D%22%23fde047%22%20stroke-opacity%3D%220.65%22%20stroke-width%3D%220.9%22/%3E%3Cpath%20d%3D%22M%20120%2C8.2%20C%20118.1%2C6.2%20115.2%2C6.6%20115.2%209.1%20C%20115.2%2011.2%20120%2014.4%20120%2014.4%20C%20120%2014.4%20124.8%2011.2%20124.8%209.1%20C%20124.8%206.6%20121.9%2C6.2%20120%2C8.2%20Z%22%20fill%3D%22url%28%23navHeartGrad%29%22%20stroke%3D%22%23fff1f2%22%20stroke-opacity%3D%220.75%22%20stroke-width%3D%220.6%22/%3E%3C/svg%3E");
      background-repeat: repeat-x;
      background-position: top center;
      background-size: 160px 15px;
      opacity: 0.96;
      filter: drop-shadow(0 2px 6px rgba(244, 63, 94, 0.35));
    }

    .cp-nav-garland::before {
      content: "";
      position: absolute;
      top: 0;
      left: 10%;
      right: 10%;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(251, 113, 133, 0.35), rgba(253, 224, 71, 0.38), rgba(251, 113, 133, 0.35), transparent);
      pointer-events: none;
    }

    /* Aktywny link i pozycje w nav — spójne z różowo-złotą paletą, łagodniejsze niż główny przycisk "Nowy styl" */
    .cp-valentine-active:not(.valentine-mode-off) .site-header a.active,
    .cp-valentine-active:not(.valentine-mode-off) .site-header a[aria-current="page"],
    .cp-valentine-active:not(.valentine-mode-off) .site-nav a.active,
    .cp-valentine-active:not(.valentine-mode-off) .site-nav a[aria-current="page"],
    .cp-valentine-active:not(.valentine-mode-off) .nav-link.active {
      background: linear-gradient(160deg, rgba(88, 20, 42, 0.68), rgba(34, 10, 20, 0.85)) !important;
      color: #fff1f2 !important;
      border: 1px solid rgba(251, 113, 133, 0.42) !important;
      box-shadow: 0 0 12px rgba(244, 63, 94, 0.18), inset 0 1px 0 rgba(254, 205, 211, 0.18) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .site-header a:hover svg,
    .cp-valentine-active:not(.valentine-mode-off) .site-nav a:hover svg {
      color: #fda4af !important;
      stroke: #fda4af !important;
    }

    /* Odznaka BRAK TRANSMISJI w nav — ciemno-bordowe szkło z delikatnym akcentem */
    .cp-valentine-active:not(.valentine-mode-off) .site-header [class*="stream"],
    .cp-valentine-active:not(.valentine-mode-off) .site-header [class*="live-status"],
    .cp-valentine-active:not(.valentine-mode-off) .site-header .no-stream,
    .cp-valentine-active:not(.valentine-mode-off) .site-header #yt-status-pill {
      background: rgba(28, 10, 18, 0.84) !important;
      border-color: rgba(251, 113, 133, 0.28) !important;
      color: #fecdd3 !important;
    }

    /* Przycisk "Zaloguj przez Discord" w nav — ocieplony do palety różowo-bordowej z zachowaniem spójności */
    .cp-valentine-active:not(.valentine-mode-off) .site-header a[href*="discord"],
    .cp-valentine-active:not(.valentine-mode-off) .site-header button[class*="discord"],
    .cp-valentine-active:not(.valentine-mode-off) .site-header a[class*="discord"],
    .cp-valentine-active:not(.valentine-mode-off) .discord-login-btn {
      background: linear-gradient(180deg, rgba(132, 24, 58, 0.92) 0%, rgba(76, 12, 34, 0.96) 100%) !important;
      color: #fff1f2 !important;
      border: 1px solid rgba(251, 113, 133, 0.56) !important;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.42), 0 0 12px rgba(244, 63, 94, 0.22), inset 0 1px 0 rgba(254, 205, 211, 0.22) !important;
      transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.25s ease, transform 0.2s ease !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .site-header a[href*="discord"]:hover,
    .cp-valentine-active:not(.valentine-mode-off) .site-header button[class*="discord"]:hover,
    .cp-valentine-active:not(.valentine-mode-off) .site-header a[class*="discord"]:hover,
    .cp-valentine-active:not(.valentine-mode-off) .discord-login-btn:hover {
      background: linear-gradient(180deg, #ff859b 0%, #e6395c 54%, #b81d3f 100%) !important;
      color: #ffffff !important;
      border-color: rgba(255, 214, 224, 0.84) !important;
      box-shadow: 0 0 18px rgba(244, 63, 94, 0.45), 0 6px 18px rgba(159, 18, 57, 0.45) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-drift-box {
      position: relative;
    }

    .cp-val-cap-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      width: 100%;
      height: 34px;
      border-top-left-radius: inherit;
      border-top-right-radius: inherit;
      pointer-events: none;
      z-index: 8;
      background-image:
        url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20156%2034%22%20width%3D%22156%22%20height%3D%2234%22%20fill%3D%22none%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22valCornerGrad%22%20x1%3D%2218%22%20y1%3D%222%22%20x2%3D%22152%22%20y2%3D%2230%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23fb7185%22%20stop-opacity%3D%220.14%22/%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23fda4af%22%20stop-opacity%3D%220.82%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23fde047%22%20stop-opacity%3D%220.95%22/%3E%3C/linearGradient%3E%3ClinearGradient%20id%3D%22valHeartFill%22%20x1%3D%22126%22%20y1%3D%227%22%20x2%3D%22144%22%20y2%3D%2223%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23fda4af%22/%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23f43f5e%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23be123c%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d%3D%22M%2022%2C1.5%20H%20126%20C%20142%2C1.5%20154.5%2C12%20154.5%2C28%22%20stroke%3D%22url%28%23valCornerGrad%29%22%20stroke-width%3D%221.6%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M%2070%2C8.5%20C%2086%2C8%20100%2C9.5%20114%2C14%22%20stroke%3D%22%23fda4af%22%20stroke-opacity%3D%220.48%22%20stroke-width%3D%221.15%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M%2092%2C11.5%20C%2099%2C13%20105%2C15.5%20111%2C18.5%22%20stroke%3D%22%23fde047%22%20stroke-opacity%3D%220.36%22%20stroke-width%3D%220.95%22%20stroke-linecap%3D%22round%22/%3E%3Ccircle%20cx%3D%22118%22%20cy%3D%2215.5%22%20r%3D%221.7%22%20fill%3D%22%23fde047%22/%3E%3Ccircle%20cx%3D%22146%22%20cy%3D%2222.5%22%20r%3D%221.3%22%20fill%3D%22%23fda4af%22%20fill-opacity%3D%220.85%22/%3E%3Cpath%20d%3D%22M%20135%2C11%20C%20133.1%2C8.8%20129.6%2C9.3%20129.6%2012.2%20C%20129.6%2014.7%20135%2018.6%20135%2018.6%20C%20135%2018.6%20140.4%2014.7%20140.4%2012.2%20C%20140.4%209.3%20136.9%2C8.8%20135%2C11%20Z%22%20fill%3D%22url%28%23valHeartFill%29%22%20stroke%3D%22%23fff1f2%22%20stroke-opacity%3D%220.8%22%20stroke-width%3D%220.75%22/%3E%3C/svg%3E"),
        url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2076%2024%22%20width%3D%2276%22%20height%3D%2224%22%20fill%3D%22none%22%3E%3Cpath%20d%3D%22M%201.5%2C20%20C%201.5%2C8.5%2010.5%2C1.5%2024%2C1.5%20H%2056%22%20stroke%3D%22%23fda4af%22%20stroke-opacity%3D%220.42%22%20stroke-width%3D%221.2%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M%2044%2C7.5%20C%2050%2C7%2056%2C8%2062%2C10%22%20stroke%3D%22%23fde047%22%20stroke-opacity%3D%220.32%22%20stroke-width%3D%220.9%22%20stroke-linecap%3D%22round%22/%3E%3Ccircle%20cx%3D%2265%22%20cy%3D%2210.8%22%20r%3D%221.25%22%20fill%3D%22%23fda4af%22%20fill-opacity%3D%220.75%22/%3E%3C/svg%3E"),
        radial-gradient(ellipse 38% 18px at 90% 2px, rgba(251, 113, 133, 0.22), transparent 75%),
        linear-gradient(90deg, rgba(251, 113, 133, 0.10) 0%, rgba(251, 113, 133, 0.44) 55%, rgba(253, 224, 71, 0.58) 100%);
      background-repeat: no-repeat, no-repeat, no-repeat, no-repeat;
      background-position: top right, top left, top right, top left;
      background-size: 156px 34px, 76px 24px, 100% 18px, 100% 1.5px;
      opacity: 0.98;
      filter: drop-shadow(0 2px 7px rgba(225, 29, 72, 0.24));
    }

    .cp-val-cap-overlay--subtle {
      height: 28px;
      background-size: 126px 28px, 60px 20px, 100% 14px, 100% 1.2px;
      opacity: 0.90;
    }

    /* ==========================================================
       DODATKOWE EFEKTY NA BOXY (POŚWIATA, POŁYSK GÓRY, HOVER)
       Spójne z ciemnym tłem, różem i złotem strony
       ========================================================== */
    .cp-valentine-active:not(.valentine-mode-off) .cp-val-drift-box {
      border-color: rgba(251, 113, 133, 0.24);
      box-shadow:
        0 14px 32px rgba(0, 0, 0, 0.44),
        inset 0 1px 0 rgba(254, 205, 211, 0.14);
      transition:
        border-color 0.25s ease,
        box-shadow 0.28s ease,
        transform 0.25s ease;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-drift-box::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 7;
      background:
        radial-gradient(ellipse 55% 36% at 88% 4%, rgba(251, 113, 133, 0.14), transparent 72%),
        radial-gradient(ellipse 42% 28% at 14% 96%, rgba(250, 204, 21, 0.065), transparent 75%),
        linear-gradient(
          105deg,
          transparent 0%,
          transparent 42%,
          rgba(253, 164, 175, 0.09) 50%,
          rgba(253, 224, 71, 0.08) 54%,
          transparent 62%,
          transparent 100%
        );
      background-size: 100% 100%, 100% 100%, 240% 100%;
      background-position: 0 0, 0 0, 120% 0;
      opacity: 0.88;
      animation: cpValBoxAmbientSweep 11s ease-in-out infinite;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-drift-box:hover {
      border-color: rgba(251, 113, 133, 0.44);
      box-shadow:
        0 18px 40px rgba(0, 0, 0, 0.56),
        0 0 22px rgba(244, 63, 94, 0.18),
        0 0 12px rgba(250, 204, 21, 0.09),
        inset 0 1px 0 rgba(254, 205, 211, 0.24);
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-drift-box:hover .cp-val-cap-overlay {
      filter: drop-shadow(0 2px 10px rgba(244, 63, 94, 0.36)) brightness(1.06);
    }

    @keyframes cpValBoxAmbientSweep {
      0%, 76% { background-position: 0 0, 0 0, 130% 0; }
      94%, 100% { background-position: 0 0, 0 0, -130% 0; }
    }

    html.valentine-mode-off .cp-val-drift-box::after {
      display: none !important;
    }

    /* ==========================================================
       DODATKOWY ORNAMENT SVG W DOLNYM NAROŻNIKU BOXY
       Spójny z górnym zawijasem SVG, różem i złotem strony
       ========================================================== */
    .cp-val-bottom-svg {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 132px;
      height: 28px;
      border-bottom-right-radius: inherit;
      pointer-events: none;
      z-index: 8;
      opacity: 0.92;
      background-repeat: no-repeat;
      background-position: right bottom;
      background-size: 132px 28px;
      background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20132%2028%22%20width%3D%22132%22%20height%3D%2228%22%20fill%3D%22none%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22valBotGrad%22%20x1%3D%2216%22%20y1%3D%2226%22%20x2%3D%22130%22%20y2%3D%222%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23fb7185%22%20stop-opacity%3D%220.08%22/%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23fda4af%22%20stop-opacity%3D%220.68%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23fde047%22%20stop-opacity%3D%220.85%22/%3E%3C/linearGradient%3E%3ClinearGradient%20id%3D%22valBotHeart%22%20x1%3D%22106%22%20y1%3D%2210%22%20x2%3D%22120%22%20y2%3D%2222%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23fda4af%22/%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23f43f5e%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23be123c%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d%3D%22M%2024%2C26.5%20H%20108%20C%20122%2C26.5%20130.5%2C17.5%20130.5%2C4%22%20stroke%3D%22url%28%23valBotGrad%29%22%20stroke-width%3D%221.45%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M%2064%2C20.5%20C%2078%2C21%2090%2C19.5%20101%2C15.5%22%20stroke%3D%22%23fda4af%22%20stroke-opacity%3D%220.38%22%20stroke-width%3D%221%22%20stroke-linecap%3D%22round%22/%3E%3Ccircle%20cx%3D%22104%22%20cy%3D%2214.2%22%20r%3D%221.45%22%20fill%3D%22%23fde047%22/%3E%3Cpath%20d%3D%22M%20116%2C13%20C%20114.5%2C11.2%20111.6%2C11.6%20111.6%2014%20C%20111.6%2016%20116%2019.2%20116%2019.2%20C%20116%2019.2%20120.4%2016%20120.4%2014%20C%20120.4%2011.6%20117.5%2C11.2%20116%2C13%20Z%22%20fill%3D%22url%28%23valBotHeart%29%22%20stroke%3D%22%23fff1f2%22%20stroke-opacity%3D%220.68%22%20stroke-width%3D%220.65%22/%3E%3C/svg%3E");
      filter: drop-shadow(0 -1px 6px rgba(225, 29, 72, 0.2));
      transition: opacity 0.25s ease, filter 0.25s ease;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-drift-box:hover .cp-val-bottom-svg {
      opacity: 1;
      filter: drop-shadow(0 -1px 9px rgba(244, 63, 94, 0.34));
    }

    html.valentine-mode-off .cp-val-bottom-svg {
      display: none !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card {
      position: relative !important;
      border-color: rgba(251, 113, 133, 0.34) !important;
      box-shadow:
        0 14px 32px rgba(0, 0, 0, 0.52),
        0 0 18px rgba(244, 63, 94, 0.12),
        inset 0 1px 0 rgba(254, 205, 211, 0.16) !important;
      transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.28s ease !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card:hover,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card:hover {
      transform: translateY(-4px) !important;
      border-color: rgba(253, 164, 175, 0.62) !important;
      box-shadow:
        0 20px 42px rgba(0, 0, 0, 0.62),
        0 0 26px rgba(244, 63, 94, 0.24),
        0 0 12px rgba(253, 224, 71, 0.12) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-val-cap-overlay,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-val-cap-overlay,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-val-bottom-svg,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-val-bottom-svg,
    .cp-valentine-active:not(.valentine-mode-off) .cp-val-server-list-top-cap {
      display: none !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card::before,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card::before {
      content: "" !important;
      position: absolute !important;
      top: 0 !important;
      left: 6% !important;
      right: 6% !important;
      height: 2px !important;
      border-radius: 999px !important;
      background: linear-gradient(90deg, transparent, rgba(251, 113, 133, 0.78), rgba(253, 224, 71, 0.92), rgba(251, 113, 133, 0.78), transparent) !important;
      box-shadow: 0 0 10px rgba(244, 63, 94, 0.45) !important;
      pointer-events: none !important;
      z-index: 12 !important;
      opacity: 0.95 !important;
    }

    /* Przywracamy walentynkowe narożniki SVG z serduszkiem i ujednolicamy kolorowe narożniki bazowe kart */
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-val-svg-top {
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      width: 118px !important;
      height: 26px !important;
      border-top-left-radius: inherit !important;
      pointer-events: none !important;
      z-index: 11 !important;
      opacity: 0.94 !important;
      background-repeat: no-repeat !important;
      background-position: top left !important;
      background-size: 118px 26px !important;
      background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20118%2026%22%20width%3D%22118%22%20height%3D%2226%22%20fill%3D%22none%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22srvTopLine%22%20x1%3D%222%22%20y1%3D%2224%22%20x2%3D%22114%22%20y2%3D%222%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23fde047%22%20stop-opacity%3D%220.88%22/%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23fda4af%22%20stop-opacity%3D%220.72%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23fb7185%22%20stop-opacity%3D%220.08%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d%3D%22M%201.5%2C23%20C%201.5%2C9%209.5%2C1.5%2024%2C1.5%20H%20104%22%20stroke%3D%22url%28%23srvTopLine%29%22%20stroke-width%3D%221.45%22%20stroke-linecap%3D%22round%22/%3E%3Ccircle%20cx%3D%2296%22%20cy%3D%228.5%22%20r%3D%221.4%22%20fill%3D%22%23fde047%22%20fill-opacity%3D%220.85%22/%3E%3C/svg%3E") !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-server-val-svg-bot {
      position: absolute !important;
      right: 0 !important;
      bottom: 0 !important;
      width: 112px !important;
      height: 24px !important;
      border-bottom-right-radius: inherit !important;
      pointer-events: none !important;
      z-index: 11 !important;
      opacity: 0.94 !important;
      background-repeat: no-repeat !important;
      background-position: right bottom !important;
      background-size: 112px 24px !important;
      background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20112%2024%22%20width%3D%22112%22%20height%3D%2224%22%20fill%3D%22none%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22srvBotLine%22%20x1%3D%2214%22%20y1%3D%2222%22%20x2%3D%22110%22%20y2%3D%222%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23fb7185%22%20stop-opacity%3D%220.08%22/%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23fda4af%22%20stop-opacity%3D%220.68%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23fde047%22%20stop-opacity%3D%220.88%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath%20d%3D%22M%2018%2C22.5%20H%2088%20C%20102%2C22.5%20110.5%2C14.5%20110.5%2C2%22%20stroke%3D%22url%28%23srvBotLine%29%22%20stroke-width%3D%221.45%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M%2096%2C11%20C%2094.6%2C9.4%2092%2C9.8%2092%2012%20C%2092%2013.8%2096%2016.6%2096%2016.6%20C%2096%2016.6%20100%2013.8%20100%2012%20C%20100%209.8%2097.4%2C9.4%2096%2C11%20Z%22%20fill%3D%22%23fb7185%22%20fill-opacity%3D%220.88%22/%3E%3C/svg%3E") !important;
    }

    /* 1. Ukrywamy kanciaste narożniki bazowe (.cp-forge-corner), aby nie dublowały się z zaokrąglonymi łukami SVG z serduszkiem */
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card.card-valheim .cp-forge-corner,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card.card-conan .cp-forge-corner,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card.card-enshrouded .cp-forge-corner,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-corner {
      opacity: 0 !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }

    /* 2. Plakietki trybu w lewym górnym rogu (PVE SURVIVAL / PVP / PVE) — ciemne szkło z różowo-złotą obwódką */
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-mode,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-pill,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-server-badge,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-server-badge,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card [class*="mode"],
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card [class*="badge"] {
      background: linear-gradient(145deg, rgba(36, 12, 23, 0.88), rgba(16, 7, 13, 0.92)) !important;
      color: #ffe4e6 !important;
      border: 1px solid rgba(251, 113, 133, 0.48) !important;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(254, 205, 211, 0.2) !important;
      backdrop-filter: blur(6px) !important;
    }

    /* 3. Medalion z ikoną gry na środku karty (młot, miecz, kompas) — spójny różowo-złoty pierścień */
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card.card-valheim .cp-forge-crest,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card.card-conan .cp-forge-crest,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card.card-enshrouded .cp-forge-crest,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-crest {
      background: radial-gradient(circle, rgba(44, 14, 28, 0.96), rgba(18, 7, 14, 0.98)) !important;
      border: 1.5px solid rgba(253, 224, 71, 0.68) !important;
      color: #fda4af !important;
      box-shadow:
        0 8px 22px rgba(0, 0, 0, 0.72),
        0 0 18px rgba(244, 63, 94, 0.32),
        inset 0 0 10px rgba(253, 224, 71, 0.16) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-crest svg {
      color: #fda4af !important;
      stroke: #fda4af !important;
      filter: drop-shadow(0 0 6px rgba(244, 63, 94, 0.45)) !important;
    }

    /* 4. Winieta (przyciemnienie) pod tytułem gry i pigułką 14 LUTEGO dla lepszego kontrastu na jasnym tle nieba */
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-banner::after,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-server-banner::after {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      pointer-events: none !important;
      background: linear-gradient(
        180deg,
        rgba(14, 6, 11, 0.16) 0%,
        rgba(22, 8, 16, 0.48) 52%,
        rgba(15, 6, 11, 0.94) 100%
      ) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-title-block,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-server-title-wrap {
      position: relative !important;
      z-index: 3 !important;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.85) !important;
    }

    /* 5. Ujednolicenie przycisków "GRAJ TERAZ" i ich ikonek do spójnej palety różowo-złotej */
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card.card-valheim .cp-forge-join-btn,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card.card-conan .cp-forge-join-btn,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card.card-enshrouded .cp-forge-join-btn,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-join-btn,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card.card-valheim .cp-join-btn,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card.card-conan .cp-join-btn,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card.card-enshrouded .cp-join-btn,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-join-btn,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card a[class*="join"],
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card button[class*="join"] {
      background: linear-gradient(180deg, rgba(72, 16, 36, 0.88) 0%, rgba(36, 10, 21, 0.95) 100%) !important;
      color: #fff1f2 !important;
      border: 1px solid rgba(251, 113, 133, 0.56) !important;
      box-shadow:
        0 6px 18px rgba(0, 0, 0, 0.48),
        0 0 14px rgba(244, 63, 94, 0.2),
        inset 0 1px 0 rgba(254, 205, 211, 0.24) !important;
      transition: transform 0.2s ease, border-color 0.22s ease, box-shadow 0.25s ease, background 0.25s ease !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-join-btn:hover,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-join-btn:hover,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card a[class*="join"]:hover,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card button[class*="join"]:hover {
      background: linear-gradient(180deg, #ff859b 0%, #e6395c 54%, #b81d3f 100%) !important;
      color: #ffffff !important;
      border-color: rgba(255, 214, 224, 0.85) !important;
      box-shadow:
        0 0 20px rgba(244, 63, 94, 0.48),
        0 8px 22px rgba(159, 18, 57, 0.45),
        inset 0 1px 0 rgba(255, 255, 255, 0.42) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-join-btn svg,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-join-btn svg,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card a[class*="join"] svg,
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card button[class*="join"] svg {
      color: #fde047 !important;
      stroke: #fde047 !important;
      filter: drop-shadow(0 0 5px rgba(253, 224, 71, 0.4)) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-join-btn:hover svg,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-join-btn:hover svg {
      color: #ffffff !important;
      stroke: #ffffff !important;
    }

    /* 6. Pasek IP, status Offline oraz dolne tagi na kartach serwerów */
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-ip-bar:hover,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-server-ip-panel:hover {
      border-color: rgba(251, 113, 133, 0.62) !important;
      box-shadow: 0 0 12px rgba(244, 63, 94, 0.18) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .status.offline,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .status.offline {
      color: #fda4af !important;
      opacity: 0.88 !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .status.offline .dot,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .status.offline .dot {
      background: #fb7185 !important;
      box-shadow: 0 0 7px rgba(251, 113, 133, 0.65) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-tags,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-gameplay-tags {
      border-top-color: rgba(251, 113, 133, 0.18) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card .cp-forge-tag:hover,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card .cp-gameplay-tag:hover {
      border-color: rgba(251, 113, 133, 0.52) !important;
      color: #ffe4e6 !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card,
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card {
      --server-accent: #fb7185 !important;
      --accent: #fb7185 !important;
      --card-accent: #fb7185 !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card [class*="corner"],
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card [class*="corner"],
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card [class*="bracket"],
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card [class*="bracket"],
    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card [class*="accent-border"],
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card [class*="accent-border"] {
      border-color: rgba(251, 113, 133, 0.55) !important;
      color: #fda4af !important;
      background-color: transparent !important;
      box-shadow: none !important;
      filter: hue-rotate(0deg) saturate(0.85) brightness(0.95) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-forge-card > *:not(.cp-server-val-svg-top):not(.cp-server-val-svg-bot):not(.cp-server-val-corner):not(.cp-server-val-tag):not(.cp-server-val-perk),
    .cp-valentine-active:not(.valentine-mode-off) .cp-server-card > *:not(.cp-server-val-svg-top):not(.cp-server-val-svg-bot):not(.cp-server-val-corner):not(.cp-server-val-tag):not(.cp-server-val-perk) {
      --accent: #fb7185;
    }

    html.valentine-mode-off .cp-server-val-svg-top,
    html.valentine-mode-off .cp-server-val-svg-bot {
      display: none !important;
    }

    .discord-custom-banner .cp-val-cap-overlay,
    .lanyard-user-box .cp-val-cap-overlay,
    .custom-card1 .cp-val-cap-overlay,
    .custom-card .cp-val-cap-overlay {
      display: none !important;
    }

    .cp-val-hero-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      margin-bottom: 12px;
      padding: 5px 14px;
      border-radius: 999px;
      background: rgba(36, 12, 22, 0.82);
      border: 1px solid rgba(251, 113, 133, 0.42);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.14);
      color: #fde68a;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      backdrop-filter: blur(6px);
    }

    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box.cp-val-frost-panel {
      border-color: rgba(251, 113, 133, 0.42) !important;
      box-shadow:
        0 18px 42px rgba(0, 0, 0, 0.58),
        0 0 24px rgba(244, 63, 94, 0.15),
        inset 0 1px 0 rgba(254, 205, 211, 0.28) !important;
    }

    .cp-val-discord-note {
      margin-top: 0.75rem;
      padding-top: 0.65rem;
      border-top: 1px solid rgba(251, 113, 133, 0.18);
      text-align: center;
      font-size: 0.76rem;
      color: #fecdd3;
      letter-spacing: 0.02em;
    }

    .cp-server-val-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-left: 8px;
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 0.64rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: #fde68a;
      background: linear-gradient(135deg, rgba(190, 24, 93, 0.28), rgba(24, 10, 17, 0.82));
      border: 1px solid rgba(251, 113, 133, 0.45);
      box-shadow: 0 0 12px rgba(244, 63, 94, 0.18);
      vertical-align: middle;
      pointer-events: none;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-server-val-corner {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 4;
      border-radius: inherit;
      background:
        radial-gradient(ellipse 68% 36% at 50% 0%, rgba(251, 113, 133, 0.14), transparent 72%),
        radial-gradient(ellipse 56% 28% at 50% 100%, rgba(250, 204, 21, 0.08), transparent 75%);
      opacity: 0.92;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-server-val-corner::after {
      content: none !important;
    }

    .cp-server-val-perk {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      margin-top: 7px;
      padding: 3px 11px;
      border-radius: 999px;
      font-size: 0.68rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: #ffe4e6;
      background: linear-gradient(90deg, rgba(251, 113, 133, 0.12), rgba(253, 224, 71, 0.08), rgba(251, 113, 133, 0.12));
      border: 1px solid rgba(251, 113, 133, 0.34);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
      pointer-events: none;
    }

    .cp-val-live-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      margin-left: 8px;
      padding: 2px 9px;
      border-radius: 999px;
      background: rgba(244, 63, 94, 0.16);
      border: 1px solid rgba(251, 113, 133, 0.38);
      color: #ffe4e6;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.04em;
    }

    .cp-valentine-active:not(.valentine-mode-off) .voice-zone-box.cp-val-hearth-box {
      position: relative;
      overflow: hidden;
    }

    .cp-valentine-active:not(.valentine-mode-off) .voice-zone-box.cp-val-hearth-box::before {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(circle at 50% 35%, rgba(244, 63, 94, 0.13), rgba(250, 204, 21, 0.04) 48%, transparent 75%);
      z-index: 1;
    }

    .cp-valentine-active:not(.valentine-mode-off) .voice-icon-circle.cp-val-hearth-glow {
      border-color: rgba(251, 113, 133, 0.68) !important;
      background: radial-gradient(circle, rgba(244, 63, 94, 0.24), rgba(225, 29, 72, 0.1)) !important;
      box-shadow: 0 0 28px rgba(244, 63, 94, 0.3), inset 0 0 12px rgba(253, 224, 71, 0.16) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-voice-note {
      display: inline-block;
      margin-bottom: 0.75rem;
      padding: 3px 10px;
      border-radius: 999px;
      background: rgba(244, 63, 94, 0.15);
      border: 1px solid rgba(251, 113, 133, 0.36);
      color: #fde68a;
      font-size: 0.74rem;
      font-weight: 600;
    }

    .cp-valentine-active:not(.valentine-mode-off) .step.cp-val-step-accent {
      position: relative;
      transition: border-color 0.25s ease, box-shadow 0.25s ease;
    }

    .cp-valentine-active:not(.valentine-mode-off) .step.cp-val-step-accent::after {
      content: "♥";
      position: absolute;
      top: 10px;
      right: 12px;
      font-size: 0.74rem;
      color: rgba(251, 113, 133, 0.55);
      pointer-events: none;
    }

    .cp-valentine-active:not(.valentine-mode-off) .step.cp-val-step-accent:hover {
      border-color: rgba(251, 113, 133, 0.48) !important;
      box-shadow: 0 14px 32px rgba(225, 29, 72, 0.14), 0 0 16px rgba(250, 204, 21, 0.14);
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
      background: #fb7185;
      box-shadow: 0 0 8px rgba(244, 63, 94, 0.75);
      animation: cpValBulbTwinkle 3.8s ease-in-out infinite;
    }

    .cp-banner-bulb:nth-child(even) {
      background: #fde047;
      box-shadow: 0 0 8px rgba(250, 204, 21, 0.75);
      animation-delay: -1.4s;
    }

    .cp-valentine-active:not(.valentine-mode-off) .discord-banner-illustrated.cp-val-banner-accent {
      border-color: rgba(251, 113, 133, 0.36) !important;
    }

    .cp-val-banner-tag {
      display: block;
      width: fit-content;
      max-width: 100%;
      margin-bottom: 0.65rem;
      padding: 4px 12px;
      border-radius: 999px;
      background: rgba(225, 29, 72, 0.18);
      border: 1px solid rgba(251, 113, 133, 0.42);
      color: #fde68a;
      font-size: 0.76rem;
      font-weight: 700;
      line-height: 1.35;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-cta-shimmer {
      position: relative;
      overflow: hidden;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-cta-shimmer::after {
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
        rgba(251, 113, 133, 0.16) 65%,
        transparent 100%
      );
      animation: cpValCtaSlowSweep 8.5s ease-in-out infinite;
      pointer-events: none;
    }

    @keyframes cpValCtaSlowSweep {
      0%, 72% { left: -130%; }
      92%, 100% { left: 165%; }
    }

    .cp-valentine-active:not(.valentine-mode-off) main#main.cp-val-mid-bg {
      background-color: #090608 !important;
      background-image:
        radial-gradient(ellipse 80% 420px at 50% 18%, rgba(244, 63, 94, 0.065), transparent 72%),
        radial-gradient(ellipse 80% 420px at 50% 62%, rgba(225, 29, 72, 0.055), transparent 74%),
        linear-gradient(180deg, #090608 0%, #0b0609 50%, #080507 100%) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-mid-bg > section.section {
      position: relative;
      background-color: transparent !important;
      background-image: none !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-mid-bg > section.section::before,
    .cp-valentine-active:not(.valentine-mode-off) .cp-val-mid-bg > section.section::after {
      content: none !important;
      background: none !important;
      background-image: none !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-mid-bg > section.section > * {
      position: relative;
      z-index: 1;
    }

    .cp-valentine-active:not(.valentine-mode-off) .site-footer.cp-val-footer-bg {
      position: relative;
      background-color: #090608;
      background-image:
        radial-gradient(ellipse 95% 240px at 50% 0%, rgba(251, 113, 133, 0.12), transparent 72%),
        radial-gradient(ellipse 75% 220px at 20% 85%, rgba(250, 204, 21, 0.08), transparent 74%),
        radial-gradient(ellipse 75% 220px at 80% 85%, rgba(225, 29, 72, 0.09), transparent 74%);
      border-top: 1px solid rgba(251, 113, 133, 0.32);
      box-shadow: inset 0 16px 30px -18px rgba(244, 63, 94, 0.18);
    }

    .cp-valentine-active:not(.valentine-mode-off) .site-footer.cp-val-footer-bg .footer-bottom {
      border-top-color: rgba(251, 113, 133, 0.15);
    }

    .cp-valentine-active:not(.valentine-mode-off) .site-footer.cp-val-footer-bg .footer-bottom::before,
    .cp-valentine-active:not(.valentine-mode-off) .site-footer.cp-val-footer-bg .footer-bottom::after {
      background: linear-gradient(90deg, transparent, rgba(251, 113, 133, 0.45), rgba(253, 224, 71, 0.45), transparent) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-footer-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 10px;
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
      color: #fde68a;
      background: rgba(225, 29, 72, 0.2);
      border: 1px solid rgba(251, 113, 133, 0.4);
    }

    /* ==========================================================
       KLIMATYCZNE DOPRACOWANIE: ŚRODKOWE SEKCJE, LIVE, BANER I PRZYCISKI
       ========================================================== */
    .cp-valentine-active:not(.valentine-mode-off) .yt-live-card,
    .cp-valentine-active:not(.valentine-mode-off) .live-stream-box,
    .cp-valentine-active:not(.valentine-mode-off) [class*="live-card"] {
      position: relative;
      border-color: rgba(251, 113, 133, 0.34) !important;
      background: linear-gradient(165deg, rgba(28, 11, 19, 0.88), rgba(11, 6, 9, 0.95)) !important;
      box-shadow:
        0 16px 38px rgba(0, 0, 0, 0.56),
        0 0 24px rgba(244, 63, 94, 0.14),
        inset 0 1px 0 rgba(254, 205, 211, 0.14) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .yt-live-card::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background: radial-gradient(ellipse 65% 42% at 50% 0%, rgba(251, 113, 133, 0.12), transparent 72%);
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-val-mid-bg > section.section:nth-of-type(even)::before {
      content: "" !important;
      display: block !important;
      position: absolute !important;
      inset: 0 !important;
      pointer-events: none !important;
      z-index: 0 !important;
      background: radial-gradient(ellipse 72% 240px at 50% 45%, rgba(244, 63, 94, 0.055), transparent 75%) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .discord-banner-illustrated.cp-val-banner-accent {
      position: relative;
      border-color: rgba(251, 113, 133, 0.42) !important;
      box-shadow:
        0 18px 42px rgba(0, 0, 0, 0.58),
        0 0 26px rgba(244, 63, 94, 0.16),
        inset 0 1px 0 rgba(254, 205, 211, 0.18) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .discord-banner-illustrated.cp-val-banner-accent::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background:
        radial-gradient(ellipse 46% 75% at 82% 52%, rgba(251, 113, 133, 0.16), rgba(253, 224, 71, 0.06) 52%, transparent 78%),
        linear-gradient(90deg, rgba(16, 7, 12, 0.25) 0%, transparent 55%, rgba(68, 15, 34, 0.22) 100%);
    }

    /* Przełączniki zakładek Kontakt / Regulamin w panelu Discord — wyraźny stan aktywny i nieaktywny */
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box [role="tab"],
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .tab-btn,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .discord-tab,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .cp-tab-btn,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box button[data-tab],
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box a[data-tab],
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .cp-val-tab-inactive {
      background: linear-gradient(160deg, rgba(28, 12, 20, 0.78), rgba(14, 7, 12, 0.90)) !important;
      color: #fda4af !important;
      border: 1px solid rgba(251, 113, 133, 0.26) !important;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05) !important;
      opacity: 0.88 !important;
      transform: none !important;
      transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease, box-shadow 0.22s ease, opacity 0.2s ease !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box [role="tab"]:hover,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .tab-btn:hover,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .discord-tab:hover,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .cp-tab-btn:hover,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box button[data-tab]:hover,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .cp-val-tab-inactive:hover {
      background: linear-gradient(160deg, rgba(54, 18, 34, 0.88), rgba(24, 10, 17, 0.95)) !important;
      color: #fff1f2 !important;
      border-color: rgba(251, 113, 133, 0.48) !important;
      opacity: 1 !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box [role="tab"].active,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box [role="tab"][aria-selected="true"],
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .tab-btn.active,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .discord-tab.active,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .cp-tab-btn.active,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box button[data-tab].active,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box button[data-tab][aria-pressed="true"],
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box .cp-val-tab-active {
      background: linear-gradient(180deg, #ff859b 0%, #e6395c 54%, #b81d3f 100%) !important;
      color: #ffffff !important;
      border: 1px solid rgba(255, 214, 224, 0.85) !important;
      box-shadow:
        0 0 18px rgba(244, 63, 94, 0.52),
        0 6px 16px rgba(159, 18, 57, 0.48),
        inset 0 1px 0 rgba(255, 255, 255, 0.45) !important;
      opacity: 1 !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .button-primary,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-btn,
    .cp-valentine-active:not(.valentine-mode-off) .voice-zone-btn,
    .cp-valentine-active:not(.valentine-mode-off) .discord-banner-cta,
    .cp-valentine-active:not(.valentine-mode-off) .yt-live-cta,
    .cp-valentine-active:not(.valentine-mode-off) .cp-lightbox-open-btn,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box a[class*="btn"],
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box button:not(.cp-style-btn):not([role="tab"]):not(.tab-btn):not(.discord-tab):not(.cp-tab-btn):not([data-tab]):not(.cp-val-tab-inactive):not(.cp-val-tab-active),
    .cp-valentine-active:not(.valentine-mode-off) .voice-zone-box a[class*="btn"],
    .cp-valentine-active:not(.valentine-mode-off) .voice-zone-box button,
    .cp-valentine-active:not(.valentine-mode-off) .discord-banner-illustrated a[class*="btn"],
    .cp-valentine-active:not(.valentine-mode-off) .discord-banner-illustrated button,
    .cp-valentine-active:not(.valentine-mode-off) .world-hero a[class*="btn"]:not(.cp-style-btn),
    .cp-valentine-active:not(.valentine-mode-off) .hero a[class*="btn"]:not(.cp-style-btn) {
      background: linear-gradient(180deg, #ff859b 0%, #e6395c 54%, #b81d3f 100%) !important;
      color: #ffffff !important;
      border: 1px solid rgba(255, 214, 224, 0.78) !important;
      box-shadow:
        0 0 18px rgba(244, 63, 94, 0.42),
        0 8px 22px rgba(159, 18, 57, 0.42),
        inset 0 1px 0 rgba(255, 255, 255, 0.42) !important;
      transition: transform 0.22s ease, box-shadow 0.25s ease, filter 0.22s ease !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .button-primary:hover,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-btn:hover,
    .cp-valentine-active:not(.valentine-mode-off) .voice-zone-btn:hover,
    .cp-valentine-active:not(.valentine-mode-off) .discord-banner-cta:hover,
    .cp-valentine-active:not(.valentine-mode-off) .yt-live-cta:hover,
    .cp-valentine-active:not(.valentine-mode-off) .cp-lightbox-open-btn:hover,
    .cp-valentine-active:not(.valentine-mode-off) .hero-discord-box a[class*="btn"]:hover,
    .cp-valentine-active:not(.valentine-mode-off) .voice-zone-box a[class*="btn"]:hover,
    .cp-valentine-active:not(.valentine-mode-off) .discord-banner-illustrated a[class*="btn"]:hover {
      transform: translateY(-1px) !important;
      filter: brightness(1.06) !important;
      box-shadow:
        0 0 22px rgba(244, 63, 94, 0.56),
        0 10px 24px rgba(159, 18, 57, 0.5),
        inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .button-secondary,
    .cp-valentine-active:not(.valentine-mode-off) .profile-back-btn,
    .cp-valentine-active:not(.valentine-mode-off) .cp-lightbox-close {
      background: linear-gradient(155deg, rgba(42, 14, 26, 0.92), rgba(20, 8, 14, 0.96)) !important;
      color: #ffe4e6 !important;
      border: 1px solid rgba(251, 113, 133, 0.36) !important;
      box-shadow:
        0 6px 18px rgba(0, 0, 0, 0.42),
        0 0 14px rgba(244, 63, 94, 0.14),
        inset 0 1px 0 rgba(254, 205, 211, 0.18) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .filter-btn.active,
    .cp-valentine-active:not(.valentine-mode-off) .gal-filter-btn.active,
    .cp-valentine-active:not(.valentine-mode-off) .ev-filter-btn.active,
    .cp-valentine-active:not(.valentine-mode-off) .cat-btn.active,
    .cp-valentine-active:not(.valentine-mode-off) .cp-page-btn.is-active {
      background: linear-gradient(180deg, #ff859b 0%, #e6395c 54%, #b81d3f 100%) !important;
      color: #ffffff !important;
      border: 1px solid rgba(255, 214, 224, 0.78) !important;
      box-shadow: 0 0 16px rgba(244, 63, 94, 0.42) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .floating-discord-btn {
      background: linear-gradient(180deg, #ff859b 0%, #e6395c 54%, #b81d3f 100%) !important;
      color: #ffffff !important;
      border: 1px solid rgba(255, 214, 224, 0.78) !important;
      box-shadow: 0 10px 26px rgba(159, 18, 57, 0.55), 0 0 20px rgba(244, 63, 94, 0.36) !important;
    }

    .cp-valentine-active:not(.valentine-mode-off) .cp-valentine-toggle:not(.is-off) {
      background: linear-gradient(145deg, rgba(64, 14, 34, 0.95), rgba(28, 7, 16, 0.97)) !important;
      border: 1px solid rgba(250, 204, 21, 0.58) !important;
      color: #fef3c7 !important;
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.55), 0 0 18px rgba(244, 63, 94, 0.26) !important;
    }

    /* ==========================================================
       WALENTYNKOWA OPRAWA LOGO (CZAPECZKA Z SERCEM + POŁYSK)
       ========================================================== */
    .cp-valentine-active:not(.valentine-mode-off) .brand-shield {
      position: relative;
      overflow: visible !important;
      filter: drop-shadow(0 0 11px rgba(244, 63, 94, 0.36)) drop-shadow(0 0 16px rgba(250, 204, 21, 0.22));
      transition: filter 0.28s ease, transform 0.28s ease;
    }

    .cp-valentine-active:not(.valentine-mode-off) .brand:hover .brand-shield {
      transform: translateY(-1px) scale(1.03);
      filter: drop-shadow(0 0 15px rgba(251, 113, 133, 0.52)) drop-shadow(0 0 22px rgba(250, 204, 21, 0.36));
    }

    .cp-logo-val-cap {
      position: absolute;
      top: -14px;
      left: -8px;
      width: 44px;
      height: 36px;
      pointer-events: none;
      z-index: 6;
      transform-origin: 24px 24px;
      animation: cpLogoValCapSway 4.8s ease-in-out infinite;
      filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.6));
    }

    .cp-logo-val-pom {
      transform-origin: 7.4px 25.8px;
      animation: cpLogoValPomBounce 2.6s ease-in-out infinite;
    }

    .cp-logo-sparkle {
      position: absolute;
      top: -6px;
      right: -6px;
      font-size: 0.78rem;
      line-height: 1;
      color: #fde047;
      text-shadow: 0 0 8px rgba(253, 224, 71, 0.9), 0 0 14px rgba(251, 113, 133, 0.55);
      pointer-events: none;
      z-index: 5;
      animation: cpLogoValSparklePulse 2.8s ease-in-out infinite;
    }

    .cp-logo-heart-accent {
      position: absolute;
      bottom: 0px;
      left: -6px;
      font-size: 0.68rem;
      line-height: 1;
      color: #fb7185;
      text-shadow: 0 0 8px rgba(244, 63, 94, 0.85);
      pointer-events: none;
      z-index: 5;
      animation: cpLogoValSparklePulse 3.2s ease-in-out infinite;
      animation-delay: -1.1s;
    }

    .cp-valentine-active:not(.valentine-mode-off) .brand-title {
      background: linear-gradient(
        110deg,
        #ffffff 0%,
        #ffffff 38%,
        #fef08a 48%,
        #fda4af 54%,
        #ffffff 64%,
        #ffffff 100%
      );
      background-size: 240% 100%;
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: cpValLogoShimmer 6.5s ease-in-out infinite;
    }

    @keyframes cpLogoValCapSway {
      0%, 100% { transform: rotate(-2deg); }
      50% { transform: rotate(2deg); }
    }

    @keyframes cpLogoValPomBounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(1.4px); }
    }

    @keyframes cpLogoValSparklePulse {
      0%, 100% { transform: scale(0.88) rotate(-8deg); opacity: 0.72; }
      50% { transform: scale(1.14) rotate(12deg); opacity: 1; }
    }

    @keyframes cpValLogoShimmer {
      0%, 62% { background-position: 100% 0; }
      100% { background-position: -100% 0; }
    }

    html.valentine-mode-off .cp-top-val-bar,
    html.valentine-mode-off .cp-footer-val-layer,
    html.valentine-mode-off .cp-footer-lights-layer,
    html.valentine-mode-off .cp-nav-garland,
    html.valentine-mode-off .cp-val-cap-overlay,
    html.valentine-mode-off .cp-val-hero-pill,
    html.valentine-mode-off .cp-val-discord-note,
    html.valentine-mode-off .cp-server-val-tag,
    html.valentine-mode-off .cp-server-val-corner,
    html.valentine-mode-off .cp-server-val-perk,
    html.valentine-mode-off .cp-val-live-pill,
    html.valentine-mode-off .cp-val-voice-note,
    html.valentine-mode-off .cp-val-footer-badge,
    html.valentine-mode-off .cp-val-banner-tag,
    html.valentine-mode-off .cp-banner-top-garland,
    html.valentine-mode-off .cp-val-step-accent::after,
    html.valentine-mode-off .cp-val-cta-shimmer::after,
    html.valentine-mode-off .cp-logo-val-cap,
    html.valentine-mode-off .cp-logo-sparkle,
    html.valentine-mode-off .cp-logo-heart-accent,
    html.valentine-mode-off .world-strip::before {
      display: none !important;
    }

    html.valentine-mode-off main#main.cp-val-mid-bg,
    html.valentine-mode-off .cp-val-mid-bg > section.section,
    html.valentine-mode-off .site-footer.cp-val-footer-bg {
      background-color: transparent !important;
      background-image: none !important;
    }

    html.valentine-mode-off .brand-title {
      background: none !important;
      -webkit-text-fill-color: currentColor !important;
      animation: none !important;
    }
  `;
  document.head.appendChild(styleEl);


  function ensureHeroGraphicAndColorLayer() {
    const heroes = document.querySelectorAll('.world-hero, .hero');
    heroes.forEach((heroEl) => {
      let bgEl = heroEl.querySelector(':scope > .hero-bg');
      const dataBg = heroEl.getAttribute('data-hero-bg') || heroEl.getAttribute('data-bg') || '';

      if (!bgEl) {
        bgEl = heroEl.querySelector(':scope > .cp-val-hero-bg-layer');
      }

      if (!bgEl) {
        const imgInside = heroEl.querySelector('img.hero-bg, img[src*="hero"], img[src*="banner"], img[src*="bg"]');
        if (imgInside && imgInside.getAttribute('src')) {
          bgEl = document.createElement('div');
          bgEl.className = 'cp-val-hero-bg-layer';
          bgEl.style.backgroundImage = `url("${imgInside.getAttribute('src')}")`;
          heroEl.insertBefore(bgEl, heroEl.firstChild);
        } else if (dataBg) {
          bgEl = document.createElement('div');
          bgEl.className = 'cp-val-hero-bg-layer';
          bgEl.style.backgroundImage = `url("${dataBg}")`;
          heroEl.insertBefore(bgEl, heroEl.firstChild);
        } else {
          // Jeśli strona nie ma osobnego obrazka w .hero-bg, wstawiamy nastrojową grafikę w tle w kolorystyce strony
          bgEl = document.createElement('div');
          bgEl.className = 'cp-val-hero-bg-layer';
          bgEl.style.backgroundImage = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 700' preserveAspectRatio='xMidYMid slice'%3E%3Cdefs%3E%3CradialGradient id='g1' cx='50%25' cy='42%25' r='62%25'%3E%3Cstop offset='0%25' stop-color='%2358182b' stop-opacity='0.85'/%3E%3Cstop offset='55%25' stop-color='%23240914' stop-opacity='0.92'/%3E%3Cstop offset='100%25' stop-color='%23090608' stop-opacity='1'/%3E%3C/radialGradient%3E%3CradialGradient id='g2' cx='24%25' cy='30%25' r='36%25'%3E%3Cstop offset='0%25' stop-color='%23be123c' stop-opacity='0.34'/%3E%3Cstop offset='100%25' stop-color='%23090608' stop-opacity='0'/%3E%3C/radialGradient%3E%3CradialGradient id='g3' cx='76%25' cy='36%25' r='38%25'%3E%3Cstop offset='0%25' stop-color='%23fb7185' stop-opacity='0.22'/%3E%3Cstop offset='100%25' stop-color='%23090608' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='1600' height='700' fill='%23090608'/%3E%3Crect width='1600' height='700' fill='url(%23g1)'/%3E%3Crect width='1600' height='700' fill='url(%23g2)'/%3E%3Crect width='1600' height='700' fill='url(%23g3)'/%3E%3Cpath d='M0 540 Q400 470 800 520 T1600 490 L1600 700 L0 700 Z' fill='%2314070d' opacity='0.78'/%3E%3Cpath d='M0 595 Q450 535 900 575 T1600 545 L1600 700 L0 700 Z' fill='%23090608' opacity='0.88'/%3E%3Ccircle cx='310' cy='180' r='2.2' fill='%23fda4af' opacity='0.55'/%3E%3Ccircle cx='620' cy='135' r='1.8' fill='%23fde047' opacity='0.45'/%3E%3Ccircle cx='1080' cy='165' r='2.4' fill='%23fda4af' opacity='0.5'/%3E%3Ccircle cx='1320' cy='230' r='1.8' fill='%23fde047' opacity='0.4'/%3E%3C/svg%3E")`;
          heroEl.insertBefore(bgEl, heroEl.firstChild);
        }
      }

      if (!heroEl.querySelector(':scope > .hero-overlay, :scope > .cp-val-hero-color-tint')) {
        const tintEl = document.createElement('div');
        tintEl.className = 'cp-val-hero-color-tint';
        tintEl.setAttribute('aria-hidden', 'true');
        heroEl.appendChild(tintEl);
      }
    });
  }

  ensureHeroGraphicAndColorLayer();
  window.addEventListener('DOMContentLoaded', ensureHeroGraphicAndColorLayer, { once: true });
  window.addEventListener('load', ensureHeroGraphicAndColorLayer, { once: true });

  function markHeroStripItems() {
    const targetLabels = ['buduj i odkrywaj', 'graj fair', 'znajdź ekipę'];
    const candidates = document.querySelectorAll('.world-hero a, .world-hero button, .world-hero div, .world-hero li, .hero a, .hero button, .hero div, .hero li');
    candidates.forEach((el) => {
      if (el.children.length > 2) return;
      const txt = (el.textContent || '').trim().toLowerCase();
      if (!txt || txt.length > 40) return;
      if (targetLabels.some((lbl) => txt.includes(lbl))) {
        el.classList.add('cp-val-hero-strip-item');
      }
    });
  }
  markHeroStripItems();
  window.addEventListener('DOMContentLoaded', markHeroStripItems, { once: true });

  if (CP_VALENTINES_CONFIG.enableTopGlowLine && !document.querySelector('.cp-top-val-bar')) {
    const topBar = document.createElement('div');
    topBar.className = 'cp-top-val-bar';
    topBar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(topBar);
  }

  if (CP_VALENTINES_CONFIG.enableFooterFx) {
    const footerEl = document.querySelector('.site-footer, footer.footer, footer');
    if (footerEl) {
      footerEl.classList.add('cp-val-footer-host');
      if (!footerEl.querySelector('.cp-footer-val-layer')) {
        const fLayer = document.createElement('div');
        fLayer.className = 'cp-footer-val-layer';
        fLayer.setAttribute('aria-hidden', 'true');
        footerEl.appendChild(fLayer);
      }
      if (!footerEl.querySelector('.cp-footer-lights-layer')) {
        const fLights = document.createElement('div');
        fLights.className = 'cp-footer-lights-layer';
        fLights.setAttribute('aria-hidden', 'true');
        footerEl.appendChild(fLights);
      }
    }
  }

  if (CP_VALENTINES_CONFIG.enableNavLights) {
    const header = document.getElementById('site-header') || document.querySelector('.site-header');
    if (header && !header.querySelector('.cp-nav-garland')) {
      const garland = document.createElement('div');
      garland.className = 'cp-nav-garland';
      garland.setAttribute('aria-hidden', 'true');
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

  function attachValCap(el, subtle) {
    if (!el || el.classList.contains('brand-shield') || el.closest('.brand-shield') || isDiscordUserCard(el) || el.querySelector(':scope > .cp-val-cap-overlay')) return;
    el.classList.add('cp-val-drift-box');
    const isServerCard = el.matches('.cp-forge-card, .cp-server-card');
    const cap = document.createElement('div');
    if (isServerCard) {
      cap.className = 'cp-val-cap-overlay cp-val-cap-overlay--server';
    } else {
      cap.className = subtle ? 'cp-val-cap-overlay cp-val-cap-overlay--subtle' : 'cp-val-cap-overlay';
    }
    cap.setAttribute('aria-hidden', 'true');
    el.appendChild(cap);
  }

  function attachValBottomSvg(el, subtle) {
    if (!el || el.classList.contains('brand-shield') || el.closest('.brand-shield') || isDiscordUserCard(el)) return;
    if (el.querySelector(':scope > .cp-val-bottom-svg')) return;
    const botSvg = document.createElement('div');
    botSvg.className = 'cp-val-bottom-svg';
    if (subtle) {
      botSvg.style.width = '104px';
      botSvg.style.height = '22px';
      botSvg.style.backgroundSize = '104px 22px';
      botSvg.style.opacity = '0.78';
    }
    botSvg.setAttribute('aria-hidden', 'true');
    el.appendChild(botSvg);
  }

  if (CP_VALENTINES_CONFIG.enableBoxCaps) {
    document.querySelectorAll(
      '.hero-discord-box, .cp-forge-card, .cp-server-card, .yt-live-card, .voice-zone-box, .discord-banner-illustrated'
    ).forEach((box) => {
      attachValCap(box, false);
      attachValBottomSvg(box, false);
    });

    document.querySelectorAll('.world-tile, .step').forEach((tile) => {
      attachValCap(tile, true);
      attachValBottomSvg(tile, true);
    });
  }

  if (CP_VALENTINES_CONFIG.enableHeroAndDiscordFx) {
    const heroContent = document.querySelector('.world-hero .hero-content');
    const heroH1 = heroContent ? heroContent.querySelector('h1') : null;
    if (heroContent && heroH1 && !heroContent.querySelector('.cp-val-hero-pill')) {
      const pill = document.createElement('div');
      pill.className = 'cp-val-hero-pill';
      pill.textContent = '💘 Walentynki · 14 Lutego w Cywilizacji Polskiej';
      heroContent.insertBefore(pill, heroH1);
    }

    const discordBox = document.querySelector('.hero-discord-box');
    if (discordBox) {
      discordBox.classList.add('cp-val-frost-panel');
      if (!discordBox.querySelector('.cp-val-discord-note')) {
        const note = document.createElement('div');
        note.className = 'cp-val-discord-note';
        note.textContent = '💌 14 lutego — wspólne wyprawy i biesiada na kanałach głosowych!';
        discordBox.appendChild(note);
      }

      const syncDiscordTabs = () => {
        const candidates = Array.from(discordBox.querySelectorAll('button, a')).filter((el) => {
          if (el.classList.contains('cp-style-btn') || el.closest('.cp-style-switcher')) return false;
          const label = (el.textContent || '').trim().toLowerCase();
          return label === 'kontakt' || label === 'regulamin';
        });
        if (candidates.length < 2) return;

        let activeEl = candidates.find((el) =>
          el.classList.contains('active') ||
          el.classList.contains('is-active') ||
          el.getAttribute('aria-selected') === 'true' ||
          el.getAttribute('aria-pressed') === 'true'
        );
        if (!activeEl) {
          activeEl = candidates.find((el) => (el.textContent || '').trim().toLowerCase() === 'kontakt') || candidates[0];
        }

        candidates.forEach((el) => {
          const isAct = el === activeEl;
          el.classList.toggle('cp-val-tab-active', isAct);
          el.classList.toggle('cp-val-tab-inactive', !isAct);
          if (!el.__cpValTabBound) {
            el.__cpValTabBound = true;
            el.addEventListener('click', () => {
              candidates.forEach((c) => {
                const nowAct = c === el;
                c.classList.toggle('cp-val-tab-active', nowAct);
                c.classList.toggle('cp-val-tab-inactive', !nowAct);
              });
              window.setTimeout(syncDiscordTabs, 30);
            });
          }
        });
      };

      syncDiscordTabs();
      if (typeof MutationObserver !== 'undefined') {
        const tabObs = new MutationObserver(() => syncDiscordTabs());
        tabObs.observe(discordBox, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-selected', 'aria-pressed'] });
        window.setTimeout(() => tabObs.disconnect(), 20000);
      }
    }
  }

  function getServerValentineLabel(titleText) {
    const t = (titleText || '').toLowerCase();
    if (t.includes('valheim')) return '💘 Walentynkowy jarł / wspólna wyprawa';
    if (t.includes('conan')) return '🌹 Walentynkowe rubieże i twierdze';
    if (t.includes('enshrouded')) return '✨ Blask ognisk · 14 Lutego';
    return '💘 Specjalny wieczór · 14 Lutego';
  }

  let isEnhancingCards = false;

  function enhanceServerCards() {
    if (!CP_VALENTINES_CONFIG.enableServerCardFx || isEnhancingCards) return;
    isEnhancingCards = true;

    try {
      document.querySelectorAll('.cp-forge-card, .cp-server-card').forEach((card) => {
        const staleCap = card.querySelector('.cp-val-cap-overlay');
        if (staleCap) staleCap.remove();
        const staleBot = card.querySelector('.cp-val-bottom-svg');
        if (staleBot) staleBot.remove();
        const srvOverlay = card.querySelector('.cp-val-cap-overlay--server');
        if (srvOverlay && srvOverlay.parentElement !== card) {
          card.appendChild(srvOverlay);
        }

        if (CP_VALENTINES_CONFIG.enableServerRichFx && !card.classList.contains('cp-val-server-rich')) {
          card.classList.add('cp-val-server-rich');
        }

        if (!card.querySelector(':scope > .cp-server-val-corner')) {
          const corner = document.createElement('div');
          corner.className = 'cp-server-val-corner';
          corner.setAttribute('aria-hidden', 'true');
          card.appendChild(corner);
        }

        if (!card.querySelector(':scope > .cp-server-val-svg-top')) {
          const topSvg = document.createElement('div');
          topSvg.className = 'cp-server-val-svg-top';
          topSvg.setAttribute('aria-hidden', 'true');
          card.appendChild(topSvg);
        }

        if (!card.querySelector(':scope > .cp-server-val-svg-bot')) {
          const botSvg = document.createElement('div');
          botSvg.className = 'cp-server-val-svg-bot';
          botSvg.setAttribute('aria-hidden', 'true');
          card.appendChild(botSvg);
        }

        card.querySelectorAll('[class*="corner"], [class*="bracket"], [style*="border-color"], [style*="border-top"], [style*="border-bottom"], [style*="border-left"], [style*="border-right"]').forEach((el) => {
          if (el === card) return;
          if (el.classList.contains('cp-server-val-svg-top') || el.classList.contains('cp-server-val-svg-bot') || el.classList.contains('cp-server-val-corner')) return;
          const st = el.getAttribute('style') || '';
          if (/green|emerald|teal|cyan|blue|sky|orange|amber|22c55e|10b981|3b82f6|0ea5e9|f97316|f59e0b/i.test(st)) {
            el.style.borderColor = 'rgba(251, 113, 133, 0.5)';
            el.style.outlineColor = 'rgba(251, 113, 133, 0.45)';
          }
        });

        const titleEl = card.querySelector('.cp-forge-title-block h3, .cp-server-title-wrap h3');
        if (titleEl && !titleEl.querySelector('.cp-server-val-tag')) {
          const tag = document.createElement('span');
          tag.className = 'cp-server-val-tag';
          tag.textContent = '💘 14 Lutego';
          titleEl.appendChild(tag);
        }

        if (CP_VALENTINES_CONFIG.enableServerRichFx) {
          const subtitleEl = card.querySelector('.cp-forge-title-block p, .cp-server-title-wrap p, .cp-forge-desc, .cp-server-desc');
          const hostBlock = subtitleEl ? subtitleEl.parentElement : (titleEl ? titleEl.parentElement : null);
          if (hostBlock && !hostBlock.querySelector('.cp-server-val-perk')) {
            const perk = document.createElement('div');
            perk.className = 'cp-server-val-perk';
            perk.textContent = getServerValentineLabel(titleEl ? titleEl.textContent : '');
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

  if (CP_VALENTINES_CONFIG.enableServerCardFx && typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver((mutations) => {
      if (isEnhancingCards) return;
      const hasAddedNodes = mutations.some((m) => m.addedNodes && m.addedNodes.length > 0);
      if (hasAddedNodes) {
        enhanceServerCards();
        markHeroStripItems();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 10000);
  }

  if (CP_VALENTINES_CONFIG.enableLiveAndVoiceFx) {
    const ytBadge = document.getElementById('yt-badge-container');
    if (ytBadge && !ytBadge.querySelector('.cp-val-live-pill')) {
      const livePill = document.createElement('span');
      livePill.className = 'cp-val-live-pill';
      livePill.textContent = '💘 Walentynkowa relacja';
      ytBadge.appendChild(livePill);
    }

    const voiceBox = document.querySelector('.voice-zone-box');
    if (voiceBox) voiceBox.classList.add('cp-val-hearth-box');

    const voiceCircle = document.querySelector('.voice-zone-content .voice-icon-circle');
    if (voiceCircle) {
      voiceCircle.classList.add('cp-val-hearth-glow');
      if (!voiceCircle.parentElement.querySelector('.cp-val-voice-note')) {
        const voiceNote = document.createElement('span');
        voiceNote.className = 'cp-val-voice-note';
        voiceNote.textContent = '💌 Wieczór z ekipą przy palenisku · 14 Lutego';
        voiceCircle.insertAdjacentElement('afterend', voiceNote);
      }
    }
  }

  if (CP_VALENTINES_CONFIG.enableStepsAndBannerFx) {
    document.querySelectorAll('#kroki .step').forEach((stepCard) => {
      stepCard.classList.add('cp-val-step-accent');
    });

    const footerBanner = document.querySelector('#wsparcie .discord-banner-illustrated');
    if (footerBanner) {
      footerBanner.classList.add('cp-val-banner-accent');
      const copyBox = footerBanner.querySelector('.discord-copy');
      const eyebrow = copyBox ? copyBox.querySelector('.eyebrow') : null;

      if (CP_VALENTINES_CONFIG.enableBannerGarland && copyBox && !copyBox.querySelector('.cp-banner-top-garland')) {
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

      if (copyBox && eyebrow && !copyBox.querySelector('.cp-val-banner-tag')) {
        const tag = document.createElement('div');
        tag.className = 'cp-val-banner-tag';
        tag.textContent = '💘 Walentynkowe spotkanie w Cywilizacji Polskiej · 14 Lutego';
        copyBox.insertBefore(tag, eyebrow);
      }
    }
  }

  if (CP_VALENTINES_CONFIG.enableMidAndFooterBgFx) {
    const mainEl = document.getElementById('main') || document.querySelector('main');
    if (mainEl) mainEl.classList.add('cp-val-mid-bg');

    const footerBgEl = document.querySelector('.site-footer, footer.footer, footer');
    if (footerBgEl) {
      footerBgEl.classList.add('cp-val-footer-bg');
      const brandBox = footerBgEl.querySelector('.footer-brand');
      if (brandBox && !brandBox.querySelector('.cp-val-footer-badge')) {
        const fBadge = document.createElement('div');
        fBadge.className = 'cp-val-footer-badge';
        fBadge.textContent = '💘 Edycja Walentynkowa · 14 Lutego';
        brandBox.appendChild(fBadge);
      }
    }
  }

  if (CP_VALENTINES_CONFIG.enableCtaShimmer) {
    document.querySelectorAll(
      '.hero-discord-btn, .voice-zone-btn, .discord-banner-cta, .yt-live-cta, .button-primary'
    ).forEach((btnEl) => {
      btnEl.classList.add('cp-val-cta-shimmer');
    });
  }

  function decorateBrandLogos() {
    if (!CP_VALENTINES_CONFIG.enableLogoFx) return;
    document.querySelectorAll('.brand-shield').forEach((shield, idx) => {
      const legacy = shield.querySelectorAll(':scope > .cp-logo-snow-cap, :scope > .cp-snow-cap-overlay, :scope > .cp-logo-santa-hat');
      legacy.forEach((el) => el.remove());

      if (!shield.querySelector(':scope > .cp-logo-val-cap')) {
        const cap = document.createElement('span');
        cap.className = 'cp-logo-val-cap';
        cap.setAttribute('aria-hidden', 'true');
        cap.innerHTML = `
          <svg viewBox="0 0 48 36" width="44" height="33" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="cpValBowPink" x1="8" y1="6" x2="40" y2="20" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#fda4af"/>
                <stop offset="50%" stop-color="#f43f5e"/>
                <stop offset="100%" stop-color="#9f1239"/>
              </linearGradient>
              <linearGradient id="cpValBowTailGrad" x1="12" y1="15" x2="36" y2="27" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#fb7185"/>
                <stop offset="100%" stop-color="#881337"/>
              </linearGradient>
              <linearGradient id="cpValMiniHeartGrad" x1="20" y1="18" x2="28" y2="27" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="45%" stop-color="#fb7185"/>
                <stop offset="100%" stop-color="#be123c"/>
              </linearGradient>
            </defs>
            <path d="M22.2 15.5L14.5 24.5L18.2 25.8L23.5 16.8Z" fill="url(#cpValBowTailGrad)"/>
            <path d="M25.8 15.5L33.5 24.5L29.8 25.8L24.5 16.8Z" fill="url(#cpValBowTailGrad)"/>
            <path d="M22 13.5C15.5 6.8 8.5 8.8 9.8 15.2C10.9 20.5 17.5 19.2 22 14.8Z" fill="url(#cpValBowPink)" stroke="#fde047" stroke-width="0.75" stroke-opacity="0.82"/>
            <path d="M26 13.5C32.5 6.8 39.5 8.8 38.2 15.2C37.1 20.5 30.5 19.2 26 14.8Z" fill="url(#cpValBowPink)" stroke="#fde047" stroke-width="0.75" stroke-opacity="0.82"/>
            <rect x="21.4" y="10.8" width="5.2" height="5.8" rx="2.2" fill="#fde047" stroke="#9f1239" stroke-width="0.65"/>
            <path class="cp-logo-val-pom" d="M24 20.2C22.7 18.7 20.4 19.1 20.4 21.1C20.4 22.8 24 25.4 24 25.4C24 25.4 27.6 22.8 27.6 21.1C27.6 19.1 25.3 18.7 24 20.2Z" fill="url(#cpValMiniHeartGrad)" stroke="#fff1f2" stroke-width="0.55"/>
          </svg>
        `;
        shield.appendChild(cap);
      }

      if (idx === 0 && !shield.querySelector(':scope > .cp-logo-sparkle')) {
        const sparkle = document.createElement('span');
        sparkle.className = 'cp-logo-sparkle';
        sparkle.setAttribute('aria-hidden', 'true');
        sparkle.textContent = '✦';
        shield.appendChild(sparkle);
      }

      if (idx === 0 && !shield.querySelector(':scope > .cp-logo-heart-accent')) {
        const heart = document.createElement('span');
        heart.className = 'cp-logo-heart-accent';
        heart.setAttribute('aria-hidden', 'true');
        heart.textContent = '♥';
        shield.appendChild(heart);
      }
    });
  }

  decorateBrandLogos();

  let canvas = document.getElementById('cp-valentine-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'cp-valentine-canvas';
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:999;';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let btn = document.getElementById('cp-valentine-toggle');
  if (CP_VALENTINES_CONFIG.showUserToggle && !btn) {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'cp-valentine-toggle';
    btn.className = 'cp-valentine-toggle';
    btn.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:10000;padding:8px 14px;border-radius:999px;font-size:0.78rem;font-weight:700;cursor:pointer;';
    btn.title = 'Włącz lub wyłącz styl walentynkowy (14 lutego)';
    document.body.appendChild(btn);
  } else if (!CP_VALENTINES_CONFIG.showUserToggle && btn) {
    btn.remove();
    btn = null;
  }

  let userEnabled = true;
  try {
    const saved = localStorage.getItem(CP_VALENTINES_CONFIG.storageKey);
    if (saved === '0') userEnabled = false;
  } catch (_) {}

  function applyValentineState() {
    document.documentElement.classList.toggle('valentine-mode-off', !userEnabled);
    if (canvas) canvas.style.display = userEnabled ? 'block' : 'none';
    if (btn) {
      btn.textContent = userEnabled ? '💘 Walentynki (14.02): Wł.' : '💘 Walentynki (14.02): Wył.';
      btn.classList.toggle('is-off', !userEnabled);
      btn.setAttribute('aria-pressed', String(userEnabled));
    }
  }

  let width = window.innerWidth;
  let height = window.innerHeight;
  let particles = [];
  let animId = null;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticles() {
    const total = Math.min(54, Math.max(24, Math.floor(width / 32)));
    const list = [];
    for (let i = 0; i < total; i++) {
      const isEmber = CP_VALENTINES_CONFIG.enableGoldEmbers && i % 4 === 0;
      list.push({
        type: isEmber ? 'ember' : 'heart',
        x: Math.random() * width,
        y: Math.random() * height,
        size: isEmber ? (2 + Math.random() * 2) : (7 + Math.random() * 7),
        vy: isEmber ? -(0.25 + Math.random() * 0.35) : (0.35 + Math.random() * 0.55),
        vx: -0.2 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        swayAmp: 0.25 + Math.random() * 0.35,
        alpha: 0.28 + Math.random() * 0.36
      });
    }
    particles = list;
  }

  function drawHeart(x, y, s, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    const topCurveHeight = s * 0.3;
    ctx.moveTo(0, topCurveHeight);
    ctx.bezierCurveTo(0, 0, -s / 2, 0, -s / 2, topCurveHeight);
    ctx.bezierCurveTo(-s / 2, (s + topCurveHeight) / 2, 0, (s + topCurveHeight) / 1.2, 0, s);
    ctx.bezierCurveTo(0, (s + topCurveHeight) / 1.2, s / 2, (s + topCurveHeight) / 2, s / 2, topCurveHeight);
    ctx.bezierCurveTo(s / 2, 0, 0, 0, 0, topCurveHeight);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawParticle(p) {
    if (p.type === 'ember') {
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.8);
      grad.addColorStop(0, `rgba(253, 224, 71, ${Math.min(0.85, p.alpha * 1.2).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2.8, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      return;
    }
    drawHeart(p.x, p.y, p.size, p.alpha);
  }

  function step() {
    ctx.clearRect(0, 0, width, height);
    if (!userEnabled || !CP_VALENTINES_CONFIG.enableHeartsAndPetals) {
      animId = null;
      return;
    }

    for (const p of particles) {
      p.phase += 0.015;
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.phase) * p.swayAmp;

      if (p.type === 'heart' && p.y > height + 24) {
        p.y = -24;
        p.x = Math.random() * width;
      } else if (p.type === 'ember' && p.y < -16) {
        p.y = height + 16;
        p.x = Math.random() * width;
      }

      if (p.x > width + 24) p.x = -24;
      if (p.x < -24) p.x = width + 24;

      drawParticle(p);
    }

    animId = requestAnimationFrame(step);
  }

  window.toggleValentineClimate = function toggleValentineClimate() {
    userEnabled = !userEnabled;
    try {
      localStorage.setItem(CP_VALENTINES_CONFIG.storageKey, userEnabled ? '1' : '0');
    } catch (_) {}
    applyValentineState();
    if (userEnabled && !animId) {
      animId = requestAnimationFrame(step);
    } else if (!userEnabled) {
      ctx.clearRect(0, 0, width, height);
    }
  };

  if (btn) btn.addEventListener('click', window.toggleValentineClimate);

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  }, { passive: true });

  resize();
  createParticles();
  applyValentineState();
  if (userEnabled) animId = requestAnimationFrame(step);
})();
