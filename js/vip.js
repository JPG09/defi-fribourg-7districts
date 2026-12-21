export const VIPManager = (() => {
  const KEY = 'cm_vip_mecene_v1';
  const TICKET_KEY = 'cm_vip_ticket_v1';

  function getOrCreateTicket() {
    let t = localStorage.getItem(TICKET_KEY);
    if (!t) {
      const rand = Math.floor(1000 + Math.random() * 9000);
      t = `FR27-${rand}`;
      localStorage.setItem(TICKET_KEY, t);
    }
    return t;
  }

  function unlockVIP() {
    localStorage.setItem(KEY, '1');
    getOrCreateTicket();
    return true;
  }

  function checkActivation() {
    if (window.location.search.includes('vip=')) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    return localStorage.getItem(KEY) === '1';
  }

  function isVIP() {
    return localStorage.getItem(KEY) === '1';
  }

  function getPaymentUrl() {
    return 'https://www.' + 'paypal.me/JPG0906/5CHF';
  }

  return { checkActivation, isVIP, unlockVIP, getPaymentUrl, getOrCreateTicket };
})();
