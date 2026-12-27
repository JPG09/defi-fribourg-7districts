import { initGamepad } from "./gamepad.js";
import { SecurityVault } from './security.js';
import { AudioFX } from './audio.js';
import { ViralShare } from './viral.js?v=8';
import { AISolver } from './ai_solver.js';
import { VIPManager } from './vip.js?v=15';
import { DistrictsManager } from './districts.js';
import { SponsorsManager } from './sponsors.js';
import { CloudSync } from './cloud.js';
import { DailyChallenge } from './daily.js';
import { GameUI } from './ui.js';

let cur = [], history = [], tries = 0, over = false, startTime = 0, timerInt = null, elapsed = '0.0';
let streak = Number(localStorage.getItem('cm_streak') || 0);
let pseudo = VIPManager.isVIP() ? (localStorage.getItem('cm_pseudo') || 'Mécène') : 'Coureur';
let customCode = [], cheatBuffer = '', aiVisible = false, isDaily = true;
let activeDuel = null, lastDuelUrl = '', deferredPrompt = null, codeLen = 4;

SecurityVault.initProtection();
DistrictsManager.startCountdown('countdownVal');
document.getElementById('streakVal').textContent = streak;
document.getElementById('pseudoVal').textContent = pseudo;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; });

function getRank(t, sec) {
  if (t <= 3 && Number(sec) < 20) return '👑 ULTRA-TRAILER ELITE';
  if (t <= 5) return '⚡ COUREUR DES 7 DISTRICTS';
  if (t <= 8) return '🏃‍♂️ FINISHER SOLIDAIRE';
  return '🥾 RANDONNEUR DU MOLÉSON';
}

function saveScore(resLabel) {
  const scores = JSON.parse(localStorage.getItem('cm_scores') || '[]');
  const now = new Date();
  scores.push({
    date: now.toLocaleDateString('fr-CH'),
    time: now.toLocaleTimeString('fr-CH', { hour: '2-digit', minute: '2-digit' }),
    pseudo, mode: activeDuel ? 'Duel' : (isDaily ? 'Defi du Jour' : 'Entrainement'),
    district: DistrictsManager.getCurrent().name,
    res: resLabel, tries, sec: elapsed
  });
  localStorage.setItem('cm_scores', JSON.stringify(scores));
  if (resLabel === 'Victoire') CloudSync.pushScore({ date: now.toLocaleDateString('fr-CH'), time: now.toLocaleTimeString('fr-CH', { hour: '2-digit', minute: '2-digit' }), pseudo, mode: activeDuel ? 'Duel' : (isDaily ? 'Defi du Jour' : 'Entrainement'), tries, sec: elapsed });
  if (resLabel === 'Victoire') {
    try {
      const cache = JSON.parse(localStorage.getItem("cm_cloud_cache") || "{}");
      const allMm = [...(cache.scores || []).filter(r => !/^(Defi_Bloc|Tetris)/.test(String(r.mode || ""))), ...scores.filter(x => x.res === "Victoire")]
        .filter(r => !String(r.mode || "").startsWith("Tetris") && !String(r.mode || "").startsWith("Defi_Bloc") && Number(r.tries) >= 1)
        .sort((a, b) => (Number(a.tries) - Number(b.tries)) || (Number(a.sec) - Number(b.sec)));
      const second = allMm[1];
      if (!second || tries < Number(second.tries) || (tries === Number(second.tries) && Number(elapsed) <= Number(second.sec))) {
        AudioFX.playTop2();
      }
    } catch {}
  }
}
function refreshAI() {
  if (!aiVisible) return;
  const { remaining, suggestions } = AISolver.analyze(history, codeLen);
  GameUI.renderAITable(remaining, suggestions, (code) => {
    if (!over) { cur = [...code]; syncInputUI(); }
  });
}

function syncInputUI() {
  document.getElementById('tryTxt').textContent = `Essai ${Math.min(tries + 1, 10)} / 10`;
  document.getElementById('goBtn').disabled = (cur.length !== codeLen || over);
  GameUI.renderPegs('curPegs', cur, codeLen);
}

