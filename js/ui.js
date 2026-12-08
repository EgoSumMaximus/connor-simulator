// HUD, toasts, menus and full-screen moments.
import { G, settings, saveSettings, rageBand, hasSave, meta } from './state.js';
import { QUESTS, ACH, ITEMS, CHAPTERS } from './data.js';
import { sfx } from './audio.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let handlers = {};
let screenOpen = false;
let screenKind = '';

export function initUI(h) {
  handlers = h;
  window.addEventListener('keydown', (e) => {
    if (!screenOpen) return;
    const btns = [...document.querySelectorAll('#screen button:not([disabled]), #screen input, #screen select')];
    if (!btns.length) return;
    const i = btns.indexOf(document.activeElement);
    if (['ArrowDown', 'KeyS'].includes(e.code) && document.activeElement?.tagName !== 'SELECT') { e.preventDefault(); btns[(i + 1) % btns.length].focus(); sfx.blip(); }
    if (['ArrowUp', 'KeyW'].includes(e.code) && document.activeElement?.tagName !== 'SELECT') { e.preventDefault(); btns[(i - 1 + btns.length) % btns.length].focus(); sfx.blip(); }
    if (e.code === 'KeyE' && document.activeElement?.tagName === 'BUTTON') { e.preventDefault(); document.activeElement.click(); }
  });
}

export const isScreenOpen = () => screenOpen;
export const screenType = () => screenKind;

export function showScreen(html, kind = 'menu', cls = '') {
  const s = $('#screen');
  s.className = cls;
  s.innerHTML = html;
  s.hidden = false;
  screenOpen = true;
  screenKind = kind;
  const first = s.querySelector('button:not([disabled])');
  if (first) setTimeout(() => first.focus({ preventScroll: true }), 30);
  return s;
}
export function closeScreen() {
  const s = $('#screen');
  s.hidden = true; s.innerHTML = ''; s.className = '';
  screenOpen = false; screenKind = '';
}

// ------------------------------------------------------------ HUD
export function setHudVisible(v) { $('#hud').hidden = !v; }

export function updateHud(mapName) {
  const ch = CHAPTERS[G.chapter];
  $('#chap').textContent = `${ch.sub}: ${ch.title}${G.connorMode ? '  •  CONNOR MODE' : ''}`;
  if (mapName) $('#loc').textContent = mapName;
  const r = Math.round(G.rage);
  $('#rage-fill').style.width = r + '%';
  $('#rage-pct').textContent = r + '%';
  $('#rage-label').textContent = rageBand();
  $('#hud .rage').dataset.lvl = r >= 95 ? 6 : r >= 80 ? 5 : r >= 65 ? 4 : r >= 45 ? 3 : r >= 25 ? 2 : r >= 10 ? 1 : 0;
  const showEli = G.chapter >= 3 || G.connorMode;
  $('#eli-score').hidden = !showEli;
  if (showEli) {
    $('#eli-me').textContent = G.me.toLocaleString();
    $('#eli-him').textContent = G.eli >= 1e6 ? '∞' : G.eli.toLocaleString();
  }
  const act = G.questOrder.filter((q) => G.quests[q] === 'active');
  $('#quests').innerHTML = act.length
    ? `<h4>Objectives</h4>` + act.slice(-4).map((q) => `<div class="q"><b>${esc(QUESTS[q].title)}</b><span>${esc(questDesc(q))}</span></div>`).join('')
    : '';
}

export function questDesc(q) {
  const d = QUESTS[q];
  return (G.chapter >= 5 && d.desc5) ? d.desc5 : d.desc;
}

// ------------------------------------------------------------ TOASTS
export function toast(text, kind = 'info', sub = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = `<b>${esc(text)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}`;
  $('#toasts').appendChild(el);
  setTimeout(() => el.classList.add('out'), kind === 'ach' ? 4200 : 3000);
  setTimeout(() => el.remove(), kind === 'ach' ? 4800 : 3600);
}

// ------------------------------------------------------------ FADE
export function fade(on, ms = 350) {
  const f = $('#fade');
  f.style.transition = `opacity ${ms}ms`;
  f.style.opacity = on ? 1 : 0;
  return new Promise((r) => setTimeout(r, ms));
}

// ------------------------------------------------------------ MENUS
export function mainMenu() {
  const cont = hasSave();
  showScreen(`
    <div class="title-screen">
      <div class="logo"><small>The Ultimate Life Simulator</small><h1>CONNOR<br>SIMULATOR</h1><p>An ordinary day in southeastern Indiana.</p></div>
      <div class="menu">
        ${cont ? '<button data-a="continue">Continue</button>' : ''}
        <button data-a="new">New Game</button>
        ${meta.beaten ? '<button data-a="connor" class="danger">Connor Mode: Even Less Fair</button>' : ''}
        <button data-a="settings">Settings</button>
        <button data-a="credits">Credits</button>
      </div>
      <div class="foot">WASD move · E interact · F truck · Shift sprint · Space jump · Esc menu</div>
    </div>`, 'title', 'title');
  bind({
    continue: () => handlers.continueGame(),
    new: () => {
      if (hasSave()) confirmBox('Start a new game? Your current save will be replaced.', () => handlers.newGame(false), mainMenu);
      else handlers.newGame(false);
    },
    connor: () => handlers.newGame(true),
    settings: () => settingsMenu(mainMenu),
    credits: () => creditsRoll(false).then(mainMenu),
  });
}

