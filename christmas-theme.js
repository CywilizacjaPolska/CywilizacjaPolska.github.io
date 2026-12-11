(function () {
  // =========================================================
  // JEDYNY GŁÓWNY WYŁĄCZNIK ŚWIĄTECZNY
  // Zmień `enabled` na `false`, aby wyłączyć całość jednym ruchem.
  // =========================================================
  const CP_CHRISTMAS_CONFIG = {
    enabled: true,              // główny przełącznik na całą stronę
    showUserToggle: true,       // czy pokazywać przycisk w lewym dolnym rogu dla graczy
    enableSnow: true,           // delikatny śnieg
    enableGoldEmbers: true,     // ciepłe złote iskry (klimat biesiady / ogniska)
    enableTopFrostLine: true,   // subtelna lodowo-złota poświata na górze
    enableServerBadges: true,   // drobne świąteczne plakietki na kartach serwerów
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

  // 1. Style efektów w jednym miejscu (łatwe do wyłączenia jedną flagą)
  const styleEl = document.createElement('style');
  styleEl.id = 'cp-christmas-dynamic-styles';
  styleEl.textContent = `
    .cp-christmas-active:not(.winter-mode-off) .cp-top-frost-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      z-index: 999;
      pointer-events: none;
      background: linear-gradient(90deg, transparent, rgba(186, 230, 253, 0.75), rgba(250, 204, 21, 0.8), rgba(186, 230, 253, 0.75), transparent);
      box-shadow: 0 0 14px rgba(186, 230, 253, 0.35);
    }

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
      background: rgba(212, 160, 23, 0.14);
      border: 1px solid rgba(250, 204, 21, 0.35);
      vertical-align: middle;
    }

    html.winter-mode-off .cp-top-frost-bar,
    html.winter-mode-off .cp-server-winter-tag {
      display: none !important;
    }
  `;
  document.head.appendChild(styleEl);

  // 2. Subtelna górna poświata szronu/złota
  if (CP_CHRISTMAS_CONFIG.enableTopFrostLine && !document.querySelector('.cp-top-frost-bar')) {
    const frostBar = document.createElement('div');
    frostBar.className = 'cp-top-frost-bar';
    frostBar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(frostBar);
  }

  // 3. Drobne zimowe odznaki na kartach serwerów (bez rozbijania layoutu)
  if (CP_CHRISTMAS_CONFIG.enableServerBadges) {
    document.querySelectorAll('.cp-forge-card, .cp-server-card').forEach((card) => {
      const titleEl = card.querySelector('.cp-forge-title-block h3, .cp-server-title-wrap h3');
      if (titleEl && !titleEl.querySelector('.cp-server-winter-tag')) {
        const tag = document.createElement('span');
        tag.className = 'cp-server-winter-tag';
        tag.textContent = '❄️ Zima';
        titleEl.appendChild(tag);
      }
    });
  }

  // 4. Canvas na śnieg + złote iskry
  let canvas = document.getElementById('cp-snow-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'cp-snow-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 5. Przycisk dla odwiedzających
  let btn = document.getElementById('cp-holiday-toggle');
  if (CP_CHRISTMAS_CONFIG.showUserToggle && !btn) {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'cp-holiday-toggle';
    btn.className = 'cp-holiday-toggle';
    btn.title = 'Włącz lub wyłącz klimat świąteczny (śnieg, lampki i zimowe akcenty)';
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