function startTimer() {
  clearInterval(timerInt);
  startTime = performance.now();
  timerInt = setInterval(() => {
    if (!over) {
      elapsed = ((performance.now() - startTime) / 1000).toFixed(1);
      document.getElementById('timerVal').textContent = ViralShare.formatTime(elapsed);
    }
  }, 100);
}

function newGame(ignoreUrl = false) {
  cur = []; history = []; tries = 0; over = false; activeDuel = null; lastDuelUrl = '';
  document.getElementById('board').innerHTML = '';
  GameUI.setBanner(null);

  const qs = !ignoreUrl ? new URLSearchParams(window.location.search) : null;
  const duelData = qs?.get('d') ? ViralShare.decodeDuel(qs.get('d')) : null;
  const oldFriendCode = qs?.get('c') ? ViralShare.decodeChallenge(qs.get('c')) : null;
  const tag = document.getElementById('challengeTag');

  if (duelData && duelData.code.length === 5 && !VIPManager.isVIP()) {
    alert(`🏅 DÉFI MÉCÈNE (5 RONDS) DE ${duelData.name.toUpperCase()} !\n\nCe défi utilise le niveau Mécène (5 ronds). Fais un don libre aux associations pour débloquer les 5 ronds et relever son défi (ou joue gratuitement en 4 ronds).`);
    document.getElementById('vipModal').style.display = 'flex';
    window.history.replaceState({}, '', window.location.pathname);
    codeLen = 4;
    SecurityVault.seal(DailyChallenge.getTodayCode(4));
  } else if (duelData) {
    isDaily = false;
    activeDuel = duelData; codeLen = duelData.code.length;
    document.querySelectorAll('[data-len]').forEach(b => b.classList.toggle('mode-active', Number(b.dataset.len) === codeLen));
    SecurityVault.seal(duelData.code);
    tag.style.display = 'block';
    tag.textContent = duelData.tries > 0
      ? `⚔️ DUEL CONTRE ${duelData.name.toUpperCase()} : ${duelData.tries} essai(s) en ${duelData.time}s à battre !`
      : `⚔️ DÉFI DE ${duelData.name.toUpperCase()} — SOIS LE PLUS RAPIDE !`;
  } else if (oldFriendCode) {
    isDaily = false;
    SecurityVault.seal(oldFriendCode);
    tag.style.display = 'block';
  } else {
    tag.style.display = 'none';
    if (ignoreUrl && window.location.search) window.history.replaceState({}, '', window.location.pathname);
    SecurityVault.seal(isDaily ? DailyChallenge.getTodayCode(codeLen) : DailyChallenge.getRandomCode(codeLen));
  }

  document.getElementById('modeDailyBtn').classList.toggle('mode-active', isDaily);
  document.getElementById('modeFreeBtn').classList.toggle('mode-active', !isDaily);
  syncInputUI();
  refreshAI();
  startTimer();
}
function tap(n) {
  if (over || cur.length >= codeLen) return;
  if (navigator.vibrate) navigator.vibrate(20);
  AudioFX.playNote(n);
  cur.push(n);
  syncInputUI();
}

function delTap() {
  if (over || cur.length === 0) return;
  AudioFX.playBack();
  cur.pop();
  syncInputUI();
}

