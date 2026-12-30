export const ViralShare = {
  formatTime(sec) {
    const s = Number(sec);
    if (s < 60) return `${s.toFixed(1)}s`;
    const m = Math.floor(s / 60);
    const rem = (s % 60).toFixed(1).padStart(4, '0');
    return `${m}m ${rem}s`;
  },

  buildStoryDataUrl({ tries, elapsed, streak, rankText, isWin, history, pseudo, duelUrl }) {
    const fmt = this.formatTime(elapsed);
    const c = document.getElementById('storyCanvas');
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#090d16'); grad.addColorStop(0.5, '#1e1b4b'); grad.addColorStop(1, '#090d16');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1920);

    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.roundRect(80, 170, 920, 1550, 48); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4; ctx.stroke();

    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 56px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🏔️ DÉFI 7 DISTRICTS 180 KM', 540, 280);

    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 40px sans-serif';
    ctx.fillText(`👤 ${pseudo || 'Coureur'}`, 540, 345);

    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 40px sans-serif';
    ctx.fillText(isWin ? rankText : `🔥 SÉRIE : ${streak} | ⏱ ${fmt}`, 540, 410);

    ctx.fillStyle = '#94a3b8'; ctx.font = '32px sans-serif';
    ctx.fillText(`Essais : ${tries} / 10  •  Chrono : ${fmt}`, 540, 465);

    const rows = history.length > 0 ? history : [{ ok: 0, mid: 0, guess: [1,1,1,1] }];
    rows.forEach((item, rIdx) => {
      const len = item.guess?.length || 4;
      const y = 520 + rIdx * 84;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.roundRect(160, y, 760, 66, 18); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`#${rIdx + 1}`, 195, y + 43);
      const states = [...Array(item.ok).fill('#22c55e'), ...Array(item.mid).fill('#eab308'), ...Array(Math.max(0, len - item.ok - item.mid)).fill('#334155')];
      const step = len === 5 ? 88 : 105;
      states.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(395 + i * step, y + 33, 21, 0, Math.PI * 2); ctx.fill();
      });
    });

    const fullUrl = duelUrl || `${window.location.origin}${window.location.pathname}`;
    const displayUrl = fullUrl.replace(/^https?:\/\//, '');
    const shortDisplay = displayUrl.length > 44 ? displayUrl.slice(0, 41) + '...' : displayUrl;

    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(120, 1440, 840, 145, 24); ctx.fill();
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 4; ctx.stroke();

    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Peux-tu faire mieux que moi ? 👇', 540, 1495);
    ctx.fillStyle = '#4ade80'; ctx.font = 'bold 28px monospace';
    ctx.fillText(`🔗 ${shortDisplay}`, 540, 1550);

    ctx.fillStyle = '#64748b'; ctx.font = '24px sans-serif';
    ctx.fillText('© JPG — Au profit de AEMO & SEP Fribourg (Les Maillons)', 540, 1685);

    return { dataUrl: c.toDataURL('image/png'), fullUrl };
  },

  shareWhatsApp({ tries, elapsed, streak, isWin, history, districtLabel, isDaily, pseudo, duelUrl }) {
    const fmt = this.formatTime(elapsed);
    const mode = isDaily ? 'Défi du Jour' : 'Duel Chrono';
    const status = isWin ? `✅ ${tries}/10 essais en ${fmt} !` : `🏃‍♂️ En cours (${tries}/10 • ${fmt})`;
    const grid = history.map(r => {
      const len = r.guess?.length || 4;
      return '🟩'.repeat(r.ok) + '🟨'.repeat(r.mid) + '⬛'.repeat(Math.max(0, len - r.ok - r.mid));
    }).join('\n');
    const url = duelUrl || `${window.location.origin}${window.location.pathname}`;
    const text = `🏔️ DÉFI 7 DISTRICTS FRIBOURG (180 km)\n👤 ${pseudo} • 📅 ${mode}\n📍 ${districtLabel}\n${status} | 🔥 Série: ${streak}\n\n${grid ? grid + '\n\n' : ''}Bats mon chrono sur ce même code 👇\n${url}`;
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    const waBase = 'https://api.' + 'whatsapp.com' + '/send?text=';
    window.open(waBase + encodeURIComponent(text), '_blank');
  },

  encodeDuel(codeArr, pseudo = 'Un ami', tries = 0, time = 0) {
    const payload = JSON.stringify({ c: codeArr.map(x => x ^ 0x5A), n: pseudo.slice(0, 16), t: tries, s: Number(time) });
    return `${window.location.origin}${window.location.pathname}?d=${encodeURIComponent(btoa(unescape(encodeURIComponent(payload))))}`;
  },

  decodeDuel(param) {
    try {
      const obj = JSON.parse(decodeURIComponent(escape(atob(param))));
      const code = obj.c.map(x => x ^ 0x5A);
      return ((code.length === 4 || code.length === 5) && code.every(n => n >= 1 && n <= 4))
        ? { code, name: obj.n || 'Un ami', tries: Number(obj.t || 0), time: Number(obj.s || 0) } : null;
    } catch { return null; }
  },

  decodeChallenge(param) {
    try {
      const dec = atob(param).split('').map(ch => ch.charCodeAt(0) ^ 0x5A);
      return ((dec.length === 4 || dec.length === 5) && dec.every(n => n >= 1 && n <= 4)) ? dec : null;
    } catch { return null; }
  },

  exportTop30(cloudScores = []) {
    const local = [...JSON.parse(localStorage.getItem('cm_scores') || '[]'), ...JSON.parse(localStorage.getItem('tet_scores') || '[]')];
    const raw = cloudScores.length ? cloudScores : local;
    if (!raw.length) { alert('Joue au moins une partie pour afficher le classement Top 30 !'); return; }

    const all = raw.map(r => Array.isArray(r) ? ({
      date: r[0], pseudo: r[2], mode: r[3], tries: Number(r[4] || 0), sec: Number(r[5] || 0)
    }) : ({
      date: r.date, pseudo: r.pseudo, mode: r.mode, tries: Number(r.tries || 0), sec: Number(r.sec || 0)
    }));

    const fmtDate = (d) => String(d || '').includes('T') ? new Date(d).toLocaleDateString('fr-CH') : (d || '-');

    const codeTop = all
      .filter(r => !/^(Defi_Bloc|Tetris)/.test(String(r.mode || '')) && r.tries >= 1)
      .sort((a, b) => a.tries - b.tries || a.sec - b.sec)
      .slice(0, 15);

    const parsePts = (m) => { const match = String(m || '').match(/\((\d+)\s*pts/i); return match ? Number(match[1]) : 0; };
    const blocTop = all
      .filter(r => /^(Defi_Bloc|Tetris)/.test(String(r.mode || '')))
      .map(r => ({ ...r, pts: parsePts(r.mode) }))
      .sort((a, b) => b.pts - a.pts || a.sec - b.sec)
      .slice(0, 15);

    const codeRows = codeTop.map((r, idx) => `
      <tr>
        <td><b>#${idx + 1}</b></td>
        <td><b>${r.pseudo || 'Coureur'}</b></td>
        <td style="color:#38bdf8;font-weight:bold">${r.tries} / 10</td>
        <td style="color:#4ade80;font-weight:bold">${this.formatTime(r.sec)}</td>
        <td>${r.mode || 'Défi'}</td>
        <td>${fmtDate(r.date)}</td>
      </tr>`).join('');

    const blocRows = blocTop.map((r, idx) => `
      <tr>
        <td><b>#${idx + 1}</b></td>
        <td><b>${r.pseudo || 'Coureur'}</b></td>
        <td style="color:#fbbf24;font-weight:bold">${r.pts} pts</td>
        <td>${r.tries}</td>
        <td style="color:#4ade80">${this.formatTime(r.sec)}</td>
        <td>${fmtDate(r.date)}</td>
      </tr>`).join('');

    const docHtml = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Classement Top 30 — Défi 7 Districts 180 km</title>
      <style>
        body{font-family:sans-serif;background:#0f172a;color:#f8fafc;padding:20px;font-size:18px;line-height:1.4}
        h1{color:#38bdf8;font-size:26px;margin-bottom:4px}
        h2{color:#fbbf24;font-size:21px;margin:26px 0 10px}
        .sub{color:#94a3b8;font-size:16px;margin-bottom:18px}
        table{width:100%;border-collapse:collapse;background:#1e293b;border-radius:12px;overflow:hidden;font-size:17px}
        th,td{padding:12px 14px;text-align:left;border-bottom:1px solid #334155}
        th{background:#0284c7;color:#fff;font-size:15px;text-transform:uppercase}
        .bloc th{background:#15803d}
        tr:nth-child(even){background:#162032}
        .btn{display:inline-block;margin-bottom:10px;padding:10px 20px;background:#22c55e;color:#090d16;font-weight:bold;border-radius:10px;border:none;font-size:16px;cursor:pointer}
      </style></head><body>
      <h1>🏆 CLASSEMENT OFFICIEL TOP 30</h1>
      <div class="sub">Défi Solidaire 7 Districts (180 km) — Mis à jour en direct • © JPG</div>
      <button class="btn" onclick="window.print()">🖨️ Imprimer / Sauver en PDF</button>

      <h2>🔐 DEFI_CODE — TOP 15 (Essais puis Chrono)</h2>
      <table><thead><tr><th>Rang</th><th>Pseudo</th><th>Essais</th><th>Chrono</th><th>Mode</th><th>Date</th></tr></thead>
      <tbody>${codeRows || '<tr><td colspan="6">Aucune victoire enregistrée.</td></tr>'}</tbody></table>

      <h2>🧱 DEFI_BLOC — TOP 15 (Meilleurs Scores)</h2>
      <table class="bloc"><thead><tr><th>Rang</th><th>Pseudo</th><th>Score</th><th>Lignes</th><th>Temps</th><th>Date</th></tr></thead>
      <tbody>${blocRows || '<tr><td colspan="6">Aucun score enregistré.</td></tr>'}</tbody></table>
      </body></html>`;

    const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
    window.open(URL.createObjectURL(blob), '_blank');
  },

  exportMecenesTXT(cloudMecenes = []) {
    const list = cloudMecenes.length ? cloudMecenes.map(m => `${m.pseudo} (${m.ticket})`) : JSON.parse(localStorage.getItem('cm_mecenes') || '["Christophe (FR27-1001)"]');
    let txt = "==============================================================\n";
    txt += "  LISTE OFFICIELLE DES MÉCÈNES — DÉFI 7 DISTRICTS (180 KM)\n";
    txt += "  Soutien à AEMO & SEP Fribourg (Les Maillons) | © JPG\n";
    txt += "==============================================================\n\n";
    list.forEach((name, i) => { txt += `${i + 1}. 🏅 ${name}\n`; });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8;' }));
    // telechargement mecenes supprime
  }
};
