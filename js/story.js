// Story director: routes interactions to the current chapter, runs chapter transitions,
// the ending, and Connor Mode's post-game key hunt.
import * as K from './kit.js';
import { G, meta, saveMeta, snapshotChapter, deleteSave } from './state.js';
import { DESTINATIONS, TILE } from './maps.js';
import { world, loadMap, faceNpcToPlayer, nearObject } from './world.js';
import * as ui from './ui.js';
import { input } from './input.js';
import { COMMON, describe, npcDefault } from './chapters/common.js';
import { redLights } from './chapters/shared.js';
import ch1 from './chapters/ch1.js';
import ch2 from './chapters/ch2.js';
import ch3 from './chapters/ch3.js';
import ch4 from './chapters/ch4.js';
import ch5 from './chapters/ch5.js';
import ch6 from './chapters/ch6.js';
import ch7 from './chapters/ch7.js';

const CH = { 1: ch1, 2: ch2, 3: ch3, 4: ch4, 5: ch5, 6: ch6, 7: ch7 };
export const story = { busy: false };
let api = null;

export function initStory(a) {
  api = a;
  K.setApi({ ...a, nextChapter, ending, enterMap });
}

async function run(fn) {
  if (story.busy) return;
  story.busy = true;
  try { await fn(); }
  catch (e) { console.error(e); ui.toast('Something broke (it was probably Eli)', 'fail', String(e.message || e)); }
  finally {
    story.busy = false;
    input.clear();
    if (world.map) ui.updateHud(world.map.name);
    api.blockInput(0.25);
    api.save();
  }
}

const cur = () => CH[G.chapter];

// ------------------------------------------------------------ interaction
// Counters and desks stand between Connor and some people: using the counter talks to them.
const DESK_ALIAS = { register: ['brenda'], rdesk: ['recept'], idesk: ['hargrove', 'eli'], desk: ['dale'] };

export function interact(tg) {
  run(async () => {
    if (G.connorMode && (await keyHunt(tg))) return;
    if (tg.type === 'obj' && DESK_ALIAS[tg.id]) {
      const npcs = world.map.npcs.filter((n) => !n.when || n.when(G));
      const n = DESK_ALIAS[tg.id].map((id) => npcs.find((q) => q.id === id)).find(Boolean);
      if (n) tg = { type: 'npc', n, id: n.id, label: n.id };
    }
    if (tg.type === 'npc') faceNpcToPlayer(tg.id);
    const ch = cur();
    let r = 'pass';
    const h = ch.on && ch.on[tg.id];
    if (h) r = await h.call(ch, tg);
    if (r !== 'pass') return;
    if (tg.id === 'truck') return truckMenu();
    const c = COMMON[tg.id];
    if (c) { r = await c(tg); if (r !== 'pass') return; }
    if (tg.type === 'npc') return npcDefault(tg.id);
    return describe(tg);
  });
}

export function truckKey() {
  if (!world.map || !world.map.objects.some((o) => o.id === 'truck')) return ui.toast('No truck here.', 'info');
  if (!nearObject('truck', 70)) return ui.toast('Walk over to your truck first.', 'info');
  run(truckMenu);
}

async function truckMenu() {
  const ch = cur();
  let dests = ch.destinations ? ch.destinations() : ['yard', 'town', 'factory'];
  dests = dests.filter((d) => d !== G.map);
  if (!dests.length) {
    return K.N(G.chapter === 7 ? 'The truck won\'t start. The ignition is made of corn.' : 'Nowhere to go right now. Finish up here first.');
  }
  const c = await K.choose([...dests.map((d) => DESTINATIONS[d]), 'Stay here'], 'connor', 'Where to?');
  if (c === dests.length) return;
  const dest = dests[c];
  const handled = ch.drive ? await ch.drive.call(ch, dest) : false;
  if (!handled) {
    await K.drive(dest, {
      dest: DESTINATIONS[dest], length: 2000,
      lights: [{ at: 900, mode: G.chapter >= 2 ? 'red' : 'green' }],
      ...redLights(),
    });
  }
}

export function onExit(e) {
  run(async () => {
    const ch = cur();
    const before = world.map;
    let ok = true;
    if (ch.exit) ok = await ch.exit.call(ch, e);
    if (ok === false) { if (world.map === before) nudge(e); return; }
    if (e.to.startsWith('@')) return;
    await K.goto(e.to, e.tx, e.ty);
  });
}

function nudge(e) {
  const p = world.player;
  const cx = (e.x + e.w / 2) * TILE, cy = (e.y + e.h / 2) * TILE;
  const mx = world.map.w * TILE / 2, my = world.map.h * TILE / 2;
  if (Math.abs(cx - mx) > Math.abs(cy - my) * (world.map.w / world.map.h)) p.x += cx < mx ? 28 : -28;
  else p.y += cy < my ? 28 : -28;
}

export function onWrap(dir) {
  run(async () => { const ch = cur(); if (ch.wrap) await ch.wrap.call(ch, dir); });
}

async function enterMap(id) {
  const ch = cur();
  if (ch.enter) await ch.enter.call(ch, id);
}