function checkRow() {
  if (cur.length !== codeLen || over) return;
  tries++;
  const rawTarget = SecurityVault.unseal();
  const target = [...rawTarget], gCopy = [...cur];
  let ok = 0, mid = 0;

  for (let i = 0; i < codeLen; i++) if (gCopy[i] === target[i]) { ok++; target[i] = null; gCopy[i] = null; }
  for (let i = 0; i < codeLen; i++) if (gCopy[i] !== null && target.includes(gCopy[i])) { mid++; target[target.indexOf(gCopy[i])] = null; }

  history.push({ guess: [...cur], ok, mid });
  GameUI.appendHistoryRow(tries, cur, ok, mid);

  if (ok === codeLen) {
    over = true; clearInterval(timerInt);
    localStorage.setItem('cm_streak', ++streak);
    document.getElementById('streakVal').textContent = streak;
    const nextSt = DistrictsManager.advance();
    AudioFX.playWin();
    if (navigator.vibrate) navigator.vibrate([50, 50, 120]);
    saveScore('Victoire');
    lastDuelUrl = ViralShare.encodeDuel(rawTarget, pseudo, tries, elapsed);

    let msg = `🎉 ${getRank(tries, elapsed)} — ${tries} essai(s) (${ViralShare.formatTime(elapsed)})<br><small style="font-weight:normal">📍 ${nextSt.tip}</small>`;
    if (activeDuel && activeDuel.tries > 0) {
      const wonDuel = tries < activeDuel.tries || (tries === activeDuel.tries && Number(elapsed) < activeDuel.time);
      const duelVerdict = wonDuel
        ? `🏆 DUEL GAGNÉ contre ${activeDuel.name} (${activeDuel.tries} essais, ${ViralShare.formatTime(activeDuel.time)}) !`
        : `🥈 Battu par ${activeDuel.name} (${activeDuel.tries} essais, ${ViralShare.formatTime(activeDuel.time)}) — Clique WhatsApp pour la revanche !`;
      msg = `${duelVerdict}<br><small style="font-weight:normal">Ton score : ${tries} essai(s) en ${ViralShare.formatTime(elapsed)}</small>`;
    }
    GameUI.setBanner('win', msg);
  } else if (tries >= 10) {
    over = true; clearInterval(timerInt);
    streak = 0; localStorage.setItem('cm_streak', 0);
    document.getElementById('streakVal').textContent = 0;
    AudioFX.playLose();
    if (navigator.vibrate) navigator.vibrate(250);
    saveScore('Defaite');
    const loseMsg = `❌ ÉCHEC — Code : [${rawTarget.join(' - ')}]`;
    SponsorsManager.triggerFlash(() => GameUI.setBanner('lose', loseMsg));
  } else {
    AudioFX.playStep(ok > 0);
    if (navigator.vibrate) navigator.vibrate(ok > 0 ? [35, 40, 35] : 70);
    GameUI.shakeApp();
  }
  cur = []; syncInputUI(); refreshAI();
}
document.getElementById('pseudoBtn').addEventListener('click', () => {
  const n = prompt('Entre ton pseudo (affiché sur tes scores et duels) :', pseudo);
  if (n && n.trim()) {
    pseudo = n.trim().slice(0, 16);
    localStorage.setItem('cm_pseudo', pseudo);
    document.getElementById('pseudoVal').textContent = pseudo;
  }
});

document.getElementById('txtBtn').addEventListener('click', () => ViralShare.exportTop30((CloudSync.getCached().scores || []).filter(r => !/^(Defi_Bloc|Tetris)/.test(String(r.mode || "")))));
document.getElementById('mecenesCsvBtn').addEventListener('click', () => ViralShare.exportMecenesTXT(CloudSync.getCached().mecenes));
document.getElementById('rulesBtn').addEventListener('click', () => document.getElementById('rulesModal').style.display = 'flex');
document.getElementById('closeRulesBtn').addEventListener('click', () => document.getElementById('rulesModal').style.display = 'none');

