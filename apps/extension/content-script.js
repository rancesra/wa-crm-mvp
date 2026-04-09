(function () {
  const ROOT_ID = "wa-crm-sidebar";
  const STYLE_ID = "wa-crm-sidebar-styles";
  const HTML_ACTIVE_CLASS = "wa-crm-sidebar-active";
  const WEB_APP_BASE = "http://localhost:3000";

  let lastValidChatName = "";
  let headerObserver = null;
  let pingInterval = null;
  let headerWatchTimer = null;
  let toastTimer = null;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      /* ── Elimina el gap: cubre TODO el layout de WhatsApp ── */
      html.${HTML_ACTIVE_CLASS} #app,
      html.${HTML_ACTIVE_CLASS} #app > div,
      html.${HTML_ACTIVE_CLASS} #wrapper,
      html.${HTML_ACTIVE_CLASS} #main,
      html.${HTML_ACTIVE_CLASS} [id="app"] > div > div {
        margin-right: 300px !important;
        transition: margin-right 0.25s ease;
      }

      #${ROOT_ID} {
        position: fixed;
        top: 0;
        right: 0;
        width: 300px;
        height: 100vh;
        z-index: 2147483647;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
        display: flex;
        flex-direction: column;
        background: #111b21;
        border-left: 1px solid rgba(255,255,255,0.07);
        box-shadow: -4px 0 24px rgba(0,0,0,0.4);
        transition: transform 0.25s ease;
      }

      #${ROOT_ID}.wa-crm-collapsed {
        transform: translateX(268px);
      }

      #${ROOT_ID} .wa-crm-tab {
        position: absolute;
        left: -28px;
        top: 50%;
        transform: translateY(-50%);
        width: 28px;
        height: 64px;
        background: #111b21;
        border: 1px solid rgba(255,255,255,0.07);
        border-right: none;
        border-radius: 10px 0 0 10px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #8696a0;
        font-size: 13px;
        box-shadow: -3px 0 10px rgba(0,0,0,0.3);
        transition: color 0.15s;
      }

      #${ROOT_ID} .wa-crm-tab:hover { color: #fff; }

      #${ROOT_ID} .wa-crm-header {
        padding: 18px 16px 14px;
        border-bottom: 1px solid rgba(255,255,255,0.06);
        flex-shrink: 0;
      }

      #${ROOT_ID} .wa-crm-eyebrow {
        margin: 0 0 2px;
        font-size: 10px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: #00a884;
      }

      #${ROOT_ID} .wa-crm-title {
        margin: 0;
        font-size: 17px;
        font-weight: 600;
        color: #e9edef;
      }

      #${ROOT_ID} .wa-crm-body {
        flex: 1;
        overflow-y: auto;
        padding: 14px 16px;
        scrollbar-width: thin;
        scrollbar-color: #2a3942 transparent;
      }

      #${ROOT_ID} .wa-crm-body::-webkit-scrollbar { width: 4px; }
      #${ROOT_ID} .wa-crm-body::-webkit-scrollbar-thumb {
        background: #2a3942;
        border-radius: 4px;
      }

      #${ROOT_ID} .wa-crm-section { margin-bottom: 20px; }

      #${ROOT_ID} .wa-crm-label {
        margin: 0 0 8px;
        font-size: 10px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #8696a0;
      }

      #${ROOT_ID} .wa-crm-contact-card {
        background: #1f2c34;
        border-radius: 12px;
        padding: 12px;
        display: flex;
        align-items: center;
        gap: 12px;
      }

      #${ROOT_ID} .wa-crm-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: #00a884;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 15px;
        font-weight: 700;
        color: #111b21;
        flex-shrink: 0;
      }

      #${ROOT_ID} .wa-crm-contact-info { min-width: 0; }

      #${ROOT_ID} .wa-crm-chat-name {
        margin: 0 0 2px;
        font-size: 14px;
        font-weight: 600;
        color: #e9edef;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      #${ROOT_ID} .wa-crm-chat-sub {
        margin: 0;
        font-size: 12px;
        color: #8696a0;
      }

      #${ROOT_ID} .wa-crm-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }

      #${ROOT_ID} .wa-crm-button {
        background: #1f2c34;
        border: 1px solid rgba(255,255,255,0.06);
        color: #e9edef;
        border-radius: 10px;
        padding: 12px 10px;
        cursor: pointer;
        font-size: 12px;
        font-weight: 500;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 5px;
        transition: background 0.15s, border-color 0.15s;
        text-align: left;
        line-height: 1.3;
      }

      #${ROOT_ID} .wa-crm-button:hover {
        background: #2a3942;
        border-color: rgba(0,168,132,0.4);
      }

      #${ROOT_ID} .wa-crm-button .btn-icon { font-size: 18px; }

      #${ROOT_ID} .wa-crm-notes {
        width: 100%;
        box-sizing: border-box;
        background: #1f2c34;
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 10px;
        color: #e9edef;
        font-size: 13px;
        padding: 10px;
        resize: none;
        outline: none;
        font-family: inherit;
        line-height: 1.5;
        transition: border-color 0.15s;
      }

      #${ROOT_ID} .wa-crm-notes:focus { border-color: rgba(0,168,132,0.5); }
      #${ROOT_ID} .wa-crm-notes::placeholder { color: #4a5a63; }

      #${ROOT_ID} .wa-crm-save-btn {
        margin-top: 6px;
        width: 100%;
        background: #00a884;
        border: none;
        color: #111b21;
        font-weight: 600;
        font-size: 13px;
        border-radius: 8px;
        padding: 8px;
        cursor: pointer;
        transition: background 0.15s;
      }

      #${ROOT_ID} .wa-crm-save-btn:hover { background: #06cf9c; }

      #${ROOT_ID} .wa-crm-footer {
        padding: 10px 16px;
        border-top: 1px solid rgba(255,255,255,0.06);
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }

      #${ROOT_ID} .wa-crm-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #3b4a54;
        flex-shrink: 0;
        transition: background 0.3s;
      }

      #${ROOT_ID} .wa-crm-dot.connected {
        background: #00a884;
        box-shadow: 0 0 6px #00a88488;
      }

      #${ROOT_ID} .wa-crm-status-text {
        font-size: 11px;
        color: #8696a0;
      }

      #${ROOT_ID} .wa-crm-toast {
        position: absolute;
        bottom: 60px;
        left: 12px;
        right: 12px;
        background: #2a3942;
        border-radius: 8px;
        padding: 8px 12px;
        font-size: 12px;
        color: #00a884;
        text-align: center;
        opacity: 0;
        transform: translateY(6px);
        transition: opacity 0.2s, transform 0.2s;
        pointer-events: none;
      }

      #${ROOT_ID} .wa-crm-toast.visible {
        opacity: 1;
        transform: translateY(0);
      }
    `;
    document.head.appendChild(style);
  }

  function isValidChatName(text) {
    if (!text) return false;
    const t = text.trim();
    const invalid = [
      "WhatsApp", "Business Account", "Search", "Buscar",
      "Sin chat seleccionado", "Message yourself",
      "click here for contact info", // ← ignorar este texto de WA
    ];
    return t.length > 0 && !invalid.some(inv => t.toLowerCase().includes(inv.toLowerCase()));
  }

  function extractText(el) {
    if (!el) return "";
    return (el.getAttribute?.("title") || el.textContent || "").trim();
  }

  function getInitials(name) {
    return name
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("");
  }

  // ── DETECCIÓN DE NOMBRE MEJORADA ──────────────────────────────────────────
  function getChatName() {
    // 1. Intentar desde el header principal (más confiable)
    const headerSelectors = [
      'header [data-testid="conversation-info-header-chat-title"]',
      'header span[data-testid="conversation-info-header-chat-title"]',
      '#main header span[dir="auto"]',
      '#main header [dir="auto"]',
      'header [title]',
    ];

    for (const sel of headerSelectors) {
      const els = document.querySelectorAll(sel);
      for (const el of els) {
        const text = extractText(el);
        if (isValidChatName(text)) return text;
      }
    }

    // 2. Fallback: buscar el chat seleccionado/activo en la lista lateral
    const activeSelectors = [
      '#pane-side [aria-selected="true"]',
      '#side [aria-selected="true"]',
      '#pane-side [data-testid="cell-frame-container"].active',
      '#pane-side [class*="active"] [dir="auto"]',
    ];

    for (const sel of activeSelectors) {
      const container = document.querySelector(sel);
      if (!container) continue;

      const nodes = container.querySelectorAll('[dir="auto"], [title]');
      for (const node of nodes) {
        const text = extractText(node);
        if (isValidChatName(text)) return text;
      }
    }

    // 3. Último recurso: buscar en el DOM cualquier título visible en la cabecera
    const allHeaders = document.querySelectorAll('#main header *');
    for (const el of allHeaders) {
      if (el.children.length > 0) continue; // solo nodos hoja
      const text = (el.textContent || "").trim();
      if (isValidChatName(text) && text.length > 1 && text.length < 80) {
        return text;
      }
    }

    return null;
  }

  function showToast(msg) {
    const toast = document.getElementById("wa-crm-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2000);
  }

  function updateChatName() {
    const nameEl = document.getElementById("wa-crm-chat-name");
    const avatarEl = document.getElementById("wa-crm-avatar");
    const subEl = document.getElementById("wa-crm-chat-sub");
    if (!nameEl) return;

    const detectedName = getChatName();

    if (detectedName && isValidChatName(detectedName)) {
      if (detectedName !== lastValidChatName) {
        lastValidChatName = detectedName;
        loadNotes();
        showToast(`📌 ${detectedName}`);
      }
      nameEl.textContent = lastValidChatName;
      if (avatarEl) avatarEl.textContent = getInitials(lastValidChatName);
      if (subEl) subEl.textContent = "Chat activo";
      return;
    }

    if (lastValidChatName) {
      nameEl.textContent = lastValidChatName;
      if (avatarEl) avatarEl.textContent = getInitials(lastValidChatName);
      if (subEl) subEl.textContent = "Chat activo";
    } else {
      nameEl.textContent = "Sin chat seleccionado";
      if (avatarEl) avatarEl.textContent = "?";
      if (subEl) subEl.textContent = "Abre un chat";
    }
  }

  function watchUrlChanges() {
    const wrap = (method) => {
      const original = history[method];
      if (!original || original.__waCrmWrapped) return;
      const wrapped = function (...args) {
        const result = original.apply(this, args);
        // Esperar un poco más para que el DOM de WA cargue el nuevo header
        setTimeout(updateChatName, 400);
        setTimeout(updateChatName, 900);
        return result;
      };
      wrapped.__waCrmWrapped = true;
      history[method] = wrapped;
    };
    wrap("pushState");
    wrap("replaceState");
    window.addEventListener("popstate", () => {
      setTimeout(updateChatName, 400);
      setTimeout(updateChatName, 900);
    });
    window.addEventListener("hashchange", () => {
      setTimeout(updateChatName, 400);
      setTimeout(updateChatName, 900);
    });
  }

  // ── OBSERVER GLOBAL (cubre cambios en cualquier parte del DOM de WA) ──────
  function watchHeader() {
    if (headerWatchTimer) return;

    let currentHeader = null;

    const connectObserver = () => {
      const newHeader = document.querySelector("#main header");
      if (!newHeader || newHeader === currentHeader) return;

      currentHeader = newHeader;
      if (headerObserver) {
        headerObserver.disconnect();
        headerObserver = null;
      }

      headerObserver = new MutationObserver(() => updateChatName());
      headerObserver.observe(currentHeader, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
      });

      updateChatName();
    };

    // También observar #pane-side para detectar clics en la lista de chats
    const sidePane = document.querySelector("#pane-side") || document.querySelector("#side");
    if (sidePane) {
      const sideObserver = new MutationObserver(() => {
        setTimeout(updateChatName, 300);
      });
      sideObserver.observe(sidePane, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["aria-selected", "class"],
      });
    }

    connectObserver();
    // Reconectar si WA re-renderiza el header
    headerWatchTimer = setInterval(connectObserver, 1500);
  }

  // ── CORRECCIÓN DEL GAP: ajustar todos los contenedores de WA ─────────────
  function fixLayout() {
    // WhatsApp Web usa diferentes estructuras según la versión
    const targets = [
      document.querySelector("#app"),
      document.querySelector("#app > div"),
      document.querySelector("#wrapper"),
      document.querySelector("#main"),
      ...Array.from(document.querySelectorAll("#app > div > div")),
    ].filter(Boolean);

    const sidebar = document.getElementById(ROOT_ID);
    const isCollapsed = sidebar?.classList.contains("wa-crm-collapsed");
    const margin = isCollapsed ? "32px" : "300px";

    targets.forEach(el => {
      el.style.setProperty("margin-right", margin, "important");
      el.style.setProperty("transition", "margin-right 0.25s ease", "important");
    });
  }

  async function pingApp() {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${WEB_APP_BASE}/`, {
        method: "GET",
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(timeout);
      setConnected(res.ok);
    } catch {
      setConnected(false);
    }
  }

  function setConnected(val) {
    document.getElementById("wa-crm-dot")?.classList.toggle("connected", val);
    const txt = document.getElementById("wa-crm-status-text");
    if (txt) txt.textContent = val ? "App conectada" : "App desconectada";
  }

  function startPing() {
    if (pingInterval) return;
    pingApp();
    pingInterval = setInterval(pingApp, 8000);
  }

  function notesKey() {
    return `wa-crm-notes::${lastValidChatName}`;
  }

  function loadNotes() {
    const textarea = document.getElementById("wa-crm-notes");
    if (!textarea || !lastValidChatName) return;
    textarea.value = localStorage.getItem(notesKey()) || "";
  }

  function saveNotes() {
    const textarea = document.getElementById("wa-crm-notes");
    if (!textarea || !lastValidChatName) return;
    localStorage.setItem(notesKey(), textarea.value);
    showToast("✓ Nota guardada");
  }

  function createSidebar() {
    if (document.getElementById(ROOT_ID)) return;

    injectStyles();
    document.documentElement.classList.add(HTML_ACTIVE_CLASS);

    const sidebar = document.createElement("div");
    sidebar.id = ROOT_ID;
    sidebar.innerHTML = `
      <button class="wa-crm-tab" id="wa-crm-tab">◀</button>

      <div class="wa-crm-header">
        <p class="wa-crm-eyebrow">WA CRM</p>
        <h2 class="wa-crm-title">Panel CRM</h2>
      </div>

      <div class="wa-crm-body">
        <div class="wa-crm-section">
          <p class="wa-crm-label">Chat activo</p>
          <div class="wa-crm-contact-card">
            <div id="wa-crm-avatar" class="wa-crm-avatar">?</div>
            <div class="wa-crm-contact-info">
              <p id="wa-crm-chat-name" class="wa-crm-chat-name">Detectando…</p>
              <p id="wa-crm-chat-sub" class="wa-crm-chat-sub">Abre un chat</p>
            </div>
          </div>
        </div>

        <div class="wa-crm-section">
          <p class="wa-crm-label">Acciones rápidas</p>
          <div class="wa-crm-grid">
            <button data-route="/contacts" class="wa-crm-button">
              <span class="btn-icon">👤</span>Contacto 360
            </button>
            <button data-route="/pipeline" class="wa-crm-button">
              <span class="btn-icon">📋</span>Crear lead
            </button>
            <button data-route="/agenda" class="wa-crm-button">
              <span class="btn-icon">📅</span>Agendar
            </button>
            <button data-route="/tasks" class="wa-crm-button">
              <span class="btn-icon">✅</span>Crear tarea
            </button>
          </div>
        </div>

        <div class="wa-crm-section">
          <p class="wa-crm-label">Notas del contacto</p>
          <textarea
            id="wa-crm-notes"
            class="wa-crm-notes"
            rows="5"
            placeholder="Escribe notas sobre este contacto…"
          ></textarea>
          <button class="wa-crm-save-btn" id="wa-crm-save-notes">Guardar nota</button>
        </div>
      </div>

      <div class="wa-crm-footer">
        <div id="wa-crm-dot" class="wa-crm-dot"></div>
        <span id="wa-crm-status-text" class="wa-crm-status-text">Verificando…</span>
      </div>

      <div id="wa-crm-toast" class="wa-crm-toast"></div>
    `;

    document.body.appendChild(sidebar);

    // Aplicar corrección de layout inmediatamente y tras render
    fixLayout();
    setTimeout(fixLayout, 500);

    let collapsed = false;
    document.getElementById("wa-crm-tab")?.addEventListener("click", () => {
      collapsed = !collapsed;
      sidebar.classList.toggle("wa-crm-collapsed", collapsed);
      document.getElementById("wa-crm-tab").textContent = collapsed ? "▶" : "◀";

      if (collapsed) {
        document.documentElement.classList.remove(HTML_ACTIVE_CLASS);
        // Dejar margen mínimo para el tab
        document.querySelectorAll("#app, #app > div, #wrapper, #main").forEach(el => {
          el.style.setProperty("margin-right", "32px", "important");
        });
      } else {
        document.documentElement.classList.add(HTML_ACTIVE_CLASS);
        fixLayout();
      }
    });

    sidebar.querySelectorAll("[data-route]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const route = btn.getAttribute("data-route");
        const contact = encodeURIComponent(lastValidChatName || "");
        window.open(`${WEB_APP_BASE}${route}?contact=${contact}`, "_blank");
      });
    });

    document.getElementById("wa-crm-save-notes")?.addEventListener("click", saveNotes);

    updateChatName();
    watchUrlChanges();
    watchHeader();
    startPing();
  }

  function start() {
    let tries = 0;
    const timer = setInterval(() => {
      const ready = document.querySelector("#app") && document.querySelector("#side");
      if (ready || ++tries >= 20) {
        clearInterval(timer);
        if (ready) createSidebar();
      }
    }, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();