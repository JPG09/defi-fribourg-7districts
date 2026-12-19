export const AISolver = (() => {
  const CACHE = {};
  function getSpace(len) {
    if (CACHE[len]) return CACHE[len];
    const res = [];
    const build = (cur) => {
      if (cur.length === len) { res.push(cur); return; }
      for (let v = 1; v <= 4; v++) build([...cur, v]);
    };
    build([]);
    CACHE[len] = res;
    return res;
  }
  function scorePair(guess, target) {
    let ok = 0, mid = 0;
    const t = [...target], g = [...guess];
    for (let i = 0; i < g.length; i++) if (g[i] === t[i]) { ok++; t[i] = null; g[i] = null; }
    for (let i = 0; i < g.length; i++) if (g[i] !== null) {
      const idx = t.indexOf(g[i]);
      if (idx !== -1) { mid++; t[idx] = null; }
    }
    return { ok, mid };
  }
  function analyze(history, len = 4) {
    const space = getSpace(len);
    const candidates = space.filter(c => history.every(h => {
      const s = scorePair(h.guess, c);
      return s.ok === h.ok && s.mid === h.mid;
    }));
    const total = candidates.length;
    const prob = total > 0 ? (100 / total).toFixed(1) : '0.0';
    if (history.length === 0) {
      const c1 = Array.from({ length: len }, (_, i) => (i < Math.ceil(len / 2) ? 1 : 2));
      const c2 = Array.from({ length: len }, (_, i) => (i % 4) + 1);
      return { remaining: space.length, suggestions: [
        { code: c1, prob: `${prob}%`, tag: 'Ouverture optimale' },
        { code: c2, prob: `${prob}%`, tag: 'Scan couleurs' }
      ]};
    }
    const ranked = candidates.slice(0, 20).map(cand => {
      const buckets = {};
      for (const p of candidates.slice(0, 250)) {
        const s = scorePair(cand, p);
        const k = `${s.ok}-${s.mid}`;
        buckets[k] = (buckets[k] || 0) + 1;
      }
      return { code: cand, worst: Math.max(...Object.values(buckets)) };
    }).sort((a, b) => a.worst - b.worst);
    return { remaining: total, suggestions: ranked.slice(0, 3).map((it, idx) => ({
      code: it.code, prob: `${prob}%`,
      tag: total === 1 ? '🎯 Solution certaine' : (idx === 0 ? '⚡ Meilleur gain info' : 'Candidat valide')
    }))};
  }
  return { analyze };
})();
