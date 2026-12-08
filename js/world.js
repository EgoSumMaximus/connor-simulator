// The walkable world: current map, player movement, collision, exits, interaction targets, camera, drawing.
import { buildMap, TILE, SOLID } from './maps.js';
import { drawTile, drawObject, drawChar, FLAT_KINDS } from './render.js';
import { CHARS } from './data.js';
import { G } from './state.js';
import { input } from './input.js';
import { sfx } from './audio.js';

const T = TILE;
const SPEED = 150, SPRINT = 245;

export const world = {
  map: null,
  player: { x: 0, y: 0, dir: 'down', phase: 0, z: 0, vz: 0, moving: false },
  target: null,
  cam: { x: 0, y: 0 },
  exitLock: true,
  view: { w: 960, h: 600 },
  npcFacing: {},
  hooks: { onExit: null, onWrap: null },
  shake: 0,
};

export function loadMap(id, tx, ty, dir) {
  world.map = buildMap(id, G);
  G.map = id;
  const p = world.player;
  const sp = world.map.spawn || { x: 2, y: 2 };
  p.x = (tx ?? sp.x) * T;
  p.y = (ty ?? sp.y) * T;
  if (dir) p.dir = dir;
  p.z = 0; p.vz = 0;
  world.exitLock = true;
  world.npcFacing = {};
  snapCamera();
}

export const visibleObjects = () => world.map.objects.filter((o) => !o.when || o.when(G));
export const visibleNpcs = () => world.map.npcs.filter((n) => !n.when || n.when(G));
export const visibleExits = () => world.map.exits.filter((e) => !e.when || e.when(G));

function tileAt(px, py) {
  const m = world.map;
  const i = Math.floor(px / T), j = Math.floor(py / T);
  if (j < 0 || j >= m.h || i < 0 || i >= m.w) return m.wrap ? 'p' : '#';
  return m.grid[j][i];
}

function blocked(x, y) {
  // player foot box
  const hw = 9, top = y - 9, bot = y;
  for (const [px, py] of [[x - hw, top], [x + hw, top], [x - hw, bot], [x + hw, bot], [x, top], [x, bot]]) {
    if (SOLID.has(tileAt(px, py))) return true;
  }
  for (const o of visibleObjects()) {
    if (!o.solid) continue;
    const ox = o.x * T + 3, oy = o.y * T + 4, ow = o.w * T - 6, oh = o.h * T - 6;
    if (x + hw > ox && x - hw < ox + ow && bot > oy && top < oy + oh) return true;
  }
  for (const n of visibleNpcs()) {
    const nx = n.x * T, ny = n.y * T;
    if (Math.abs(nx - x) < 16 && Math.abs(ny - y) < 10) return true;
  }
  return false;
}

export function updateWorld(dt, canMove) {
  const p = world.player, m = world.map;
  p.moving = false;
  if (canMove) {
    let [ax, ay] = input.axis();
    if (ax || ay) {
      const len = Math.hypot(ax, ay); ax /= len; ay /= len;
      let sp = input.down('ShiftLeft') ? SPRINT : SPEED;
      if (m.id === 'hallway' && G.inv.includes('chair')) sp *= 3;
      const nx = p.x + ax * sp * dt, ny = p.y + ay * sp * dt;
      if (!blocked(nx, p.y)) p.x = nx;
      if (!blocked(p.x, ny)) p.y = ny;
      p.dir = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? 'left' : 'right') : (ay < 0 ? 'up' : 'down');
      p.moving = true;
      p.phase += dt * (sp > SPEED ? 16 : 11);
    }
    if (input.consume('Space') && p.z === 0) { p.vz = 220; sfx.jump(); }
  }
  if (!p.moving) p.phase = 0;
  if (p.z > 0 || p.vz > 0) { p.z += p.vz * dt; p.vz -= 900 * dt; if (p.z <= 0) { p.z = 0; p.vz = 0; } }

  // wrap maps (the endless cornfield)
  const W = m.w * T, H = m.h * T;
  if (m.wrap) {
    let wrapped = null;
    if (p.x < 0) { p.x += W; wrapped = 'w'; } else if (p.x > W) { p.x -= W; wrapped = 'e'; }
    if (p.y < 0) { p.y += H; wrapped = 'n'; } else if (p.y > H) { p.y -= H; wrapped = 's'; }
    if (wrapped) { snapCamera(); world.hooks.onWrap && world.hooks.onWrap(wrapped); }
  } else {
    p.x = Math.max(10, Math.min(W - 10, p.x));
    p.y = Math.max(12, Math.min(H - 2, p.y));
  }

  // exits
  let inExit = null;
  for (const e of visibleExits()) {
    if (p.x > e.x * T && p.x < (e.x + e.w) * T && p.y - 4 > e.y * T && p.y - 4 < (e.y + e.h) * T + 6) inExit = e;
  }
  if (!inExit) world.exitLock = false;
  else if (!world.exitLock && canMove) { world.exitLock = true; world.hooks.onExit && world.hooks.onExit(inExit); }

  world.target = canMove ? findTarget() : null;
  updateCamera(dt);
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 20);
}

function findTarget() {
  const p = world.player;
  const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.dir];
  const fx = p.x + d[0] * 18, fy = p.y - 8 + d[1] * 18;
  let best = null, bd = 30;
  for (const o of visibleObjects()) {
    if (!o.label) continue;
    const ox = o.x * T, oy = o.y * T, ow = o.w * T, oh = o.h * T;
    const cx = Math.max(ox, Math.min(fx, ox + ow)), cy = Math.max(oy, Math.min(fy, oy + oh));
    const dist = Math.hypot(cx - fx, cy - fy);
    if (dist < bd) { bd = dist; best = { type: 'obj', o, id: o.id, label: o.label, x: ox + ow / 2, y: oy }; }
  }
  for (const n of visibleNpcs()) {
    const nx = n.x * T, ny = n.y * T - 14;
    const dist = Math.hypot(nx - fx, ny - fy) - 6;
    if (dist < bd + 4) { bd = dist; best = { type: 'npc', n, id: n.id, label: CHARS[n.id].name, x: nx, y: ny - 34 }; }
  }
  return best;
}