function updateMecenesTicker() {
  const list = JSON.parse(localStorage.getItem('cm_mecenes') || '["Christophe (FR27-1001)","Marc (FR27-1042)","Sophie (FR27-1108)","Claire (FR27-1154)","Julien (FR27-1209)"]');
  const entry = `${pseudo} (${VIPManager.getOrCreateTicket()})`;
  if (VIPManager.isVIP() && pseudo && !list.some(x => x.startsWith(pseudo + ' ('))) {
    list.unshift(entry);
    localStorage.setItem('cm_mecenes', JSON.stringify(list));
  }
  const el = document.getElementById('mecenesTicker');
  if (el) el.textContent = '🏅 Derniers Mécènes : ' + list.join(' • ') + ' — Merci pour votre soutien aux 7 districts !';
}
updateMecenesTicker();
document.getElementById('modeDailyBtn').addEventListener('click', () => { isDaily = true; newGame(true); });
document.getElementById('modeFreeBtn').addEventListener('click', () => { isDaily = false; newGame(true); });
document.querySelectorAll('[data-tap]').forEach(b => b.addEventListener('click', () => tap(Number(b.dataset.tap))));
document.getElementById('delBtn').addEventListener('click', delTap);
document.getElementById('goBtn').addEventListener('click', checkRow);
document.getElementById('newBtn').addEventListener('click', () => newGame(true));
document.getElementById('soundBtn').addEventListener('click', (e) => e.target.textContent = AudioFX.toggle() ? '🔊' : '🔇');

document.getElementById('waBtn').addEventListener('click', () => {
  const st = DistrictsManager.getCurrent();
  ViralShare.shareWhatsApp({
    tries, elapsed, streak, isWin: over && history.at(-1)?.ok === codeLen,
    history, districtLabel: st.name, isDaily, pseudo, duelUrl: lastDuelUrl
  });
});

document.getElementById('instaBtn').addEventListener('click', () => {
  try {
  const c = document.getElementById('storyCanvas'), cx = c.getContext('2d');
  cx.fillStyle = '#090d16'; cx.fillRect(0, 0, 1080, 1920);
  cx.fillStyle = '#111827'; cx.beginPath(); cx.roundRect(80, 200, 920, 1480, 48); cx.fill();
  cx.strokeStyle = '#38bdf8'; cx.lineWidth = 4; cx.stroke();
  cx.fillStyle = '#f8fafc'; cx.font = 'bold 54px sans-serif'; cx.textAlign = 'center';
  cx.fillText('🔐 DÉFI CODE 7 DISTRICTS', 540, 320);
  cx.fillStyle = '#fbbf24'; cx.font = 'bold 42px sans-serif'; cx.fillText(`👤 ${pseudo || "Coureur"}`, 540, 410);
  cx.fillStyle = '#4ade80'; cx.font = 'bold 72px sans-serif'; cx.fillText(`${tries} / 10 ESSAIS`, 540, 560);
  cx.fillStyle = '#38bdf8'; cx.font = 'bold 38px sans-serif'; cx.fillText(`⏱ Chrono : ${elapsed}s • 🔥 Série : ${streak}`, 540, 640);
  const fullUrl = lastDuelUrl || `${window.location.origin}${window.location.pathname}`;
  cx.fillStyle = '#f8fafc'; cx.font = 'bold 34px sans-serif'; cx.fillText('Peux-tu faire mieux que moi ? 👇', 540, 1490);
  cx.fillStyle = '#4ade80'; cx.font = 'bold 28px monospace'; cx.fillText(`🔗 ${fullUrl.replace(/^https?:\/\//, '').slice(0, 42)}`, 540, 1550);
  const dataUrl = c.toDataURL('image/png');
  document.getElementById('storyPreviewImg').src = dataUrl;
  document.getElementById('storyActiveLink').value = fullUrl;
  document.getElementById('downloadStoryFileBtn').href = dataUrl;
  document.getElementById('storyModal').style.display = 'flex';
  } catch (err) { alert('Erreur Story : ' + err.message); }
});
document.getElementById('copyStoryLinkBtn')?.addEventListener('click', () => { const i = document.getElementById('storyActiveLink'); i.select(); navigator.clipboard.writeText(i.value); alert('✅ Lien copié !'); });
document.getElementById('closeStoryModalBtn')?.addEventListener('click', () => document.getElementById('storyModal').style.display = 'none');

