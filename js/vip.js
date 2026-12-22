export const VIPManager = (() => {
  const KEY = "cm_vip_mecene_v1";
  const OWNER_KEY = "cm_vip_owner_pseudo_v1";
  const TICKET_KEY = "cm_vip_ticket_v1";
  const SCRIPT_URL = "https://google.com";
  let tempSessionVIP = false;

  function getOrCreateTicket() {
    return localStorage.getItem(TICKET_KEY) || "FR27-MEMBRE";
  }

  async function verifyAndUnlock(rawCode, ownerPseudo) {
    const code = String(rawCode || "").trim().toUpperCase();
    const cleanPseudo = String(ownerPseudo || "").trim().slice(0, 16);
    if (!code || !cleanPseudo) return { ok: false, error: "Code et pseudo requis." };
    try {
      const url = `${SCRIPT_URL}?action=verify_code&code=${encodeURIComponent(code)}&pseudo=${encodeURIComponent(cleanPseudo)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data && data.ok) {
        localStorage.setItem(KEY, "1");
        localStorage.setItem(OWNER_KEY, cleanPseudo);
        localStorage.setItem(TICKET_KEY, data.ticket || code);
        localStorage.setItem("cm_pseudo", cleanPseudo);
        return { ok: true, ticket: data.ticket || code };
      }
      return { ok: false, error: (data && data.error) || "Code invalide ou déjà utilisé." };
    } catch (e) {
      return { ok: false, error: "Erreur réseau. Vérifie ta connexion et réessaie." };
    }
  }

  function unlockVIP(ownerPseudo = "", ticketCode = "") {
    localStorage.setItem(KEY, "1");
    if (ownerPseudo && ownerPseudo.trim()) localStorage.setItem(OWNER_KEY, ownerPseudo.trim());
    if (ticketCode) localStorage.setItem(TICKET_KEY, ticketCode);
    return true;
  }

  function unlockTempCreator() {
    tempSessionVIP = true;
    return true;
  }

  function resetVIP() {
    tempSessionVIP = false;
    localStorage.removeItem(KEY);
    localStorage.removeItem(OWNER_KEY);
    localStorage.removeItem(TICKET_KEY);
  }

  function checkActivation() {
    if (window.location.search.includes("vip=")) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    return isVIP();
  }

  function isVIP() {
    if (tempSessionVIP) return true;
    if (localStorage.getItem(KEY) !== "1") return false;
    const savedPseudo = localStorage.getItem("cm_pseudo") || "Coureur";
    const owner = localStorage.getItem(OWNER_KEY) || "";
    if (!owner || savedPseudo === "Coureur" || savedPseudo !== owner) return false;
    return true;
  }

  function getPaymentUrl() {
    return "https://paypal.me";
  }

  return { checkActivation, isVIP, unlockVIP, verifyAndUnlock, unlockTempCreator, resetVIP, getPaymentUrl, getOrCreateTicket };
})();
