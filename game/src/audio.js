// REEF RIDER — synthesized sound, no audio files.
// WebAudio oscillators only; nothing is fetched, nothing is copied.
// Silent until the first user gesture (browser policy).

let ctx = null;
function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const a = ac();
  if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, a.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(gain || 0.08, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g); g.connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}

export const sfx = {
  eat() { tone(880, 0.09, 'sine', 0.06, 1320); },
  pearl() { tone(1046, 0.12, 'triangle', 0.08, 1568); },
  dash() { tone(300, 0.22, 'sawtooth', 0.05, 900); },
  hurt() { tone(180, 0.3, 'square', 0.07, 70); },
  plant() { tone(520, 0.16, 'sine', 0.06, 780); },
  wave() { tone(523, 0.12, 'triangle', 0.07); setTimeout(() => tone(659, 0.12, 'triangle', 0.07), 120); setTimeout(() => tone(784, 0.2, 'triangle', 0.07), 240); },
  over() { tone(392, 0.4, 'triangle', 0.08, 196); },
};