document.getElementById('friendBtn').addEventListener('click', () => {
  customCode = []; GameUI.renderPegs('customPegs', customCode);
  document.getElementById('shareUrl').value = '';
  document.getElementById('friendModal').style.display = 'flex';
});
document.getElementById('closeModalBtn').addEventListener('click', () => document.getElementById('friendModal').style.display = 'none');
document.querySelectorAll('[data-ctap]').forEach(b => b.addEventListener('click', () => {
  if (customCode.length >= 4) customCode = [];
  customCode.push(Number(b.dataset.ctap));
  GameUI.renderPegs('customPegs', customCode);
  if (customCode.length === 4) document.getElementById('shareUrl').value = ViralShare.encodeDuel(customCode, pseudo, 0, 0);
}));
document.getElementById('copyLinkBtn').addEventListener('click', () => {
  const inp = document.getElementById('shareUrl');
  if (inp.value) { inp.select(); navigator.clipboard.writeText(inp.value); alert('✅ Lien de duel copié !'); }
});

document.addEventListener('keydown', (e) => {
  if (/^[0-9]$/.test(e.key)) {
    cheatBuffer = (cheatBuffer + e.key).slice(-4);
    if (SecurityVault.verifyTrigger(cheatBuffer)) {
      aiVisible = !aiVisible;
      document.getElementById('aiPanel').style.display = aiVisible ? 'block' : 'none';
      refreshAI(); cheatBuffer = ''; return;
    }
  }
  if (['1','2','3','4'].includes(e.key)) tap(Number(e.key));
  if (e.key === 'Backspace') delTap();
  if (e.key === 'Enter') checkRow();
});

const hasVIP = VIPManager.checkActivation();
const vipBadge = document.getElementById('vipBadgeBtn');
const vipAiBtn = document.getElementById('vipAiToggleBtn');
document.getElementById('payLinkBtn').href = VIPManager.getPaymentUrl();
if (hasVIP) { const myTicket = VIPManager.getOrCreateTicket();
  vipBadge.innerHTML = `🏅 ${myTicket}`; vipBadge.style.background = 'rgba(245, 158, 11, 0.2)'; vipAiBtn.style.display = 'flex'; }
vipBadge.addEventListener('click', () => VIPManager.isVIP() ? alert('🏅 Pass Mécène actif ! Merci pour ton soutien à AEMO & SEP Fribourg.') : document.getElementById('vipModal').style.display = 'flex');
document.getElementById('closeVipBtn').addEventListener('click', () => document.getElementById('vipModal').style.display = 'none');
document.getElementById('simVipBtn').addEventListener('click', async () => {
  const btn = document.getElementById('simVipBtn');
  const val = (document.getElementById('vipCodeInput')?.value || '').trim().toUpperCase();
  if (!val) { alert('Saisis ton Code Mécène personnel (ex: FR27-XXXX).'); return; }
  const n = prompt('🏅 Entre ton pseudo officiel (affiché dans le Top 30 et le bandeau) :', '');
  if (!n || !n.trim() || n.trim().toLowerCase() === 'coureur') {
    alert('Un pseudo officiel personnalisé est requis pour activer ton Pass Mécène.');
    return;
  }
  btn.disabled = true;
  btn.textContent = '⏳...';
  const res = await VIPManager.verifyAndUnlock(val, n.trim());
  btn.disabled = false;
  btn.textContent = '🔑 Activer';
  if (res.ok) {
    alert(`🏅 Pass Mécène activé !
Ton code de suivi personnel : ${res.ticket}
Merci pour ton soutien à AEMO & SEP Fribourg !`);
    window.location.reload();
  } else {
    alert(`❌ ${res.error}`);
  }
});
vipAiBtn.addEventListener('click', () => { aiVisible = !aiVisible; document.getElementById('aiPanel').style.display = aiVisible ? 'block' : 'none'; refreshAI(); });

