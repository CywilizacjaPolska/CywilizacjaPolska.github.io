/* ==========================================================================
   Cywilizacja Polska — christmas-theme.js
   Motyw zimowo-świąteczny dopasowany do układów podstron (layout-safe).
   Nie modyfikuje display, grid, flex, position ani sticky/layout box model.
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'cp_holiday_snow_enabled';
  const THEME_STORAGE_KEY = 'cp_christmas_theme_enabled';

  function detectPageSlug() {
    const path = (window.location.pathname || '').toLowerCase();
    const title = (document.title || '').toLowerCase();

    if (path.includes('regulamin') || title.includes('regulamin')) return 'regulamin';
    if (path.includes('serwery') || title.includes('serwery')) return 'serwery';
    if (path.includes('valheim') || title.includes('valheim')) return 'valheim';
    if (path.includes('wydarzenia') || title.includes('wydarzenia')) return 'wydarzenia';
    if (path.includes('conan') || title.includes('conan exiles')) return 'conan';
    if (path.includes('ekipa') || title.includes('społeczność') || title.includes('ekipa')) return 'ekipa';

    if (document.querySelector('.rules-layout, .rule-card')) return 'regulamin';
    if (document.querySelector('#servers-grid, .cp-servers-grid')) return 'serwery';
    if (document.querySelector('#valheim-status-badge')) return 'valheim';
    if (document.querySelector('#events-grid, .featured-event-card')) return 'wydarzenia';
    if (document.querySelector('#conan-status-badge')) return 'conan';
    if (document.querySelector('#crew-grid, #player-profile-view')) return 'ekipa';

    return 'default';
  }

  const pageSlug = detectPageSlug();

  const PAGE_CONFIGS = {
    regulamin: {
      slug: 'regulamin',
      label: 'Regulamin',
      accentRgb: '226, 232, 240',
      goldRgb: '243, 208, 107',
      snowCountMax: 75,
      selectors: [
        '.rules-sidebar',
        '.rule-card',
        '.rules-nav-link.active'
      ]
    },
    serwery: {
      slug: 'serwery',
      label: 'Nasze Serwery',
      accentRgb: '186, 230, 253',
      goldRgb: '250, 204, 21',
      snowCountMax: 80,
      selectors: [
        '.cp-server-card',
        '.cat-btn.active',
        '.cp-server-ip-panel'
      ]
    },
    valheim: {
      slug: 'valheim',
      label: 'Valheim',
      accentRgb: '134, 239, 172',
      goldRgb: '229, 185, 78',
      snowCountMax: 85,
      selectors: [
        '.status-bar-grid',
        '.mini-feature-card',
        '.param-tile',
        '.mods-box',
        '.sidebar-box',
        '.gallery-card'
      ]
    },
    wydarzenia: {
      slug: 'wydarzenia',
      label: 'Wydarzenia',
      accentRgb: '191, 219, 254',
      goldRgb: '243, 208, 107',
      snowCountMax: 80,
      selectors: [
        '.featured-event-card',
        '.event-card',
        '.chronicle-card',
        '.ev-filter-btn.active'
      ]
    },
    conan: {
      slug: 'conan',
      label: 'Conan Exiles',
      accentRgb: '253, 186, 116',
      goldRgb: '243, 208, 107',
      snowCountMax: 70,
      selectors: [
        '.status-bar-grid',
        '.mini-feature-card',
        '.param-tile',
        '.mods-box',
        '.sidebar-box',
        '.gallery-card'
      ]
    },
    ekipa: {
      slug: 'ekipa',
      label: 'Społeczność',
      accentRgb: '226, 232, 240',
      goldRgb: '250, 204, 21',
      snowCountMax: 75,
      selectors: [
        '.filter-bar',
        '.member-card',
        '.rpg-profile-banner-card',
        '.rpg-panel-card',
        '.rpg-stat-tile'
      ]
    },
    default: {
      slug: 'default',
      label: 'Cywilizacja Polska',
      accentRgb: '226, 232, 240',
      goldRgb: '243, 208, 107',
      snowCountMax: 75,
      selectors: ['.subpage-hero']
    }
  };

  const activeConfig = PAGE_CONFIGS[pageSlug] || PAGE_CONFIGS.default;

  function injectLayoutSafeStyles() {
    if (document.getElementById('cp-christmas-theme-styles')) return;

    const hasFloatingDiscord = Boolean(document.querySelector('.floating-discord-btn'));
    const toggleRightPx = hasFloatingDiscord ? 78 : 20;

    const style = document.createElement('style');
    style.id = 'cp-christmas-theme-styles';
    style.textContent = `
      #cp-snow-canvas {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 9990;
        display: block;
      }

      .cp-holiday-toggle {
        position: fixed;
        bottom: 20px;
        right: ${toggleRightPx}px;
        z-index: 9995;
        background: rgba(13, 20, 34, 0.9);
        color: #f8fafc;
        border: 1px solid rgba(226, 232, 240, 0.26);
        border-radius: 999px;
        padding: 8px 14px;
        font-family: 'Manrope', sans-serif;
        font-size: 0.8rem;
        font-weight: 700;
        line-height: 1.2;
        cursor: pointer;
        backdrop-filter: blur(8px);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.45);
        transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease, opacity 0.2s ease;
      }

      .cp-holiday-toggle:hover {
        border-color: rgba(243, 208, 107, 0.65);
        background: rgba(20, 30, 50, 0.96);
        color: #fde047;
      }

      .cp-holiday-toggle.is-off {
        opacity: 0.72;
        color: #94a3b8;
        border-color: rgba(148, 163, 184, 0.2);
      }

      @media (max-width: 640px) {
        .cp-holiday-toggle {
          bottom: 16px;
          right: ${hasFloatingDiscord ? 72 : 16}px;
          padding: 7px 12px;
          font-size: 0.75rem;
        }
      }

      /* Subtelne, w pełni bezpieczne dla layoutu akcenty zimowo-świąteczne */
      body.cp-xmas-active .subpage-hero h1 .hero-gold-word {
        text-shadow:
          0 0 22px rgba(243, 208, 107, 0.35),
          0 0 34px rgba(186, 230, 253, 0.16),
          0 6px 24px rgba(0, 0, 0, 0.85);
      }

      body.cp-xmas-active .cp-xmas-target {
        box-shadow:
          0 14px 32px rgba(0, 0, 0, 0.45),
          inset 0 1px 0 rgba(226, 232, 240, 0.14);
      }

      /* Dopasowania specyficzne dla danej podstrony (bez zmiany box model / display / position) */
      body.cp-xmas-page--regulamin .rule-card.cp-xmas-target {
        border-color: rgba(226, 232, 240, 0.14);
        border-left-color: #e2e8f0;
      }
      body.cp-xmas-page--regulamin .rule-card.cp-xmas-target:hover {
        border-color: rgba(243, 208, 107, 0.42);
        border-left-color: #f3d06b;
      }

      body.cp-xmas-page--serwery .cp-server-card.cp-xmas-target {
        border-color: rgba(186, 230, 253, 0.16);
      }
      body.cp-xmas-page--serwery .cp-server-card.cp-xmas-target:hover {
        border-color: rgba(226, 232, 240, 0.42);
      }

      body.cp-xmas-page--valheim .mini-feature-card.cp-xmas-target,
      body.cp-xmas-page--valheim .param-tile.cp-xmas-target {
        border-color: rgba(134, 239, 172, 0.16);
      }

      body.cp-xmas-page--conan .mini-feature-card.cp-xmas-target,
      body.cp-xmas-page--conan .param-tile.cp-xmas-target {
        border-color: rgba(253, 186, 116, 0.18);
      }

      body.cp-xmas-page--wydarzenia .featured-event-card.cp-xmas-target,
      body.cp-xmas-page--wydarzenia .event-card.cp-xmas-target {
        border-color: rgba(191, 219, 254, 0.18);
      }

      body.cp-xmas-page--ekipa .member-card.cp-xmas-target,
      body.cp-xmas-page--ekipa .rpg-profile-banner-card.cp-xmas-target {
        border-color: rgba(226, 232, 240, 0.16);
      }
    `;
    document.head.appendChild(style);
  }

  function applyPageSelectors() {
    const allTargets = document.querySelectorAll('.cp-xmas-target');
    allTargets.forEach(el => el.classList.remove('cp-xmas-target'));

    activeConfig.selectors.forEach(sel => {
      try {
        document.querySelectorAll(sel).forEach(el => {
          // Nie dotykamy elementów ukrytych przez filtr (.is-hidden), ani kontenerów nadrzędnych layoutu
          if (el.classList.contains('is-hidden')) return;
          el.classList.add('cp-xmas-target');
          el.setAttribute('data-cp-xmas-page', activeConfig.slug);
        });
      } catch (_) {}
    });
  }

  function ensureSnowDom() {
    let canvas = document.getElementById('cp-snow-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'cp-snow-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
    }

    let btn = document.getElementById('cp-holiday-toggle');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'cp-holiday-toggle';
      btn.className = 'cp-holiday-toggle';
      btn.title = 'Włącz lub wyłącz efekt śniegu';
      document.body.appendChild(btn);
    }

    return { canvas, btn };
  }

  function initThemeAndSnow() {
    injectLayoutSafeStyles();

    document.body.classList.add('cp-xmas-active');
    document.body.classList.add(`cp-xmas-page--${activeConfig.slug}`);
    document.body.setAttribute('data-cp-theme-page', activeConfig.slug);

    applyPageSelectors();

    // Ponowne dopasowanie klas po dynamicznym renderowaniu (np. w ekipa_2.html lub filtrach)
    const observer = new MutationObserver(() => {
      applyPageSelectors();
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

    const { canvas, btn } = ensureSnowDom();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let enabled = true;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === '0') enabled = false;
    } catch (_) {}

    let width = window.innerWidth;
    let height = window.innerHeight;
    let flakes = [];
    let animId = null;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createFlakes() {
      const maxCount = activeConfig.snowCountMax || 80;
      const count = Math.min(maxCount, Math.max(28, Math.floor(width / 22)));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.35 + Math.random() * 2.65,
        vy: 0.6 + Math.random() * 1.25,
        vx: -0.32 + Math.random() * 0.64,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.32 + Math.random() * 0.52,
        tint: Math.random() > 0.72 ? activeConfig.goldRgb : activeConfig.accentRgb
      }));
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      if (!enabled) {
        animId = null;
        return;
      }

      for (const f of flakes) {
        f.phase += 0.015;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.34;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${f.tint}, ${f.alpha.toFixed(2)})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(step);
    }

    function syncButton() {
      if (!btn) return;
      btn.textContent = enabled ? '❄️ Śnieg: Wł.' : '❄️ Śnieg: Wył.';
      btn.classList.toggle('is-off', !enabled);
    }

    function setSnowEnabled(nextState) {
      enabled = Boolean(nextState);
      try {
        localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
        localStorage.setItem(THEME_STORAGE_KEY, enabled ? '1' : '0');
      } catch (_) {}
      syncButton();
      if (enabled && !animId) {
        animId = requestAnimationFrame(step);
      } else if (!enabled) {
        if (animId) {
          cancelAnimationFrame(animId);
          animId = null;
        }
        ctx.clearRect(0, 0, width, height);
      }
    }

    window.toggleHolidaySnow = function toggleHolidaySnow() {
      setSnowEnabled(!enabled);
    };

    if (btn) {
      btn.onclick = window.toggleHolidaySnow;
    }

    window.CPChristmasTheme = {
      page: activeConfig.slug,
      selectors: activeConfig.selectors.slice(),
      isSnowEnabled: () => enabled,
      setSnowEnabled,
      refreshSelectors: applyPageSelectors
    };

    window.addEventListener('resize', () => {
      resize();
      createFlakes();
    }, { passive: true });

    resize();
    createFlakes();
    syncButton();
    if (enabled) {
      animId = requestAnimationFrame(step);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThemeAndSnow, { once: true });
  } else {
    initThemeAndSnow();
  }
})();
