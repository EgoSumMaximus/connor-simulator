// Tiny synthesized sound effects (no audio files needed).
import { settings } from './state.js';

let ac = null;
function ctx() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function tone(freq, dur = 0.08, type = 'square', vol = 0.12, slide = 0) {
  const a = ctx();
  if (!a || settings.vol <= 0) return;
  try {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, a.currentTime);
    if (slide) o.frequency.linearRampToValueAtTime(freq + slide, a.currentTime + dur);
    g.gain.setValueAtTime(vol * settings.vol, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + dur + 0.02);
  } catch (e) { /* ignore */ }
}

function noise(dur = 0.2, vol = 0.08) {
  const a = ctx();
  if (!a || settings.vol <= 0) return;
  try {
    const n = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, n, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource();
    const g = a.createGain();
    const f = a.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1800;
    s.buffer = buf;
    g.gain.value = vol * settings.vol;
    s.connect(f).connect(g).connect(a.destination);
    s.start();
  } catch (e) { /* ignore */ }
}

const later = (fn, ms) => setTimeout(fn, ms);

export const sfx = {
  unlock: () => ctx(),
  blip: () => tone(480 + Math.random() * 120, 0.03, 'square', 0.04),
  select: () => tone(700, 0.05, 'triangle', 0.1),
  quest: () => { tone(660, 0.1, 'triangle', 0.14); later(() => tone(990, 0.16, 'triangle', 0.14), 100); },
  fail: () => { tone(330, 0.15, 'sawtooth', 0.1); later(() => tone(220, 0.25, 'sawtooth', 0.1), 140); },
  ach: () => [523, 659, 784, 1046].forEach((f, i) => later(() => tone(f, 0.12, 'triangle', 0.16), i * 85)),
  rage: () => tone(130, 0.22, 'sawtooth', 0.09, -40),
  weld: () => noise(0.25, 0.12),
  door: () => tone(180, 0.09, 'sine', 0.12, 60),
  pickup: () => { tone(880, 0.06, 'square', 0.08); later(() => tone(1320, 0.08, 'square', 0.08), 60); },
  horn: () => { tone(330, 0.3, 'square', 0.1); tone(415, 0.3, 'square', 0.08); },
  engine: () => tone(70, 0.12, 'sawtooth', 0.05),
  glitch: () => { for (let i = 0; i < 6; i++) later(() => tone(100 + Math.random() * 1500, 0.04, 'square', 0.06), i * 35); },
  boom: () => { noise(0.6, 0.2); tone(60, 0.6, 'sine', 0.2, -30); },
  jump: () => tone(300, 0.1, 'triangle', 0.08, 300),
};
