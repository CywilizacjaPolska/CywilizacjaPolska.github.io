(function () {
  "use strict";

  // Konfiguracja Discord OAuth2 (opcjonalnie podaj własny CLIENT_ID oraz REDIRECT_URI, aby używać prawdziwego logowania Discord OAuth2)
  const DISCORD_AUTH_CONFIG = {
    clientId: "", // np. "123456789012345678" z Discord Developer Portal
    redirectUri: window.location.origin + window.location.pathname,
    scope: "identify guilds",
    storageKey: "cp_discord_session_v1",
    rsvpStorageKey: "cp_discord_event_rsvps_v1",
    favoriteWorldKey: "cp_discord_fav_world_v1"
  };

  const DEFAULT_AVATAR = "https://cdn.discordapp.com/embed/avatars/0.png";
  const listeners = new Set();
  let cachedMembers = [];

  function readSession() {
    // 1. Sprawdź token w hash URL po powrocie z Discord OAuth2 Implicit Grant (#access_token=...)
    if (window.location.hash && window.location.hash.includes("access_token=")) {
      const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const token = params.get("access_token");
      if (token) {
        fetchDiscordUserWithToken(token);
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    }

    try {
      const raw = window.localStorage.getItem(DISCORD_AUTH_CONFIG.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.username) return parsed;
      }
    } catch (_) {}
    return null;
  }

  let currentSession = readSession();

  function writeSession(session) {
    currentSession = session || null;
    try {
      if (currentSession) {
        window.localStorage.setItem(DISCORD_AUTH_CONFIG.storageKey, JSON.stringify(currentSession));
      } else {
        window.localStorage.removeItem(DISCORD_AUTH_CONFIG.storageKey);
      }
    } catch (_) {}
    notifyListeners();
  }

  function notifyListeners() {
    listeners.forEach((fn) => {
      try {
        fn(currentSession);
      } catch (_) {}
    });
    renderAllAuthUI();
  }

  function fetchDiscordUserWithToken(token) {
    fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: "Bearer " + token }
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((user) => {
        if (!user || !user.id) return;
        const avatarUrl = user.avatar
          ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
          : DEFAULT_AVATAR;
        writeSession({
          id: String(user.id),
          username: user.global_name || user.username || "Gracz Discord",
          handle: user.username ? "@" + user.username : "",
          avatar: avatarUrl,
          role: "Członek Discord",
          points: 0,
          provider: "oauth2"
        });
      })
      .catch(() => {});
  }

  function startOAuthOrModal() {
    if (DISCORD_AUTH_CONFIG.clientId && DISCORD_AUTH_CONFIG.clientId.trim().length > 5) {
      const authUrl = new URL("https://discord.com/api/oauth2/authorize");
      authUrl.searchParams.set("client_id", DISCORD_AUTH_CONFIG.clientId.trim());
      authUrl.searchParams.set("redirect_uri", DISCORD_AUTH_CONFIG.redirectUri);
      authUrl.searchParams.set("response_type", "token");
      authUrl.searchParams.set("scope", DISCORD_AUTH_CONFIG.scope);
      window.location.href = authUrl.toString();
      return;
    }
    openLoginModal();
  }

  function loginAsMember(member) {
    if (!member) return;
    writeSession({
      id: String(member.id || member.name || "discord-user").toLowerCase().replace(/[^a-z0-9_-]+/g, "-"),
      username: member.name || "Gracz Discord",
      handle: member.role || "Obywatel Osady",
      avatar: member.avatar || DEFAULT_AVATAR,
      role: member.role || "Obywatel",
      veteranTitle: member.veteran_title || "Podróżnik",
      points: Number(member.points) || 0,
      joinedDays: Number(member.joined_days) || 0,
      provider: "discord-profile"
    });
    closeLoginModal();
  }

  function loginWithCustomNick(nick) {
    const clean = String(nick || "").trim();
    if (!clean) return;
    const matched = cachedMembers.find(
      (m) => String(m.name || "").toLowerCase() === clean.toLowerCase()
    );
    if (matched) {
      loginAsMember(matched);
      return;
    }
    writeSession({
      id: "dc-" + clean.toLowerCase().replace(/[^a-z0-9_-]+/g, "-"),
      username: clean,
      handle: "@discord",
      avatar: DEFAULT_AVATAR,
      role: "Zweryfikowany Discord",
      veteranTitle: "Osadnik",
      points: 100,
      joinedDays: 1,
      provider: "discord-nick"
    });
    closeLoginModal();
  }

  function logoutDiscord() {
    writeSession(null);
  }

  function readRsvps() {
    try {
      const raw = window.localStorage.getItem(DISCORD_AUTH_CONFIG.rsvpStorageKey);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function writeRsvps(map) {
    try {
      window.localStorage.setItem(DISCORD_AUTH_CONFIG.rsvpStorageKey, JSON.stringify(map));
    } catch (_) {}
    renderAllAuthUI();
  }

  function toggleEventRsvp(eventId, eventTitle) {
    if (!currentSession) {
      startOAuthOrModal();
      return;
    }
    const rsvps = readRsvps();
    const list = Array.isArray(rsvps[eventId]) ? rsvps[eventId] : [];
    const userKey = currentSession.id;
    const exists = list.some((u) => u.id === userKey);

    if (exists) {
      rsvps[eventId] = list.filter((u) => u.id !== userKey);
    } else {
      rsvps[eventId] = [
        ...list,
        {
          id: userKey,
          name: currentSession.username,
          avatar: currentSession.avatar || DEFAULT_AVATAR,
          title: eventTitle || eventId,
          at: new Date().toISOString()
        }
      ];
    }
    writeRsvps(rsvps);
  }

  function setFavoriteWorld(worldSlug) {
    try {
      window.localStorage.setItem(DISCORD_AUTH_CONFIG.favoriteWorldKey, worldSlug);
    } catch (_) {}
    renderAllAuthUI();
  }

  function getFavoriteWorld() {
    try {
      return window.localStorage.getItem(DISCORD_AUTH_CONFIG.favoriteWorldKey) || "";
    } catch (_) {
      return "";
    }
  }

  function ensureModalExists() {
    if (document.getElementById("cp-discord-modal-backdrop")) return;

    const backdrop = document.createElement("div");
    backdrop.id = "cp-discord-modal-backdrop";
    backdrop.className = "cp-discord-modal-backdrop";
    backdrop.innerHTML = `
      <div class="cp-discord-modal" role="dialog" aria-modal="true" aria-labelledby="cp-discord-modal-title">
        <div class="cp-discord-modal-head">
          <h3 id="cp-discord-modal-title">Logowanie przez Discord</h3>
          <button type="button" class="cp-discord-modal-close" id="cp-discord-modal-close">✕</button>
        </div>
        <p style="color:#cbd5e1;font-size:0.88rem;line-height:1.55;margin:0 0 0.6rem;">
          Zaloguj się swoim kontem Discord, aby zapisywać się na wydarzenia, przypinać ulubiony świat i odblokować funkcje strefy gracza.
        </p>
        <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#e5b94e;margin-top:0.75rem;">
          Szybki wybór konta z listy osady (members.json)
        </div>
        <div class="cp-discord-quick-list" id="cp-discord-quick-list"></div>
        <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#e5b94e;margin-bottom:0.4rem;">
          Lub wpisz swój nick Discord
        </div>
        <form class="cp-discord-custom-form" id="cp-discord-custom-form">
          <input type="text" id="cp-discord-custom-input" placeholder="Np. Jarl / Twój nick Discord..." required />
          <button type="submit" class="cp-discord-auth-btn cp-discord-auth-btn--gold">Zaloguj</button>
        </form>
        <div class="cp-discord-note">
          Aby włączyć pełny przepływ Discord OAuth2 w produkcji, wpisz swój <code>clientId</code> w <code>DISCORD_AUTH_CONFIG</code> w pliku <code>discord-auth.js</code>.
        </div>
      </div>
    `;

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeLoginModal();
    });
    document.body.appendChild(backdrop);

    document.getElementById("cp-discord-modal-close").addEventListener("click", closeLoginModal);
    document.getElementById("cp-discord-custom-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("cp-discord-custom-input");
      if (input) loginWithCustomNick(input.value);
    });

    populateQuickMembers();
  }

  function populateQuickMembers() {
    const listEl = document.getElementById("cp-discord-quick-list");
    if (!listEl) return;

    const renderList = (items) => {
      const sample = items.slice(0, 8);
      if (!sample.length) {
        listEl.innerHTML = `<div style="color:#94a3b8;font-size:0.82rem;">Brak kont w members.json — wpisz nick poniżej.</div>`;
        return;
      }
      listEl.innerHTML = "";
      sample.forEach((m) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cp-discord-quick-user";
        const img = document.createElement("img");
        img.src = m.avatar || DEFAULT_AVATAR;
        img.alt = m.name || "Gracz";
        img.onerror = function () {
          this.src = DEFAULT_AVATAR;
        };
        const span = document.createElement("span");
        span.textContent = m.name || "Gracz";
        btn.appendChild(img);
        btn.appendChild(span);
        btn.addEventListener("click", () => loginAsMember(m));
        listEl.appendChild(btn);
      });
    };

    if (cachedMembers.length) {
      renderList(cachedMembers);
      return;
    }

    fetch("./members.json?t=" + Date.now(), { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return renderList([]);
        cachedMembers = Array.isArray(data)
          ? data
          : Object.keys(data).map((k) => ({ id: k, ...data[k] }));
        renderList(cachedMembers);
      })
      .catch(() => renderList([]));
  }

  function openLoginModal() {
    ensureModalExists();
    populateQuickMembers();
    const el = document.getElementById("cp-discord-modal-backdrop");
    if (el) el.classList.add("is-open");
  }

  function closeLoginModal() {
    const el = document.getElementById("cp-discord-modal-backdrop");
    if (el) el.classList.remove("is-open");
  }

  function ensureHeaderAuthControl() {
    const nav = document.getElementById("main-nav");
    if (!nav) return;

    let wrap = nav.querySelector(".cp-header-auth-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "cp-header-auth-wrap nav-live-wrap";
      nav.appendChild(wrap);
    }

    if (currentSession) {
      wrap.innerHTML = `
        <a href="ekipa.html" class="cp-discord-user-chip" title="Zalogowano przez Discord: ${escapeAttr(currentSession.username)}">
          <img src="${escapeAttr(currentSession.avatar || DEFAULT_AVATAR)}" alt="${escapeAttr(currentSession.username)}" />
          <span>${escapeHtml(currentSession.username)}</span>
        </a>
        <button type="button" class="cp-discord-logout-btn" id="cp-header-logout-btn" title="Wyloguj">Wyloguj</button>
      `;
      const logoutBtn = document.getElementById("cp-header-logout-btn");
      if (logoutBtn) logoutBtn.addEventListener("click", logoutDiscord);
    } else {
      wrap.innerHTML = `
        <button type="button" class="cp-discord-auth-btn" id="cp-header-login-btn">
          <span>Zaloguj przez Discord</span>
        </button>
      `;
      const loginBtn = document.getElementById("cp-header-login-btn");
      if (loginBtn) loginBtn.addEventListener("click", startOAuthOrModal);
    }
  }

  function renderPageSlotPanel() {
    const slot = document.getElementById("cp-discord-auth-slot");
    if (!slot) return;

    const favWorld = getFavoriteWorld();
    const favLabel = favWorld
      ? { valheim: "Valheim", conan: "Conan Exiles", enshrouded: "Enshrouded" }[favWorld] || favWorld
      : "Nie wybrano";

    if (currentSession) {
      slot.innerHTML = `
        <div class="cp-discord-panel">
          <div class="cp-discord-panel-user">
            <img src="${escapeAttr(currentSession.avatar || DEFAULT_AVATAR)}" alt="${escapeAttr(currentSession.username)}" />
            <div>
              <h3 class="cp-discord-panel-title">Witaj, ${escapeHtml(currentSession.username)}!</h3>
              <p class="cp-discord-panel-sub">
                Konto Discord aktywne · Ranga: <strong style="color:#e5b94e;">${escapeHtml(currentSession.role || "Gracz")}</strong>
                · Ulubiony świat: <strong style="color:#fde68a;">${escapeHtml(favLabel)}</strong>
              </p>
            </div>
          </div>
          <div class="cp-discord-panel-actions">
            <span class="cp-discord-badge-pill">✦ Zalogowano przez Discord</span>
            <a href="ekipa.html" class="cp-discord-auth-btn">Strefa gracza</a>
            <button type="button" class="cp-discord-logout-btn" id="cp-slot-logout-btn">Wyloguj</button>
          </div>
        </div>
      `;
      const btn = document.getElementById("cp-slot-logout-btn");
      if (btn) btn.addEventListener("click", logoutDiscord);
    } else {
      slot.innerHTML = `
        <div class="cp-discord-panel">
          <div class="cp-discord-panel-user">
            <div>
              <h3 class="cp-discord-panel-title">Połącz konto Discord, aby odblokować zapisy i personalizację</h3>
              <p class="cp-discord-panel-sub">
                Zaloguj się, aby potwierdzać udział w wyprawach, zapisywać preferencje serwerowe i przeglądać swój profil w ekipie.
              </p>
            </div>
          </div>
          <div class="cp-discord-panel-actions">
            <button type="button" class="cp-discord-auth-btn cp-discord-auth-btn--gold" id="cp-slot-login-btn">
              Zaloguj przez Discord
            </button>
          </div>
        </div>
      `;
      const btn = document.getElementById("cp-slot-login-btn");
      if (btn) btn.addEventListener("click", startOAuthOrModal);
    }
  }

  function syncEventRsvpButtons() {
    const rsvps = readRsvps();
    document.querySelectorAll("[data-event-rsvp]").forEach((btn) => {
      const eventId = btn.getAttribute("data-event-rsvp");
      const eventTitle = btn.getAttribute("data-event-title") || eventId;
      const attendees = Array.isArray(rsvps[eventId]) ? rsvps[eventId] : [];
      const joined = Boolean(currentSession && attendees.some((a) => a.id === currentSession.id));

      btn.classList.toggle("cp-event-rsvp-btn", true);
      btn.classList.toggle("is-joined", joined);
      btn.textContent = joined ? "✓ Zapisano (Anuluj)" : "Zapisz się na wyprawę";

      let counterEl = btn.nextElementSibling;
      if (!counterEl || !counterEl.classList || !counterEl.classList.contains("cp-event-rsvp-count")) {
        counterEl = document.createElement("span");
        counterEl.className = "cp-event-rsvp-count";
        btn.insertAdjacentElement("afterend", counterEl);
      }
      counterEl.textContent = `(${attendees.length} zapisanych)`;

      if (!btn.dataset.rsvpBound) {
        btn.dataset.rsvpBound = "1";
        btn.addEventListener("click", () => toggleEventRsvp(eventId, eventTitle));
      }
    });
  }

  function syncFavoriteWorldButtons() {
    const fav = getFavoriteWorld();
    document.querySelectorAll("[data-fav-world]").forEach((btn) => {
      const slug = btn.getAttribute("data-fav-world");
      const active = fav && fav === slug;
      btn.classList.toggle("is-joined", active);
      btn.textContent = active ? "★ Ulubiony świat (Przypięto)" : "☆ Przypnij jako ulubiony świat";
      if (!btn.dataset.favBound) {
        btn.dataset.favBound = "1";
        btn.addEventListener("click", () => {
          if (!currentSession) {
            startOAuthOrModal();
            return;
          }
          setFavoriteWorld(active ? "" : slug);
        });
      }
    });
  }

  function renderAllAuthUI() {
    ensureHeaderAuthControl();
    renderPageSlotPanel();
    syncEventRsvpButtons();
    syncFavoriteWorldButtons();
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  window.CPDiscordAuth = {
    getSession: () => currentSession,
    openLogin: startOAuthOrModal,
    logout: logoutDiscord,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderAllAuthUI);
  } else {
    renderAllAuthUI();
  }
})();
