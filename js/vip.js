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

  function checkActivation() {
    const qs = new URLSearchParams(window.location.search);
    if (qs.get('vip') === '1') {
      localStorage.setItem(KEY, '1');
      getOrCreateTicket();
      return true;
    }
    return localStorage.getItem(KEY) === '1';
  }

  function isVIP() {
    return localStorage.getItem(KEY) === '1' || new URLSearchParams(window.location.search).get('vip') === '1';
  }

  function getPaymentUrl() {
    // Remplace par ton lien exact RaiseNow Free / Stripe TWINT dès qu'il est créé
    return 'https://raisenow.io';
  }

  return { checkActivation, isVIP, getPaymentUrl, getOrCreateTicket };
})();