document.querySelectorAll('[data-len]').forEach(btn => btn.addEventListener('click', () => {
  const n = Number(btn.dataset.len);
  if (n === 5 && !VIPManager.isVIP()) {
    alert('🏅 Le niveau 5 ronds est réservé aux Mécènes !\nClique sur "Simuler le retour après don (?vip=1)" dans la fenêtre suivante pour le tester gratuitement.');
    document.getElementById('vipModal').style.display = 'flex';
    return;
  }
  codeLen = n;
  document.querySelectorAll('[data-len]').forEach(b => b.classList.toggle('mode-active', Number(b.dataset.len) === codeLen));
  newGame(true);
}));

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
document.getElementById('micBtn').addEventListener('click', () => {
  if (!SpeechRec) { alert('🎤 La reconnaissance vocale n\'est pas supportée sur ce navigateur (utilise Chrome ou Safari récent).'); return; }
  const rec = new SpeechRec();
  rec.lang = 'fr-CH';
  rec.interimResults = false;
  const micBtn = document.getElementById('micBtn');
  micBtn.textContent = '🔴 Écoute...';
  rec.onresult = (ev) => {
    const raw = ev.results[0][0].transcript.toLowerCase();
    const mapWords = { 'un': '1', 'une': '1', 'deux': '2', 'trois': '3', 'quatre': '4' };
    let cleaned = raw;
    Object.entries(mapWords).forEach(([w, d]) => { cleaned = cleaned.replaceAll(w, d); });
    const digits = cleaned.replace(/[^1-4]/g, '').split('').map(Number).slice(0, codeLen);
    if (digits.length > 0) {
      cur = [];
      digits.forEach(d => tap(d));
      if (digits.length === codeLen) {
        setTimeout(() => checkRow(), 400);
      }
    } else {
      alert(`🎤 Entendu "${raw}" — dis uniquement les chiffres entre 1 et 4 (ex: 2 3 1 4).`);
    }
  };
  rec.onerror = () => { micBtn.textContent = '🎤 Voix'; };
  rec.onend = () => { micBtn.textContent = '🎤 Voix'; };
  rec.start();
});

document.getElementById('streakBtn')?.addEventListener('click', () => {
  alert(`🔥 SÉRIE EN COURS : ${streak} victoire(s) d'affilée !\n\n• Chaque partie gagnée ajoute +1 flamme.\n• Si tu dépasses les 10 essais sans trouver le code, la série retombe à 0.`);
});
const spTicker = document.getElementById('mecenesTicker');
if (spTicker) spTicker.textContent = SponsorsManager.getTickerText();

let jpgTaps = 0, jpgTimer = null;
document.getElementById('jpgSecretLogo')?.addEventListener('click', () => {
  jpgTaps++;
  clearTimeout(jpgTimer);
  jpgTimer = setTimeout(() => { jpgTaps = 0; }, 1000);
  if (jpgTaps >= 3) {
    jpgTaps = 0;
    const code = prompt('🔐 Accès Créateur :');
    if (code && SecurityVault.verifyTrigger(code.trim())) { VIPManager.unlockTempCreator();
      aiVisible = !aiVisible;
      document.getElementById('aiPanel').style.display = aiVisible ? 'block' : 'none';
      refreshAI();
    }
  }
});


CloudSync.pull().then(data => {
  const countEl = document.getElementById('mecenesCount');
  if (countEl) countEl.textContent = data.mecenes.length;
  if (VIPManager.isVIP() && pseudo) {
    const t = VIPManager.getOrCreateTicket();
    if (!data.mecenes.some(m => m.ticket === t)) {
      CloudSync.pushMecene(pseudo, t);
      if (countEl) countEl.textContent = data.mecenes.length + 1;
    }
  }
});

newGame(false);

document.getElementById('switchTetrisLink').href = VIPManager.buildSyncUrl('https://jpg09.' + 'github.io/tetris-fribourg-7districts/');

initGamepad({
  left: () => document.getElementById("delBtn")?.click(),
  right: () => { const c = document.querySelector(".color-btn"); if (c) c.click(); },
  actionA: () => document.getElementById("goBtn")?.click(),
  start: () => document.getElementById("newBtn")?.click()
});