export function confirmBox(msg, yes, no) {
  showScreen(`<div class="panel small"><p>${esc(msg)}</p><div class="row"><button data-a="y">Yes</button><button data-a="n">No</button></div></div>`, 'confirm');
  bind({ y: yes, n: no });
}

export function pauseMenu() {
  showScreen(`
    <div class="panel"><h2>Paused</h2>
      <div class="menu">
        <button data-a="resume">Resume</button>
        <button data-a="journal">Journal (J)</button>
        <button data-a="inv">Inventory (I)</button>
        <button data-a="settings">Settings</button>
        <button data-a="save">Save Game</button>
        <button data-a="restart">Restart Chapter</button>
        <button data-a="quit">Quit to Main Menu</button>
      </div>
      <p class="muted">Playtime ${fmtTime(G.playtime)} · Rage ${Math.round(G.rage)}%</p>
    </div>`, 'pause');
  bind({
    resume: closeScreen,
    journal: () => journal(pauseMenu),
    inv: () => inventory(pauseMenu),
    settings: () => settingsMenu(pauseMenu),
    save: () => { handlers.save(); toast('Game saved', 'info'); closeScreen(); },
    restart: () => confirmBox('Restart this chapter from the beginning?', () => { closeScreen(); handlers.restartChapter(); }, pauseMenu),
    quit: () => confirmBox('Quit to the main menu? Progress saves automatically at each chapter and area change.', () => { handlers.save(); handlers.quit(); }, pauseMenu),
  });
}

