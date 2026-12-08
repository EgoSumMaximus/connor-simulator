// Story toolkit: the verbs every chapter script uses.
import { G, num, inc, settings } from './state.js';
import { QUESTS, ACH, ITEMS } from './data.js';
import { say as rawSay, choose as rawChoose } from './dialogue.js';
import * as ui from './ui.js';
import { sfx } from './audio.js';
import { world, loadMap, faceNpcToPlayer } from './world.js';
import { weldGame } from './weld.js';

let api = null;
export function setApi(a) { api = a; }
export const getApi = () => api;

// ---------- talking ----------
export async function say(who, text, opt) {
  if (who === 'connor' && /\bbet\b/i.test(text)) {
    if (inc('betCount') >= 10) ach('bet');
  }
  await rawSay(who, text, opt);
}
export const C = (t, o) => say('connor', t, o);
export const N = (t, o) => say('narrator', t, o);
export const choose = (opts, who, prompt) => rawChoose(opts, who, prompt);
export async function ask(prompt, opts, who = 'connor') {
  return rawChoose(opts, who, prompt);
}

// ---------- meters ----------
const CEIL = { 1: 10, 2: 25, 3: 45, 4: 65, 5: 80, 6: 95, 7: 100 };
export const FLOOR = { 1: 0, 2: 10, 3: 25, 4: 45, 5: 65, 6: 80, 7: 95 };

export function rage(n, why) {
  const cap = G.connorMode ? 100 : CEIL[G.chapter];
  const before = G.rage;
  G.rage = Math.max(0, Math.min(cap, G.rage + n * (G.connorMode ? 1.5 : 1)));
  const got = Math.round((G.rage - before) * 10) / 10;
  if (got > 0) {
    ui.toast(`+${Math.round(got)} Rage`, 'rage', why);
    sfx.rage();
    if (settings.fx) world.shake = Math.min(8, 2 + n);
  } else if (n > 0 && why) {
    ui.toast('Rage maxed for now', 'rage', why);
  }
  ui.updateHud();
}
export function eliUp(n, why) {
  G.eli += Math.round(n * (G.connorMode ? 2 : 1));
  ui.toast(`Eli +${n >= 1e6 ? '∞' : n.toLocaleString()}`, 'eli', why);
  ui.updateHud();
}
export function meUp(n, why) {
  G.me += n;
  if (why) ui.toast(`Connor +${n}`, 'info', why);
  ui.updateHud();
}

// ---------- quests / achievements / items ----------
export function quest(id) {
  if (G.quests[id]) return;
  G.quests[id] = 'active';
  G.questOrder.push(id);
  ui.toast('New objective', 'quest', QUESTS[id].title);
  sfx.select();
  ui.updateHud();
}
export function done(id) {
  if (G.quests[id] === 'done') return;
  if (!G.quests[id]) G.questOrder.push(id);
  G.quests[id] = 'done';
  sfx.quest();
  ui.toast(`✔ ${QUESTS[id].title}`, 'quest', QUESTS[id].done);
  ui.updateHud();
}
export function fail(id) {
  if (!G.quests[id]) G.questOrder.push(id);
  G.quests[id] = 'failed';
  sfx.fail();
  ui.toast(`✘ ${QUESTS[id].title}`, 'fail', QUESTS[id].fail || 'Failed.');
  ui.updateHud();
}
export const active = (id) => G.quests[id] === 'active';
export const isDone = (id) => G.quests[id] === 'done';

export function ach(id) {
  if (G.ach[id]) return;
  G.ach[id] = true;
  sfx.ach();
  ui.toast(`🏆 ${ACH[id].title}`, 'ach', ACH[id].desc);
}
export function give(id) {
  if (G.inv.includes(id)) return;
  G.inv.push(id);
  sfx.pickup();
  ui.toast(`Got: ${ITEMS[id].icon} ${ITEMS[id].name}`, 'item');
}
export function take(id) { G.inv = G.inv.filter((i) => i !== id); }
export const has = (id) => G.inv.includes(id);
export { num, inc, G };

// ---------- movement / scenes ----------
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function goto(map, tx, ty, dir) {
  sfx.door();
  await ui.fade(true, 260);
  loadMap(map, tx, ty, dir);
  api.mapChanged();
  await ui.fade(false, 260);
  await api.enterMap(map);
}

// Drive somewhere with the truck. opts are passed to the drive scene.
export async function drive(dest, opts = {}) {
  await ui.fade(true, 300);
  await api.drive(dest, opts);
  const m = await import('./maps.js');
  const built = m.buildMap(dest, G);
  const sp = built.truckSpawn || built.spawn || { x: 2, y: 2 };
  loadMap(dest, sp.x, sp.y, 'down');
  api.mapChanged();
  await ui.fade(false, 300);
  await api.enterMap(dest);
}

export async function weld(opts) { return weldGame(opts); }

export const face = faceNpcToPlayer;
export const toast = ui.toast;
export const save = () => api.save();
export const nextChapter = () => api.nextChapter();
export const ui_ = ui;
export function shake(n = 8) { if (settings.fx) world.shake = n; }
export function glitch(ms = 600) { if (settings.fx) api.glitch(ms); sfx.glitch(); }
