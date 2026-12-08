// Welding minigame: stop the arc inside the green zone.
import { sfx } from './audio.js';
import { showScreen, closeScreen } from './ui.js';
import { G } from './state.js';

export function weldGame({ rounds = 3, title = 'Weld the bracket', rival = null, done = 0 } = {}) {
  return new Promise((resolve) => {
    const scores = [];
    let round = 0;
    const s = showScreen(`
      <div class="weld">
        <h2>${title}</h2>
        <p class="muted" id="w-sub"></p>
        <div class="w-bar"><div class="w-zone" id="w-zone"></div><div class="w-mark" id="w-mark"></div></div>
        <div class="w-sparks" id="w-sparks"></div>
        <p id="w-res">Press <b>E</b>, <b>Space</b> or click to weld when the marker is in the green.</p>
        ${rival ? '<div class="w-vs"><div><small>Connor</small><b id="w-me">0</b></div><div><small>Eli</small><b id="w-eli">—</b></div></div>' : ''}
      </div>`, 'weld', 'weld-bg');
    const zone = s.querySelector('#w-zone'), mark = s.querySelector('#w-mark'), res = s.querySelector('#w-res'), sub = s.querySelector('#w-sub');
    let zc = 50, zw = 18, pos = 0, dir = 1, speed = 70, waiting = false, raf = 0, last = performance.now();

    function setup() {
      zw = Math.max(8, 20 - G.rage / 12);
      zc = 20 + Math.random() * 60;
      speed = 65 + round * 12 + G.rage * 0.4;
      zone.style.left = (zc - zw / 2) + '%';
      zone.style.width = zw + '%';
      sub.textContent = `Bead ${round + 1} of ${rounds}` + (done ? ` · ${done} done today` : '');
      waiting = false;
    }
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!waiting) {
        pos += dir * speed * dt;
        if (pos > 100) { pos = 100; dir = -1; } if (pos < 0) { pos = 0; dir = 1; }
        mark.style.left = pos + '%';
      }
      raf = requestAnimationFrame(loop);
    }
    function hit() {
      if (waiting) return;
      waiting = true;
      sfx.weld();
      const d = Math.abs(pos - zc);
      const sc = Math.max(0, Math.round(100 - Math.max(0, d - zw / 2) * 4 - d * 0.6));
      scores.push(sc);
      res.innerHTML = sc >= 85 ? `<b class="good">Clean bead! ${sc}</b>` : sc >= 55 ? `<b>Decent. ${sc}</b>` : `<b class="bad">That's a booger weld. ${sc}</b>`;
      const sp = s.querySelector('#w-sparks');
      sp.innerHTML = Array.from({ length: 14 }, () => `<i style="left:${pos}%;--dx:${(Math.random() - 0.5) * 160}px;--dy:${-Math.random() * 90}px"></i>`).join('');
      if (rival) {
        s.querySelector('#w-me').textContent = Math.round(scores.reduce((a, b) => a + b, 0));
        s.querySelector('#w-eli').textContent = Math.round(scores.reduce((a, b) => a + b, 0) + 1 + round * 7) + (round === rounds - 1 ? ' (did not weld)' : '');
      }
      round++;
      setTimeout(() => {
        if (round >= rounds) { cleanup(); resolve({ scores, avg: scores.reduce((a, b) => a + b, 0) / scores.length }); }
        else { res.textContent = 'Next bead...'; setup(); }
      }, 900);
    }
    const key = (e) => { if (['KeyE', 'Space', 'Enter'].includes(e.code) && !e.repeat) { e.preventDefault(); hit(); } };
    const click = () => hit();
    function cleanup() { cancelAnimationFrame(raf); window.removeEventListener('keydown', key); s.removeEventListener('pointerdown', click); closeScreen(); }
    setup();
    raf = requestAnimationFrame(loop);
    setTimeout(() => { window.addEventListener('keydown', key); s.addEventListener('pointerdown', click); }, 250);
  });
}
