export const CloudSync = (() => {
  const URL = 'https://script.google.com/macros/s/AKfycbwcfeuxwUvC_PXWjthu3Ah5notKxDpetwY3Brhj1qBYkhoCPq_PBUQi4cWRCylAoE3RPA/exec';
  let cache = { scores: [], mecenes: [] };

  async function pull() {
    try {
      const res = await fetch(URL);
      if (res.ok) {
        cache = await res.json();
        localStorage.setItem('cm_cloud_cache', JSON.stringify(cache));
      }
    } catch {
      const saved = localStorage.getItem('cm_cloud_cache');
      if (saved) cache = JSON.parse(saved);
    }
    return cache;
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
