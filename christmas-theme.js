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
    enableServerHolidayRichFx: true,// wyraźne świąteczne efekty na kartach serwerów: lampki, szron, poświata, dopiski
    enableLiveAndVoiceFx: true,     // odznaka przy sekcji LIVE + ciepły blask paleniska przy Strefie Głosowej
    enableStepsAndBannerFx: true,   // zimowa poświata na krokach 01-03, lampki nad banerem i baner końcowy
    enableCtaShimmer: true,         // powolny złoto-lodowy połysk na głównych przyciskach CTA
    enableBannerGarland: true,
    enableMidAndFooterBgFx: true,   // świąteczna atmosfera tła w środkowej sekcji strony i w footerze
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

    /* Śnieg + girlanda lampek na górnej krawędzi footera */
    .cp-christmas-active:not(.winter-mode-off) .site-footer.cp-xmas-footer-host {
      position: relative;
      overflow: visible;
    }

    .cp-footer-snow-layer {
      position: absolute;
      top: -6px;
      left: 0;
      right: 0;
      height: 44px;
      pointer-events: none;
      z-index: 6;
      background-image: url("footer-snow-vector.svg");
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
      background-image: url("footer-lights-vector.svg");
      background-repeat: no-repeat;
      background-position: top center;
      background-size: 100% 100%;
      animation: cpFooterLightsPulse 4.2s ease-in-out infinite;
    }

    @keyframes cpFooterLightsPulse {
      0%, 100% {
        opacity: 0.86;
      }
      50% {
        opacity: 1;
      }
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
      0%, 100% {
        opacity: 0.45;
        transform: scale(0.92);
      }
      50% {
        opacity: 0.96;
        transform: scale(1.08);
      }
    }

    /* Smukły śnieg z błękitno-lodowym nawisem — nie zachodzi głęboko na napisy i plakietki */
    .cp-christmas-active:not(.winter-mode-off) .cp-snow-drift-box {
      position: relative;
      overflow: visible !important;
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

    /* Bezpieczne wyłączenie śniegu na kartach użytkowników Discord w panelu kontaktowym */
    .discord-custom-banner .cp-snow-cap-overlay,
    .lanyard-user-box .cp-snow-cap-overlay,
    .custom-card1 .cp-snow-cap-overlay,
    .custom-card .cp-snow-cap-overlay {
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

    /* Karty serwerów: plakietka Zima + subtelny szron + świąteczne akcenty */
    .cp-server-winter-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-left: 7px;
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      color: #fef08a;
      background: linear-gradient(135deg, rgba(234, 179, 8, 0.28), rgba(56, 189, 248, 0.2));
      border: 1px solid rgba(250, 204, 21, 0.55);
      box-shadow: 0 0 14px rgba(250, 204, 21, 0.26), 0 0 8px rgba(125, 211, 252, 0.2);
      vertical-align: middle;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-forge-card.cp-xmas-server-rich,
    .cp-christmas-active:not(.winter-mode-off) .cp-server-card.cp-xmas-server-rich {
      box-shadow:
        0 14px 36px rgba(0, 0, 0, 0.52),
        0 0 24px rgba(186, 230, 253, 0.18),
        0 0 14px rgba(250, 204, 21, 0.12);
      animation: cpServerCardGlow 5.5s ease-in-out infinite;
    }

    @keyframes cpServerCardGlow {
      0%, 100% {
        box-shadow:
          0 14px 36px rgba(0, 0, 0, 0.52),
          0 0 22px rgba(186, 230, 253, 0.16),
          0 0 12px rgba(250, 204, 21, 0.1);
      }
      50% {
        box-shadow:
          0 16px 40px rgba(0, 0, 0, 0.58),
          0 0 30px rgba(186, 230, 253, 0.26),
          0 0 18px rgba(250, 204, 21, 0.2);
      }
    }

    /* Mini girlanda lampek na górze karty serwera (poniżej śniegowego nawisu, bez kolizji z rogami) */
    .cp-server-top-lights {
      position: absolute;
      top: 14px;
      left: 50%;
      transform: translateX(-50%);
      width: 66%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      pointer-events: none;
      z-index: 9;
    }

    .cp-server-bulb {
      width: 5px;
      height: 7px;
      border-radius: 50% 50% 45% 45%;
      background: #fde047;
      box-shadow: 0 0 8px rgba(250, 204, 21, 0.9), 0 2px 6px rgba(250, 204, 21, 0.5);
      animation: cpNavBulbTwinkle 3.2s ease-in-out infinite;
    }

    .cp-server-bulb:nth-child(3n + 2) {
      background: #7dd3fc;
      box-shadow: 0 0 8px rgba(125, 211, 252, 0.92), 0 2px 6px rgba(56, 189, 248, 0.5);
      animation-delay: -1.1s;
    }

    .cp-server-bulb:nth-child(3n) {
      background: #fca5a5;
      box-shadow: 0 0 8px rgba(248, 113, 113, 0.85), 0 2px 6px rgba(239, 68, 68, 0.45);
      animation-delay: -2.1s;
    }

    /* Świąteczny pasek świetlny tuż nad przyciskiem GRAJ TERAZ */
    .cp-server-holiday-ribbon {
      margin-top: 10px;
      margin-bottom: 10px;
      padding: 5px 12px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.03em;
      color: #fef9c3;
      background: linear-gradient(90deg, rgba(14, 165, 233, 0.14), rgba(234, 179, 8, 0.2), rgba(14, 165, 233, 0.14));
      border: 1px solid rgba(250, 204, 21, 0.36);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 0 14px rgba(250, 204, 21, 0.12);
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-server-frost-corner {
      position: absolute;
      top: 0;
      right: 0;
      width: 112px;
      height: 112px;
      pointer-events: none;
      z-index: 6;
      border-top-right-radius: inherit;
      background:
        radial-gradient(circle at 100% 0%, rgba(224, 242, 254, 0.32) 0%, rgba(125, 211, 252, 0.15) 45%, transparent 74%);
      opacity: 0.95;
      transition: opacity 0.25s ease;
    }

    .cp-christmas-active:not(.winter-mode-off) .cp-server-frost-corner::after {
      content: "❄ ✦";
      position: absolute;
      top: 26px;
      right: 12px;
      font-size: 0.74rem;
      letter-spacing: 2px;
      color: rgba(224, 242, 254, 0.86);
      text-shadow: 0 0 9px rgba(186, 230, 253, 0.75);
      animation: cpServerFrostTwinkle 3.4s ease-in-out infinite;
    }

    @keyframes cpServerFrostTwinkle {
      0%, 100% {
        opacity: 0.65;
        transform: scale(0.96);
      }
      50% {
        opacity: 1;
        transform: scale(1.06);
      }
    }

    .cp-server-holiday-perk {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      margin-top: 8px;
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 0.71rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #e0f2fe;
      background: rgba(15, 23, 42, 0.78);
      border: 1px solid rgba(186, 230, 253, 0.34);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 0 12px rgba(125, 211, 252, 0.14);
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

    /* Strefa Głosowa: ciepły blask biesiadnego paleniska + delikatne złote iskry w tle */
    .cp-christmas-active:not(.winter-mode-off) .voice-zone-box.cp-xmas-hearth-box {
      position: relative;
      overflow: hidden;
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

    /* Kroki 01-03, girlanda nad banerem i końcowy baner Discorda */
    .cp-christmas-active:not(.winter-mode-off) .step.cp-xmas-step-frost {
      position: relative;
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

    /* Powolny, subtelny złoto-lodowy połysk na głównych przyciskach CTA */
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
      0%, 72% {
        left: -130%;
      }
      92%, 100% {
        left: 165%;
      }
    }

    /* Świąteczna atmosfera tła w środkowej sekcji strony i w footerze */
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

    .cp-christmas-active:not(.winter-mode-off) .cp-xmas-mid-bg > section.section > * {
      position: relative;
      z-index: 1;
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

    /* Natychmiastowe ukrycie wszystkich elementów świątecznych po kliknięciu "Wył." */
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
    html.winter-mode-off .cp-server-top-lights,
    html.winter-mode-off .cp-server-holiday-ribbon,
    html.winter-mode-off .cp-xmas-live-pill,
    html.winter-mode-off .cp-xmas-voice-note,
    html.winter-mode-off .cp-xmas-footer-badge,
    html.winter-mode-off .cp-xmas-banner-tag,
    html.winter-mode-off .cp-banner-top-garland,
    html.winter-mode-off .cp-xmas-step-frost::after,
    html.winter-mode-off .cp-xmas-cta-shimmer::after {
      display: none !important;
    }

    @media (prefers-reduced-motion: reduce) {
      .cp-nav-bulb,
      .cp-banner-bulb,
      .cp-server-bulb,
      .cp-footer-lights-layer,
      .cp-server-frost-corner::after,
      .cp-forge-card.cp-xmas-server-rich,
      .cp-server-card.cp-xmas-server-rich,
      .cp-xmas-cta-shimmer::after {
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
    if (!el || isDiscordUserCard(el) || el.querySelector(':scope > .cp-snow-cap-overlay')) return;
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

  function getServerHolidayRibbon(titleText) {
    const t = (titleText || '').toLowerCase();
    if (t.includes('valheim')) return '🎁 Świąteczna uczta w długim domu · Dołącz do wyprawy';
    if (t.includes('conan')) return '⚔️ Zimowe najazdy i rozgrzane paleniska na serwerze';
    if (t.includes('enshrouded')) return '🕯️ Rozświetl mrok świątecznym ogniskiem z ekipą';
    return '🎄 Świąteczny klimat aktywny na serwerze';
  }

  function enhanceServerCards() {
    if (!CP_CHRISTMAS_CONFIG.enableServerCardFx) return;

    document.querySelectorAll('.cp-forge-card, .cp-server-card').forEach((card) => {
      if (CP_CHRISTMAS_CONFIG.enableBoxSnowCaps) {
        attachSnowCap(card, false);
      }

      if (CP_CHRISTMAS_CONFIG.enableServerHolidayRichFx) {
        card.classList.add('cp-xmas-server-rich');

        if (!card.querySelector(':scope > .cp-server-top-lights')) {
          const topLights = document.createElement('div');
          topLights.className = 'cp-server-top-lights';
          topLights.setAttribute('aria-hidden', 'true');
          for (let i = 0; i < 7; i++) {
            const bulb = document.createElement('span');
            bulb.className = 'cp-server-bulb';
            topLights.appendChild(bulb);
          }
          card.appendChild(topLights);
        }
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

        const ctaBtn = card.querySelector('.cp-forge-btn, .cp-server-btn, button, a.btn');
        if (ctaBtn && ctaBtn.parentElement && !ctaBtn.parentElement.querySelector('.cp-server-holiday-ribbon')) {
          const ribbon = document.createElement('div');
          ribbon.className = 'cp-server-holiday-ribbon';
          ribbon.textContent = getServerHolidayRibbon(titleEl ? titleEl.textContent : '');
          ctaBtn.parentElement.insertBefore(ribbon, ctaBtn);
        }
      }
    });
  }

  enhanceServerCards();

  // Obserwuj dynamiczne renderowanie kart serwerów (np. status/lista serwerów ładowana po starcie)
  if (CP_CHRISTMAS_CONFIG.enableServerCardFx && typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(() => {
      enhanceServerCards();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 15000);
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
      '.hero-discord-btn, .voice-zone-btn, .discord-banner-cta, .yt-live-cta, .cp-forge-btn'
    ).forEach((btnEl) => {
      btnEl.classList.add('cp-xmas-cta-shimmer');
    });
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
