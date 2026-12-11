(function () {
  // =========================================================
  // JEDYNY GŁÓWNY WYŁĄCZNIK ŚWIĄTECZNY — CYWILIZACJA POLSKA
  // Zmień `enabled` na `false`, aby wyłączyć wszystkie efekty jednym ruchem!
  // =========================================================
  const CP_CHRISTMAS_CONFIG = {
    enabled: true,                  // główny przełącznik na całą stronę
    showUserToggle: true,           // przycisk w lewym dolnym rogu dla odwiedzających
    enableSnow: true,               // delikatny opad śniegu
    enableGoldEmbers: true,         // ciepłe złote iskry z paleniska
    enableTopFrostLine: true,       // subtelna lodowo-złota linia szronu na samej górze
    enableNavLights: true,          // delikatne lampeczki na dole paska nawigacji (nav)
    enableBoxSnowCaps: true,        // leżący śnieg na górnych krawędziach boxów i kart
    enableHeroAndDiscordFx: true,   // zimowy podpis w hero + lodowo-złoty szron na panelu Discord
    enableServerCardFx: true,       // plakietka „❄️ Zima” + czapka śnieżna na herbach kart serwerów
    enableLiveAndVoiceFx: true,     // odznaka przy sekcji LIVE + ciepły blask paleniska przy Strefie Głosowej
    enableStepsAndBannerFx: true,   // zimowa poświata na krokach 01-03 i banerze końcowym
    storageKey: 'cp_holiday_climate_enabled',
    legacyKey: 'cp_holiday_snow_enabled'
  };

  // Jeśli flaga główna jest wyłączona — sprzątamy/ukrywamy wszystko i kończymy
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

  // 1. Wszystkie style efektów świątecznych zamknięte w jednym arkuszu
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

    /* =========================================================
       LAMPECZKI NA DOLE PASKA NAWIGACJI (.site-header)
       ========================================================= */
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

    /* Cienki przewód pod krawędzią nav */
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

    /* Oprawka żarówki */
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
      0%, 100% {
        opacity: 0.45;
        transform: scale(0.92);
      }
      50% {
        opacity: 0.96;
        transform: scale(1.08);
      }
    }

    /* =========================================================
       LEŻĄCY ŚNIEG NA GÓRNYCH OBRAMÓWKACH BOXÓW I KART
       ========================================================= */
    .cp-christmas-active:not(.winter-mode-off) .cp-snow-drift-box {
      position: relative;
      overflow: visible !important;
    }

    /* Zaspa śnieżna ułożona na górnej krawędzi ramki */
    .cp-snow-cap-overlay {
      position: absolute;
      top: -4px;
      left: 10px;
      right: 10px;
      height: 11px;
      pointer-events: none;
      z-index: 12;
      background-repeat: no-repeat;
      background-size: 100% 100%;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 14' preserveAspectRatio='none'%3E%3Cdefs%3E%3ClinearGradient id='snowG' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' stop-color='%23ffffff' stop-opacity='0.95'/%3E%3Cstop offset='65%25' stop-color='%23e0f2fe' stop-opacity='0.82'/%3E%3Cstop offset='100%25' stop-color='%23bae6fd' stop-opacity='0'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M0,6 Q18,0 42,5 T92,4 T148,6 T205,3 T264,5 T322,3 T372,5 Q388,3 400,6 L400,9 Q365,12 325,8 T250,10 T175,8 T95,10 T25,8 L0,9 Z' fill='url(%23snowG)'/%3E%3C/svg%3E");
      filter: drop-shadow(0 2px 4px rgba(14, 165, 233, 0.22));
    }

    /* Delikatniejszy wariant zaspy dla mniejszych kafelków i kroków */
    .cp-snow-cap-overlay--subtle {
      top: -3px;
      left: 12px;
      right: 12px;
      height: 8px;
      opacity: 0.85;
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

    /* Karty serwerów: plakietka Zima + czapka śnieżna na herbie */
    .cp-server-winter-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-left: 6px;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 0.66rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: #fde68a;
      background: rgba(212, 160, 23, 0.16);
      border: 1px solid rgba(250, 204, 21, 0.38);
      vertical-align: middle;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-forge-crest.cp-xmas-crest-cap {
      position: relative;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-forge-crest.cp-xmas-crest-cap::after {
      content: "";
      position: absolute;
      top: -3px;
      left: 16%;
      right: 16%;
      height: 7px;
      border-radius: 999px;
      background: linear-gradient(180deg, rgba(248, 250, 252, 0.94), rgba(186, 230, 253, 0.35));
      filter: blur(0.4px);
      pointer-events: none;
    }

    /* Sekcja LIVE: zimowy dopisek przy statusie transmisji */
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

    /* Strefa Głosowa: ciepły blask biesiadnego paleniska przy ikonie mikrofonu */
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

    /* Kroki 01-03 i końcowy baner Discorda */
    .cp-christmas-active:not(.winter-mode-off) .step.cp-xmas-step-frost:hover {
      border-color: rgba(186, 230, 253, 0.45) !important;
      box-shadow: 0 14px 32px rgba(14, 165, 233, 0.12), 0 0 16px rgba(250, 204, 21, 0.14);
    }

    .cp-christmas-active:not(.winter-mode-off) .discord-banner-illustrated.cp-xmas-banner-frost {
      border-color: rgba(186, 230, 253, 0.32) !important;
    }

    .cp-xmas-banner-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 0.75rem;
      padding: 4px 12px;
      border-radius: 999px;
      background: rgba(212, 160, 23, 0.15);
      border: 1px solid rgba(250, 204, 21, 0.38);
      color: #fde68a;
      font-size: 0.76rem;
      font-weight: 700;
    }

    /* Natychmiastowe ukrycie wszystkich elementów świątecznych po kliknięciu "Wył." */
    html.winter-mode-off .cp-top-frost-bar,
    html.winter-mode-off .cp-nav-garland,
    html.winter-mode-off .cp-snow-cap-overlay,
    html.winter-mode-off .cp-xmas-hero-pill,
    html.winter-mode-off .cp-xmas-discord-note,
    html.winter-mode-off .cp-server-winter-tag,
    html.winter-mode-off .cp-xmas-live-pill,
    html.winter-mode-off .cp-xmas-voice-note,
    html.winter-mode-off .cp-xmas-banner-tag,
    html.winter-mode-off .cp-forge-crest.cp-xmas-crest-cap::after {
      display: none !important;
    }

    @media (prefers-reduced-motion: reduce) {
      .cp-nav-bulb {
        animation: none;
      }
    }
  `;
  document.head.appendChild(styleEl);

  // 2. Górna linia szronu
  if (CP_CHRISTMAS_CONFIG.enableTopFrostLine && !document.querySelector('.cp-top-frost-bar')) {
    const frostBar = document.createElement('div');
    frostBar.className = 'cp-top-frost-bar';
    frostBar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(frostBar);
  }

  // 3. Lampeczki na dole paska nawigacji (.site-header)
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

  // 4. Leżący śnieg na górnych obramówkach boxów i kart
  function attachSnowCap(el, subtle) {
    if (!el || el.querySelector(':scope > .cp-snow-cap-overlay')) return;
    el.classList.add('cp-snow-drift-box');
    const cap = document.createElement('div');
    cap.className = subtle ? 'cp-snow-cap-overlay cp-snow-cap-overlay--subtle' : 'cp-snow-cap-overlay';
    cap.setAttribute('aria-hidden', 'true');
    el.appendChild(cap);
  }

  if (CP_CHRISTMAS_CONFIG.enableBoxSnowCaps) {
    // Główne boxy i karty
    document.querySelectorAll(
      '.hero-discord-box, .cp-forge-card, .cp-server-card, .yt-live-card, .voice-zone-box, .discord-banner-illustrated'
    ).forEach((box) => attachSnowCap(box, false));

    // Mniejsze kafelki (szybki wybór, kroki 01-03, boxy w hero Discord)
    document.querySelectorAll(
      '.world-tile, .step, .discord-custom-banner'
    ).forEach((tile) => attachSnowCap(tile, true));
  }

  // 5. Sekcja Hero i panel Discorda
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

  // 6. Karty serwerów (Valheim, Conan Exiles, Enshrouded)
  if (CP_CHRISTMAS_CONFIG.enableServerCardFx) {
    document.querySelectorAll('.cp-forge-card, .cp-server-card').forEach((card) => {
      const crest = card.querySelector('.cp-forge-crest');
      if (crest) crest.classList.add('cp-xmas-crest-cap');

      const titleEl = card.querySelector('.cp-forge-title-block h3, .cp-server-title-wrap h3');
      if (titleEl && !titleEl.querySelector('.cp-server-winter-tag')) {
        const tag = document.createElement('span');
        tag.className = 'cp-server-winter-tag';
        tag.textContent = '❄️ Zima';
        titleEl.appendChild(tag);
      }
    });
  }

  // 7. Sekcja LIVE oraz Strefa Głosowa
  if (CP_CHRISTMAS_CONFIG.enableLiveAndVoiceFx) {
    const ytBadge = document.getElementById('yt-badge-container');
    if (ytBadge && !ytBadge.querySelector('.cp-xmas-live-pill')) {
      const livePill = document.createElement('span');
      livePill.className = 'cp-xmas-live-pill';
      livePill.textContent = '🎄 Zimowa relacja';
      ytBadge.appendChild(livePill);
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

  // 8. Sekcja 3 kroki + baner końcowy Discord
  if (CP_CHRISTMAS_CONFIG.enableStepsAndBannerFx) {
    document.querySelectorAll('#kroki .step').forEach((stepCard) => {
      stepCard.classList.add('cp-xmas-step-frost');
    });

    const footerBanner = document.querySelector('#wsparcie .discord-banner-illustrated');
    if (footerBanner) {
      footerBanner.classList.add('cp-xmas-banner-frost');
      const copyBox = footerBanner.querySelector('.discord-copy');
      const eyebrow = copyBox ? copyBox.querySelector('.eyebrow') : null;
      if (copyBox && eyebrow && !copyBox.querySelector('.cp-xmas-banner-tag')) {
        const tag = document.createElement('div');
        tag.className = 'cp-xmas-banner-tag';
        tag.textContent = '❄️ Świąteczny sezon w Cywilizacji Polskiej';
        copyBox.insertBefore(tag, eyebrow);
      }
    }
  }

  // 9. Canvas na delikatny śnieg i złote iskry
  let canvas = document.getElementById('cp-snow-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'cp-snow-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 10. Przycisk przełącznika w lewym dolnym rogu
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
    const total = Math.min(90, Math.max(32, Math.floor(width / 22)));
    const list = [];

    for (let i = 0; i < total; i++) {
      const makeEmber = CP_CHRISTMAS_CONFIG.enableGoldEmbers && (!CP_CHRISTMAS_CONFIG.enableSnow || i % 4 === 0);
      if (makeEmber) {
        list.push({
          type: 'ember',
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.2 + Math.random() * 1.8,
          vy: -(0.25 + Math.random() * 0.45),
          vx: -0.25 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.35 + Math.random() * 0.45
        });
      } else if (CP_CHRISTMAS_CONFIG.enableSnow) {
        list.push({
          type: 'snow',
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.4 + Math.random() * 2.6,
          vy: 0.6 + Math.random() * 1.25,
          vx: -0.3 + Math.random() * 0.6,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.32 + Math.random() * 0.5
        });
      }
    }
    particles = list;
  }

  function step() {
    ctx.clearRect(0, 0, width, height);
    if (!userEnabled) {
      animId = null;
      return;
    }

    for (const p of particles) {
      p.phase += 0.016;
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.phase) * 0.32;

      if (p.type === 'snow' && p.y > height + 8) {
        p.y = -8;
        p.x = Math.random() * width;
      } else if (p.type === 'ember' && p.y < -8) {
        p.y = height + 8;
        p.x = Math.random() * width;
      }

      if (p.x > width + 8) p.x = -8;
      if (p.x < -8) p.x = width + 8;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.type === 'ember'
        ? `rgba(250, 204, 21, ${p.alpha.toFixed(2)})`
        : `rgba(248, 250, 252, ${p.alpha.toFixed(2)})`;
      ctx.fill();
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
