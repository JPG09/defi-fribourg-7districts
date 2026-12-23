export const VIPManager = (() => {
  const KEY = "cm_vip_mecene_v1";
  const OWNER_KEY = "cm_vip_owner_pseudo_v1";
  const TICKET_KEY = "cm_vip_ticket_v1";
  const PSEUDO_KEY = "cm_pseudo";
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwcfeuxwUvC_PXWjthu3Ah5notKxDpetwY3Brhj1qBYkhoCPq_PBUQi4cWRCylAoE3RPA/exec";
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

  async function verifyAndUnlock(rawCode, ownerPseudo) {
    const code = String(rawCode || "").replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+/g, "").toUpperCase();
    const cleanPseudo = String(ownerPseudo || "").trim().slice(0, 16);
    if (!code || !cleanPseudo) return { ok: false, error: "Code et pseudo requis." };
    try {
      const url = `${SCRIPT_URL}?action=verify_code&code=${encodeURIComponent(code)}&pseudo=${encodeURIComponent(cleanPseudo)}&_t=${Date.now()}`;
      const res = await fetch(url, { method: "GET", redirect: "follow", cache: "no-store" });
      const data = JSON.parse(await res.text());
      if (data && data.ok) {
        persistVIPState(cleanPseudo, data.ticket || code);
        return { ok: true, ticket: data.ticket || code };
      }
      return { ok: false, error: (data && data.error) || `Réponse serveur (${text.slice(0, 80)})` };
    } catch {
      return { ok: false, error: "Problème de connexion au serveur. Vérifie Internet et réessaie." };
    }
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
    const savedPseudo = localStorage.getItem(PSEUDO_KEY) || "Coureur";
    const owner = localStorage.getItem(OWNER_KEY) || "";
    return Boolean(owner && savedPseudo !== "Coureur" && savedPseudo === owner);
  }

  function buildSyncUrl(baseUrl) {
    if (!isVIP()) return baseUrl;
    const p = encodeURIComponent(localStorage.getItem(OWNER_KEY) || "");
    const t = encodeURIComponent(getOrCreateTicket());
    return `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}vip_p=${p}&vip_t=${t}`;
  }

  function getPaymentUrl() { return "https://www.paypal.me/JPG0906"; }

  return { checkActivation, isVIP, unlockVIP, verifyAndUnlock, unlockTempCreator, resetVIP, getPaymentUrl, getOrCreateTicket, buildSyncUrl };
})();