export function settingsMenu(back) {
  showScreen(`
    <div class="panel"><h2>Settings</h2>
      <label class="set">Volume <input type="range" id="s-vol" min="0" max="1" step="0.05" value="${settings.vol}"></label>
      <label class="set">Text speed
        <select id="s-text">${['slow', 'normal', 'fast', 'instant'].map((s) => `<option ${settings.text === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label class="set">Screen effects (shake, glitches) <input type="checkbox" id="s-fx" ${settings.fx ? 'checked' : ''}></label>
      <label class="set">Touch controls
        <select id="s-touch">${['auto', 'on', 'off'].map((s) => `<option ${settings.touch === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label class="set">Fairness <select disabled><option>Off (locked by developers)</option></select></label>
      <div class="menu"><button data-a="back">Back</button></div>
    </div>`, 'settings');
  const s = $('#screen');
  s.querySelector('#s-vol').oninput = (e) => { settings.vol = +e.target.value; saveSettings(); sfx.blip(); };
  s.querySelector('#s-text').onchange = (e) => { settings.text = e.target.value; saveSettings(); };
  s.querySelector('#s-fx').onchange = (e) => { settings.fx = e.target.checked; saveSettings(); };
  s.querySelector('#s-touch').onchange = (e) => { settings.touch = e.target.value; saveSettings(); handlers.touchChanged && handlers.touchChanged(); };
  bind({ back });
}

export function journal(back) {
  const rows = (st) => G.questOrder.filter((q) => G.quests[q] === st);
  const q = (id, st) => `<div class="jq ${st}"><b>${esc(QUESTS[id].title)}</b><span>${esc(st === 'failed' ? QUESTS[id].fail || 'Failed.' : st === 'done' ? (QUESTS[id].done || 'Done.') : questDesc(id))}</span></div>`;
  const achs = Object.entries(ACH).map(([id, a]) => G.ach[id]
    ? `<div class="ach got"><b>🏆 ${esc(a.title)}</b><span>${esc(a.desc)}</span></div>`
    : `<div class="ach"><b>🔒 ???</b><span>Locked</span></div>`).join('');
  const got = Object.keys(G.ach).length;
  showScreen(`
    <div class="panel wide"><h2>Journal</h2>
      <div class="cols">
        <div><h3>Active</h3>${rows('active').map((i) => q(i, 'active')).join('') || '<p class="muted">Nothing right now.</p>'}
          <h3>Completed</h3>${rows('done').reverse().map((i) => q(i, 'done')).join('') || '<p class="muted">None yet.</p>'}
          ${rows('failed').length ? `<h3>Failed</h3>${rows('failed').map((i) => q(i, 'failed')).join('')}` : ''}</div>
        <div><h3>Achievements ${got}/${Object.keys(ACH).length}</h3><div class="achs">${achs}</div></div>
      </div>
      <div class="menu"><button data-a="back">Back</button></div>
    </div>`, 'journal');
  bind({ back: back || closeScreen });
}

export function inventory(back) {
  const items = G.inv.map((id) => ITEMS[id]).filter(Boolean);
  showScreen(`
    <div class="panel"><h2>Inventory</h2>
      <div class="inv">${items.length ? items.map((it) => `<div class="item"><i>${it.icon}</i><div><b>${esc(it.name)}</b><span>${esc(it.desc)}</span></div></div>`).join('') : '<p class="muted">Your pockets are empty. Even your keys are gone.</p>'}</div>
      <div class="menu"><button data-a="back">Back</button></div>
    </div>`, 'inventory');
  bind({ back: back || closeScreen });
}

// ------------------------------------------------------------ BIG MOMENTS
export function chapterCard(n, extra = '') {
  const c = CHAPTERS[n];
  sfx.ach();
  showScreen(`<div class="chapter-card"><small>${c.sub}</small><h1>${esc(c.title)}</h1>${extra ? `<p>${esc(extra)}</p>` : ''}<button data-a="go">Continue</button></div>`, 'card', 'card');
  return new Promise((r) => bind({ go: () => { closeScreen(); r(); } }));
}

export function endOfDay(title, lines) {
  showScreen(`<div class="panel day"><h2>${esc(title)}</h2>${lines.map((l) => `<p>${esc(l)}</p>`).join('')}<div class="menu"><button data-a="go">Next</button></div></div>`, 'card');
  return new Promise((r) => bind({ go: () => { closeScreen(); r(); } }));
}

export function patchNotes() {
  sfx.glitch();
  showScreen(`
    <div class="patch">
      <div class="stamp">CONFIDENTIAL</div>
      <h2>CONNOR BALANCE PATCH 1.0</h2>
      <p class="muted">Deployed silently overnight. Do not show Connor.</p>
      <ul>
        <li>Reduced Connor's luck by 73%.</li>
        <li>Increased Michael's ability to annoy Connor.</li>
        <li>Fixed a bug where Connor occasionally enjoyed himself.</li>
        <li>Eli's success rate increased to 100%.</li>
        <li>Removed several convenient parking spaces.</li>
        <li>Connor's complaints are now automatically ignored.</li>
      </ul>
      <p class="muted">Known issues: Connor is reading this.</p>
      <button data-a="ok">Close (this changes nothing)</button>
    </div>`, 'card', 'patch-bg');
  return new Promise((r) => bind({ ok: () => { closeScreen(); r(); } }));
}

export function bigReveal(text, sub = '') {
  showScreen(`<div class="reveal"><div class="paper"><h1>${esc(text)}</h1></div>${sub ? `<p>${esc(sub)}</p>` : ''}<button data-a="ok">...</button></div>`, 'card', 'reveal-bg');
  return new Promise((r) => bind({ ok: () => { closeScreen(); r(); } }));
}

export function creditsRoll(ending) {
  const lines = [
    ['CONNOR SIMULATOR', ''],
    ['Directed by', 'Eli'], ['Written by', 'Eli'], ['Produced by', 'Eli Holdings (formerly everything)'],
    ['Redneck Engineering', 'Michael Ramsey'], ['Lead Antagonist', 'Every traffic light in Indiana'],
    ['The Lizard', 'Himself'], ['Mom, Dad & Levi', 'Played by Mom, Dad & Levi'],
    ['Corn', 'Approximately 4 billion stalks'], ['Hallway', 'Still going'],
    ['Quality Assurance', 'Nobody. Clearly.'], ['Luck Balancing', '-73%'],
    ['Special Thanks', 'Connor, for being a good sport'], ['No welders were harmed', 'Several were inconvenienced'],
    ['', 'Thanks for playing. Bet.'],
  ];
  showScreen(`<div class="credits"><div class="roll">${lines.map(([a, b]) => `<div class="cr"><small>${esc(a)}</small><b>${esc(b)}</b></div>`).join('')}</div><button data-a="skip" class="skip">${ending ? 'Continue' : 'Back'}</button></div>`, 'card', 'credits-bg');
  return new Promise((r) => {
    const t = setTimeout(() => { closeScreen(); r(); }, 26000);
    bind({ skip: () => { clearTimeout(t); closeScreen(); r(); } });
  });
}

export function postGame() {
  sfx.ach();
  showScreen(`
    <div class="postgame">
      <h1>POST-GAME CONTENT UNLOCKED:<br><span>47 NEW QUESTS</span></h1>
      <p>Your stats: Rage ${Math.round(G.rage)}% · Eli score ${G.eli >= 1e6 ? '∞' : G.eli.toLocaleString()} vs your ${G.me.toLocaleString()} · ${Object.keys(G.ach).length} achievements · ${fmtTime(G.playtime)}</p>
      <div class="menu">
        <button data-a="connor" class="danger">CONNOR MODE: EVEN LESS FAIR</button>
        <button data-a="menu">Main Menu</button>
      </div>
    </div>`, 'card', 'post-bg');
  return new Promise((r) => bind({ connor: () => r('connor'), menu: () => r('menu') }));
}

function bind(map) {
  for (const b of document.querySelectorAll('#screen [data-a]')) {
    const f = map[b.dataset.a];
    if (f) b.addEventListener('click', () => { sfx.select(); f(); });
  }
}

export function fmtTime(s) {
  s = Math.floor(s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
}
