export const VIPManager = (() => {
  const KEY = "cm_vip_mecene_v1";
  const OWNER_KEY = "cm_vip_owner_pseudo_v1";
  const TICKET_KEY = "cm_vip_ticket_v1";
  const PSEUDO_KEY = "cm_pseudo";
  const SCRIPT_URL = "https://https://google.comAKfycbyaYIpEncC32SXo-ko6ecZCR5vcWi1iGBUSomi7Mg3wueAICDugz9kiQYi8DxDnFksqUg/execAKfycbyaYIpEncC32SXo-ko6ecZCR5vcWi1iGBUSomi7Mg3wueAICDugz9kiQYi8DxDnFksqUg/exec";
  let tempSessionVIP = false;

  function getOrCreateTicket() {
    return localStorage.getItem(TICKET_KEY) || "FR27-MEMBRE";
  }

  function persistVIPState(pseudo, ticket) {
    const cleanP = String(pseudo || "").trim().slice(0, 16);
    const cleanT = String(ticket || "").trim().toUpperCase();
    if (!cleanP || cleanP.toLowerCase() === "coureur") return false;
    localStorage.setItem(KEY, "1");
    localStorage.setItem(OWNER_KEY, cleanP);
    localStorage.setItem(PSEUDO_KEY, cleanP);
    if (cleanT) localStorage.setItem(TICKET_KEY, cleanT);
    return true;
  }

  function verifyAndUnlock(rawCode, ownerPseudo) {
    const code = String(rawCode || "").replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+/g, "").toUpperCase();
    const cleanPseudo = String(ownerPseudo || "").trim().slice(0, 16);
    if (!code || !cleanPseudo) return Promise.resolve({ ok: false, error: "Code et pseudo requis." });

    // Si ce téléphone possède déjà ce code + pseudo de base, réactivation locale immédiate
    const savedOwner = (localStorage.getItem(OWNER_KEY) || "").trim().toLowerCase();
    const savedTicket = (localStorage.getItem(TICKET_KEY) || "").trim().toUpperCase();
    if (savedOwner && savedTicket && savedOwner === cleanPseudo.toLowerCase() && savedTicket === code) {
      persistVIPState(cleanPseudo, code);
      return Promise.resolve({ ok: true, ticket: code });
    }

    return new Promise((resolve) => {
      const cbName = "vip_cb_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
      const script = document.createElement("script");
      const timer = setTimeout(() => {
        delete window[cbName];
        script.remove();
        resolve({ ok: false, error: "Délai dépassé. Vérifie ta connexion et réessaie." });
      }, 12000);

      window[cbName] = (data) => {
        clearTimeout(timer);
        delete window[cbName];
        script.remove();
        if (data && data.ok) {
          persistVIPState(cleanPseudo, data.ticket || code);
          resolve({ ok: true, ticket: data.ticket || code });
        } else {
          resolve({ ok: false, error: (data && data.error) || "Code invalide ou déjà utilisé." });
        }
      };

      script.onerror = () => {
        clearTimeout(timer);
        delete window[cbName];
        script.remove();
        resolve({ ok: false, error: "Serveur inaccessible. Vérifie le déploiement Apps Script." });
      };

      script.src = `${SCRIPT_URL}?action=verify_code&code=${encodeURIComponent(code)}&pseudo=${encodeURIComponent(cleanPseudo)}&callback=${cbName}&_t=${Date.now()}`;
      document.head.appendChild(script);
    });
  }

  function unlockVIP(ownerPseudo = "", ticketCode = "") {
    return persistVIPState(ownerPseudo, ticketCode || getOrCreateTicket());
  }

  function unlockTempCreator() { tempSessionVIP = true; return true; }

  function resetVIP() {
    tempSessionVIP = false;
    localStorage.removeItem(KEY);
    localStorage.removeItem(OWNER_KEY);
    localStorage.removeItem(TICKET_KEY);
  }

  function checkActivation() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("vip_p") && params.get("vip_t")) {
      persistVIPState(params.get("vip_p"), params.get("vip_t"));
    }
    if (params.has("vip") || params.has("vip_p") || params.has("vip_t")) {
      params.delete("vip"); params.delete("vip_p"); params.delete("vip_t");
      const q = params.toString();
      window.history.replaceState({}, document.title, window.location.pathname + (q ? `?${q}` : ""));
    }
    return isVIP();
  }

  function isVIP() {
    if (tempSessionVIP) return true;
    if (localStorage.getItem(KEY) !== "1") return false;
    const savedPseudo = (localStorage.getItem(PSEUDO_KEY) || "Coureur").trim().toLowerCase();
    const owner = (localStorage.getItem(OWNER_KEY) || "").trim().toLowerCase();
    return Boolean(owner && savedPseudo !== "coureur" && savedPseudo === owner);
  }

  function getOwnerPseudo() {
    return localStorage.getItem(OWNER_KEY) || "";
  }

  function buildSyncUrl(baseUrl) {
    if (!isVIP()) return baseUrl;
    const p = encodeURIComponent(localStorage.getItem(OWNER_KEY) || "");
    const t = encodeURIComponent(getOrCreateTicket());
    return `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}vip_p=${p}&vip_t=${t}`;
  }

  function getPaymentUrl() { return "https://www." + "paypal.me/JPG0906"; }

  return { checkActivation, isVIP, getOwnerPseudo, unlockVIP, verifyAndUnlock, unlockTempCreator, resetVIP, getPaymentUrl, getOrCreateTicket, buildSyncUrl };
})();
