export const DistrictsManager = (() => {
  const STAGES = [
    { name: '1/7 • Sarine (Fribourg)', km: 0, tip: 'Départ à 04h00 au pied de la Cathédrale Saint-Nicolas !' },
    { name: '2/7 • Singine (Tavel)', km: 25, tip: 'Cap à l’est sur les collines de la Singine au lever du jour.' },
    { name: '3/7 • Lac (Morat)', km: 55, tip: 'Passage le long des remparts historiques et du lac de Morat.' },
    { name: '4/7 • Broye (Estavayer)', km: 85, tip: 'Cap sur la Broye : la mi-course approche à grands pas !' },
    { name: '5/7 • Glâne (Romont)', km: 115, tip: 'Les jambes chauffent dans les bosses de la Glâne vers Romont.' },
    { name: '6/7 • Veveyse & Gruyère', km: 150, tip: 'Le juge de paix : les 7 000 m de D+ dans les Préalpes !' },
    { name: '7/7 • Rossens (Arrivée !)', km: 180, tip: '180 km bouclés à Rossens pour AEMO & SEP Fribourg !' }
  ];
  const RACE_DATE = new Date('2027-05-28T04:00:00+02:00').getTime();
  let currentIdx = Number(localStorage.getItem('cm_stage') || 0);
  function getCurrent() { return STAGES[Math.min(currentIdx, STAGES.length - 1)]; }
  function advance() {
    currentIdx = currentIdx < STAGES.length - 1 ? currentIdx + 1 : 0;
    localStorage.setItem('cm_stage', currentIdx);
    return getCurrent();
  }
  function startCountdown(elementId) {
    const update = () => {
      const diff = RACE_DATE - Date.now();
      const el = document.getElementById(elementId);
      if (!el) return;
      if (diff <= 0) { el.textContent = "C'EST PARTI ! 🏃‍♂️"; return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      el.textContent = `J-${d} • ${h}h ${m}m`;
    };
    update(); setInterval(update, 30000);
  }
  return { getCurrent, advance, startCountdown };
})();