// ------------------------------------------------------------ chapters
export async function beginChapter(n) {
  story.busy = true;
  snapshotChapter(n);
  try {
    G.chapter = n;
    G.flags.awake = false;
    G.flags.dressed = false;
    K.take('keys'); K.take('coldkeys');
    G.rage = Math.min(100, Math.max(G.rage, K.FLOOR[n] + (G.connorMode ? 12 : 0)));
    ui.setHudVisible(true);
    ui.updateHud();
    await ui.fade(false, 250); // the card has its own dark background; never show it under the fade layer
    await ui.chapterCard(n, n === 1 && G.connorMode ? 'CONNOR MODE: Even Less Fair. Every light is red. Eli counts double. Your keys are hidden 47 more times.' : '');
    if (n === 1 && G.connorMode) { K.ach('connormode'); K.quest('keys47'); pickKeySpot(); }
    if (n < 7) {
      loadMap('house', 3.6, 3.4, 'left');
      api.mapChanged();
    }
    await ui.fade(false, 400);
    api.save();
    await CH[n].start();
    G.flags['started' + n] = true;
  } catch (e) { console.error(e); }
  finally {
    story.busy = false;
    if (world.map) ui.updateHud(world.map.name);
    api.blockInput(0.3);
    api.save();
  }
}

async function nextChapter() {
  await ui.fade(true, 500);
  const n = G.chapter + 1;
  // run inside the current script; beginChapter manages busy itself, so restore it after
  await beginChapter(n);
  story.busy = true;
}

export async function resumeChapter() {
  if (!G.flags['started' + G.chapter]) {
    if (G.chapter === 7) {
      story.busy = true;
      try { await ch7.start(); G.flags.started7 = true; } finally { story.busy = false; api.save(); }
    }
  }
}

async function ending() {
  await ui.fade(true, 900);
  ui.setHudVisible(false);
  await ui.fade(false, 10);
  await ui.creditsRoll(true);
  meta.beaten = true;
  if (G.connorMode) meta.connorModeBeaten = true;
  saveMeta();
  deleteSave(); // the story is over; Connor Mode is unlocked from the main menu
  const r = await ui.postGame();
  ui.closeScreen();
  if (r === 'connor') await api.newGame(true, true);
  else api.toTitle();
}

// ------------------------------------------------------------ Connor Mode: 47 new quests (all the same quest)
const SPOTS = [
  ['house', 'bed'], ['house', 'dresser'], ['house', 'couch'], ['house', 'tv'], ['house', 'table'], ['house', 'fridge'],
  ['house', 'shoes'], ['house', 'bookshelf'], ['house', 'plant'], ['house', 'tank'], ['house', 'pc'], ['house', 'armchair'],
  ['house', 'counter'], ['house', 'stove'], ['house', 'photos'],
  ['yard', 'mailbox'], ['yard', 'shed'], ['yard', 'grill'], ['yard', 'hay'], ['yard', 'tree2'],
  ['town', 'bench'], ['town', 'thriftrack'], ['town', 'complaints'], ['town', 'pump1'], ['town', 'pump2'], ['town', 'tower'], ['town', 'mtruck'],
  ['gas', 'cooler'], ['gas', 'shelf1'], ['gas', 'shelf2'], ['gas', 'slushie'], ['gas', 'atm'],
  ['factory', 'desk'], ['factory', 'press'], ['factory', 'grinder'], ['factory', 'rack'], ['factory', 'cones'], ['factory', 'board'],
  ['breakroom', 'bfridge'], ['breakroom', 'micro'], ['breakroom', 'btable'], ['breakroom', 'coffee'],
  ['mall', 'fountain'], ['mall', 'kiosk'], ['mall', 'foodtable1'], ['mall', 'foodtable2'], ['mall', 'rdesk'],
];
const MAPNAMES = { house: 'your house', yard: 'the yard', town: 'town', gas: 'the gas station', factory: 'the factory', breakroom: 'the break room', mall: 'the mall' };

function pickKeySpot() {
  const prev = G.flags.keySpot;
  const near = SPOTS.filter(([m]) => G.keysFound < 6 ? m === 'house' : true);
  let s;
  do { s = near[Math.floor(Math.random() * near.length)]; } while (prev && s[0] === prev[0] && s[1] === prev[1]);
  G.flags.keySpot = s;
}

async function keyHunt(tg) {
  const s = G.flags.keySpot;
  if (!s || G.quests.keys47 !== 'active' || G.map !== s[0] || tg.id !== s[1]) return false;
  G.keysFound++;
  K.toast(`🔑 Found your keys! (${G.keysFound}/47)`, 'quest', G.keysFound < 47 ? 'New quest: Find Your Keys.' : 'That was the last one. Probably.');
  if (G.keysFound >= 47) { K.done('keys47'); K.ach('keys47'); await K.N('You found your keys for the 47th time. They\'re just your keys. They were always just your keys.'); return true; }
  const lines = ['Your keys were here. Then they weren\'t. Then they were somewhere else.', 'You pick up the keys. They vanish. A note: "nope."', 'Keys! ...They dissolve into a fine mist of more quests.'];
  await K.N(lines[G.keysFound % lines.length]);
  pickKeySpot();
  await K.N(`New quest: Find Your Keys (#${G.keysFound + 1}). Hint: somewhere in ${MAPNAMES[G.flags.keySpot[0]]}.`);
  return true;
}

export function keyHint() { const s = G.flags.keySpot; return s ? MAPNAMES[s[0]] : ''; }
