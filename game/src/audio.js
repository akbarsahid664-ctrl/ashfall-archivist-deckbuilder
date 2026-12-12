// Synthesized WebAudio: soft paper, fire and bell tones. No audio files.
let ctx = null;
let muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.15, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const o = ac.createOscillator(); const g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination);
  o.start(); o.stop(ac.currentTime + dur + 0.02);
}
function noise(dur = 0.12, gain = 0.05, freq = 1200) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}
export const sfx = {
  card: () => noise(0.09, 0.06, 1800),
  attack: () => { noise(0.14, 0.09, 700); tone(160, 0.14, 'triangle', 0.07, -70); },
  block: () => tone(320, 0.12, 'triangle', 0.06, 60),
  fire: () => { noise(0.3, 0.07, 500); tone(220, 0.25, 'sawtooth', 0.025, 120); },
  hurt: () => tone(140, 0.2, 'square', 0.05, -50),
  coin: () => { tone(880, 0.09, 'sine', 0.05); setTimeout(() => tone(1320, 0.14, 'sine', 0.05), 70); },
  pick: () => tone(520, 0.12, 'sine', 0.06, 180),
  turn: () => tone(392, 0.14, 'sine', 0.05),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.07), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.07), i * 170)),
  bell: () => tone(784, 0.7, 'sine', 0.06, -8),
};
