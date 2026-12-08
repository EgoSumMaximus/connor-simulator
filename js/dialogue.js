// Dialogue box with typewriter text and choices.
import { CHARS } from './data.js';
import { settings } from './state.js';
import { sfx } from './audio.js';

const box = () => document.getElementById('dlg');
let busy = false;
export const isTalking = () => busy;

const SPEED = { slow: 38, normal: 20, fast: 8, instant: 0 };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function setSpeaker(who, opt) {
  const el = box();
  const c = CHARS[who] || { name: who, color: '#ccc' };
  const name = opt.name ?? c.name;
  el.querySelector('.dlg-name').textContent = name;
  el.querySelector('.dlg-name').style.display = name ? '' : 'none';
  el.style.setProperty('--who', c.color);
  el.classList.toggle('narr', who === 'narrator');
  el.classList.toggle('sys', who === 'sys' || who === 'dev');
  el.classList.toggle('glitch', !!opt.glitch);
}

// Advance keys handled locally so dialogue never fights the game loop.
function waitAdvance(onSkipTyping) {
  return new Promise((resolve) => {
    const el = box();
    const done = () => { window.removeEventListener('keydown', key); el.removeEventListener('pointerdown', click); resolve(); };
    const key = (e) => {
      if (e.repeat) return;
      if (['KeyE', 'Space', 'Enter', 'NumpadEnter'].includes(e.code)) { e.preventDefault(); if (!onSkipTyping()) done(); }
    };
    const click = (e) => { if (e.target.closest('button')) return; if (!onSkipTyping()) done(); };
    setTimeout(() => { window.addEventListener('keydown', key); el.addEventListener('pointerdown', click); }, 60);
  });
}

export async function say(who, text, opt = {}) {
  busy = true;
  const el = box();
  el.hidden = false;
  setSpeaker(who, opt);
  el.querySelector('.dlg-choices').innerHTML = '';
  const tx = el.querySelector('.dlg-text');
  const more = el.querySelector('.dlg-more');
  more.style.visibility = 'hidden';
  const speed = SPEED[settings.text] ?? 20;
  let typing = speed > 0;
  let shown = 0;
  tx.textContent = '';
  const full = String(text);
  if (!typing) { tx.textContent = full; more.style.visibility = 'visible'; }
  let timer = null;
  if (typing) {
    timer = setInterval(() => {
      shown = Math.min(full.length, shown + 1);
      tx.textContent = full.slice(0, shown);
      if (shown % 2 === 0 && full[shown - 1] !== ' ') sfx.blip();
      if (shown >= full.length) { clearInterval(timer); typing = false; more.style.visibility = 'visible'; }
    }, speed);
  }
  await waitAdvance(() => {
    if (typing) { clearInterval(timer); typing = false; tx.textContent = full; more.style.visibility = 'visible'; return true; }
    return false;
  });
  if (!opt.keep) { el.hidden = true; busy = false; }
}

// Returns index of the chosen option.
export function choose(options, who = 'connor', prompt = '') {
  busy = true;
  const el = box();
  el.hidden = false;
  setSpeaker(who, {});
  el.querySelector('.dlg-text').textContent = prompt || '';
  el.querySelector('.dlg-more').style.visibility = 'hidden';
  const wrap = el.querySelector('.dlg-choices');
  wrap.innerHTML = options.map((o, i) => `<button data-i="${i}"><span>${i + 1}</span>${esc(o)}</button>`).join('');
  const btns = [...wrap.querySelectorAll('button')];
  let sel = 0;
  const mark = () => btns.forEach((b, i) => b.classList.toggle('sel', i === sel));
  mark();
  return new Promise((resolve) => {
    const finish = (i) => {
      window.removeEventListener('keydown', key);
      sfx.select();
      wrap.innerHTML = '';
      el.hidden = true;
      busy = false;
      resolve(i);
    };
    const key = (e) => {
      if (e.repeat) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= options.length) { e.preventDefault(); return finish(n - 1); }
      if (['ArrowDown', 'KeyS'].includes(e.code)) { sel = (sel + 1) % btns.length; mark(); sfx.blip(); e.preventDefault(); }
      if (['ArrowUp', 'KeyW'].includes(e.code)) { sel = (sel - 1 + btns.length) % btns.length; mark(); sfx.blip(); e.preventDefault(); }
      if (['KeyE', 'Space', 'Enter', 'NumpadEnter'].includes(e.code)) { e.preventDefault(); finish(sel); }
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => finish(i));
      b.addEventListener('pointerenter', () => { sel = i; mark(); });
    });
    setTimeout(() => window.addEventListener('keydown', key), 80);
  });
}

export function hideDialogue() { box().hidden = true; busy = false; }
