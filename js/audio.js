export const AudioFX = (() => {
  let enabled = true;
  let ctx = null;
  const NOTES = { 1: 261.63, 2: 329.63, 3: 392.00, 4: 523.25 };

  function beep(freq, dur = 0.12, type = 'triangle') {
    if (!enabled) return;
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  }

  return {
    playNote: (n) => beep(NOTES[n], 0.1),
    playBack: () => beep(180, 0.08, 'sine'),
    playStep: (hasHit) => beep(hasHit ? 440 : 220, 0.12),
    playWin: () => [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => setTimeout(() => beep(f, 0.15), i * 90)),
    playLose: () => beep(140, 0.35, 'sawtooth'),
    playTop2: () => {
      if (!enabled) return;
      const a = new Audio('assets/top2.mp3');
      a.volume = 0.8;
      a.play().catch(e => console.warn("Audio top2 bloqué:", e));
    },
    toggle: () => { enabled = !enabled; return enabled; }
  };
})();
