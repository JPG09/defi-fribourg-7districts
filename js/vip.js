export const VIPManager = (() => {
  const KEY = 'cm_vip_mecene_v1';
  const OWNER_KEY = 'cm_vip_owner_pseudo_v1';
  const TICKET_KEY = 'cm_vip_ticket_v1';
  let tempSessionVIP = false;

  function getOrCreateTicket() {
    let t = localStorage.getItem(TICKET_KEY);
    if (!t) {
      const rand = Math.floor(1000 + Math.random() * 9000);
      t = `FR27-${rand}`;
      localStorage.setItem(TICKET_KEY, t);
    }
    return t;
  }

  function unlockVIP(ownerPseudo = '') {
    localStorage.setItem(KEY, '1');
    if (ownerPseudo && ownerPseudo.trim()) {
      localStorage.setItem(OWNER_KEY, ownerPseudo.trim());
    }
    getOrCreateTicket();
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
    if (window.location.search.includes('vip=')) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    return isVIP();
  }

  function isVIP() {
    if (tempSessionVIP) return true;
    if (localStorage.getItem(KEY) !== '1') return false;
    const savedPseudo = localStorage.getItem('cm_pseudo') || 'Coureur';
    const owner = localStorage.getItem(OWNER_KEY) || '';
    if (!owner || savedPseudo === 'Coureur' || savedPseudo !== owner) return false;
    return true;
  }

  function getPaymentUrl() {
    return 'https://www.' + 'paypal.me/JPG0906/5CHF';
  }

  return { checkActivation, isVIP, unlockVIP, unlockTempCreator, resetVIP, getPaymentUrl, getOrCreateTicket };
})();