export function nearObject(id, range = 56) {
  const p = world.player;
  const o = visibleObjects().find((q) => q.id === id);
  if (!o) return false;
  const ox = o.x * T, oy = o.y * T, ow = o.w * T, oh = o.h * T;
  const cx = Math.max(ox, Math.min(p.x, ox + ow)), cy = Math.max(oy, Math.min(p.y - 8, oy + oh));
  return Math.hypot(cx - p.x, cy - (p.y - 8)) < range;
}

export function faceNpcToPlayer(id) {
  const n = visibleNpcs().find((q) => q.id === id);
  if (!n) return;
  const dx = world.player.x - n.x * T, dy = world.player.y - n.y * T;
  world.npcFacing[id] = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
}

function updateCamera(dt) {
  const tgt = camTarget();
  const k = Math.min(1, dt * 8);
  world.cam.x += (tgt.x - world.cam.x) * k;
  world.cam.y += (tgt.y - world.cam.y) * k;
}
function camTarget() {
  const m = world.map, p = world.player, v = world.view;
  const W = m.w * T, H = m.h * T;
  let x = p.x - v.w / 2, y = p.y - 20 - v.h / 2;
  if (!m.wrap) {
    x = W <= v.w ? (W - v.w) / 2 : Math.max(0, Math.min(W - v.w, x));
    y = H <= v.h ? (H - v.h) / 2 : Math.max(-40, Math.min(H - v.h, y));
  }
  return { x, y };
}
export function snapCamera() { const c = camTarget(); world.cam.x = c.x; world.cam.y = c.y; }

export function connorLook() {
  const base = CHARS.connor.look;
  const opt = {};
  if (!G.flags.dressed) { opt.shirt = '#8fae8b'; opt.pants = '#6b7f9a'; opt.boots = '#e5e5e5'; }
  if (G.flags.formalLook) { opt.clipTie = true; opt.boots = '#111'; }
  if (G.flags.wearingHelmet) opt.helmet = true;
  if (G.rage >= 80) opt.mood = 'mad';
  return [base, opt];
}

export function drawWorld(ctx, t) {
  const m = world.map, v = world.view;
  const sx = world.shake ? (Math.random() - 0.5) * world.shake * 2 : 0;
  const sy = world.shake ? (Math.random() - 0.5) * world.shake * 2 : 0;
  const cx = Math.round(world.cam.x + sx), cy = Math.round(world.cam.y + sy);
  ctx.fillStyle = m.indoor ? '#1c1714' : (m.id === 'cornfield' ? '#5f7f34' : '#6a9c48');
  ctx.fillRect(0, 0, v.w, v.h);
  ctx.save();
  ctx.translate(-cx, -cy);
  const i0 = Math.floor(cx / T) - 1, j0 = Math.floor(cy / T) - 1;
  const i1 = i0 + Math.ceil(v.w / T) + 2, j1 = j0 + Math.ceil(v.h / T) + 2;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      let ii = i, jj = j;
      if (m.wrap) { ii = ((i % m.w) + m.w) % m.w; jj = ((j % m.h) + m.h) % m.h; }
      else if (i < 0 || j < 0 || i >= m.w || j >= m.h) continue;
      ctx.save();
      ctx.translate((i - ii) * T, (j - jj) * T);
      drawTile(ctx, m.grid[jj][ii], ii, jj, t);
      ctx.restore();
    }
  }
  const objs = visibleObjects();
  for (const o of objs) if (FLAT_KINDS.has(o.kind)) drawObject(ctx, o, t, G);
  const list = [];
  for (const o of objs) if (!FLAT_KINDS.has(o.kind)) list.push({ y: (o.y + o.h) * T - 2, draw: () => drawObject(ctx, o, t, G) });
  for (const n of visibleNpcs()) {
    const c = CHARS[n.id];
    const dir = world.npcFacing[n.id] || n.dir || 'down';
    const bob = n.id === 'michael' ? Math.abs(Math.sin(t * 2)) * 1.5 : 0;
    list.push({ y: n.y * T, draw: () => drawChar(ctx, c.look, n.x * T, n.y * T, dir, 0, { z: bob }) });
  }
  const p = world.player;
  const [look, opt] = connorLook();
  list.push({ y: p.y, draw: () => drawChar(ctx, look, p.x, p.y, p.dir, p.phase, { ...opt, z: p.z }) });
  list.sort((a, b) => a.y - b.y);
  for (const d of list) d.draw();

  // interaction prompt
  if (world.target) {
    const tg = world.target;
    const txt = `E  ${tg.label}`;
    ctx.font = '800 12px Nunito, sans-serif';
    const w = ctx.measureText(txt).width + 16;
    const bx = Math.round(tg.x - w / 2), by = Math.round(tg.y - 30);
    ctx.fillStyle = 'rgba(16,18,24,.85)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, w, 22, 6) : ctx.rect(bx, by, w, 22); ctx.fill();
    ctx.fillStyle = '#ffd54a'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('E', bx + 8, by + 11);
    ctx.fillStyle = '#fff'; ctx.fillText(tg.label, bx + 22, by + 11);
  }
  ctx.restore();
}
