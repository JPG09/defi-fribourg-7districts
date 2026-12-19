export const SponsorsManager = (() => {
  // Base configurable par cycles de 30 jours (Cycle 0 = actuel, Cycle 1 = mois suivant, etc.)
  const POOLS = [
    [
      { name: 'JPF Construction', tier: 'OR', badge: '🥇 PARTENAIRE OR', slogan: 'Bâtissons ensemble la solidarité fribourgeoise !' },
      { name: 'Commune de Rossens (Gibloux)', tier: 'OR', badge: '🥇 VILLE D’ARRIVÉE & PARTENAIRE OR', slogan: 'Fière d’accueillir l’arrivée des 180 km le 29 mai 2027 !' },
      { name: 'Villes & Communes des 7 Districts', tier: 'ARGENT', badge: '🥈 PARTENAIRE ARGENT', slogan: 'Sarine • Singine • Lac • Broye • Glâne • Veveyse • Gruyère' },
      { name: 'Artisans & Commerces Fribourgeois', tier: 'BRONZE', badge: '🥉 PARTENAIRE BRONZE', slogan: 'Soutien officiel à AEMO & SEP Fribourg (Les Maillons)' }
    ]
  ];

  function getActivePool() {
    const cycle30Days = Math.floor(Date.now() / (30 * 86400000));
    return POOLS[cycle30Days % POOLS.length];
  }

  function getTickerText() {
    const list = getActivePool().map(s => `${s.badge.split(' ')[0]} ${s.name}`).join('  •  ');
    return `🤝 Partenaires du mois : ${list}  —  Merci pour votre soutien aux 180 km !`;
  }

  function triggerFlash(onDone) {
    const pool = getActivePool();
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const modal = document.getElementById('sponsorFlashModal');
    if (!modal) { if (onDone) onDone(); return; }

        const colors = { OR: '#fbbf24', ARGENT: '#e2e8f0', BRONZE: '#d97706' };
    const icons = { OR: '🥇', ARGENT: '🥈', BRONZE: '🥉' };
    const c = colors[pick.tier] || '#fbbf24';
    const box = document.getElementById('spCardBox');
    if (box) box.style.borderColor = c;
    document.getElementById('spTier').style.color = c;
    document.getElementById('spProgress').style.background = c;
    const ico = box?.querySelector('div[style*="font-size:2.4rem"]');
    if (ico) ico.textContent = icons[pick.tier] || '🤝';
    document.getElementById('spTier').textContent = pick.badge;
    document.getElementById('spName').textContent = pick.name;
    document.getElementById('spSlogan').textContent = pick.slogan;
    const bar = document.getElementById('spProgress');
    bar.style.transition = 'none';
    bar.style.width = '100%';
    modal.style.display = 'flex';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bar.style.transition = 'width 4s linear';
        bar.style.width = '0%';
      });
    });

    setTimeout(() => {
      modal.style.display = 'none';
      if (onDone) onDone();
    }, 4000);
  }

  return { getTickerText, triggerFlash };
})();
