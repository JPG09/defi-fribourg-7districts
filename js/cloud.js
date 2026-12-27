export const CloudSync = (() => {
  const URL = 'https://script.google.com/macros/s/AKfycbyaYIpEncC32SXo-ko6ecZCR5vcWi1iGBUSomi7Mg3wueAICDugz9kiQYi8DxDnFksqUg/exec';
  let cache = { scores: [], mecenes: [] };

  function pull() {
    return new Promise((resolve) => {
      const cbName = 'cb_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
      const script = document.createElement('script');
      const timer = setTimeout(() => {
        delete window[cbName];
        script.remove();
        const saved = localStorage.getItem('cm_cloud_cache');
        if (saved) cache = JSON.parse(saved);
        resolve(cache);
      }, 5000);

      window[cbName] = (data) => {
        clearTimeout(timer);
        delete window[cbName];
        script.remove();
        if (data && (data.scores || data.mecenes)) {
          cache = data;
          localStorage.setItem('cm_cloud_cache', JSON.stringify(cache));
        }
        resolve(cache);
      };

      script.onerror = () => {
        clearTimeout(timer);
        delete window[cbName];
        script.remove();
        const saved = localStorage.getItem('cm_cloud_cache');
        if (saved) cache = JSON.parse(saved);
        resolve(cache);
      };

      script.src = `${URL}?callback=${cbName}`;
      document.head.appendChild(script);
    });
  }

  function pushScore(entry) {
    fetch(URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ type: 'score', ...entry })
    }).catch(() => {});
  }

  function pushMecene(pseudo, ticket) {
    const now = new Date();
    fetch(URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        type: 'mecene',
        date: now.toLocaleDateString('fr-CH'),
        pseudo,
        ticket
      })
    }).catch(() => {});
  }

  function getCached() {
    if (!cache.scores.length && !cache.mecenes.length) {
      const saved = localStorage.getItem('cm_cloud_cache');
      if (saved) cache = JSON.parse(saved);
    }
    return cache;
  }

  return { pull, pushScore, pushMecene, getCached };
})();
