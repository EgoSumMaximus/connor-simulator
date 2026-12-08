// All drawing: tiles, objects and characters. Art is drawn with canvas shapes so it
// can be swapped for sprites later (replace drawObject / drawChar per kind).
import { TILE } from './maps.js';

const T = TILE;
const hash = (i, j) => (((i * 73856093) ^ (j * 19349663)) >>> 0) % 997;

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function box(ctx, x, y, w, h, fill, r = 4, stroke) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function label(ctx, text, cx, cy, size = 11, color = '#fff', font = 'Nunito') {
  ctx.font = `800 ${size}px ${font}, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, cx, cy);
}
function fitText(ctx, text, cx, cy, maxW, size, color, font) {
  let s = size;
  ctx.font = `800 ${s}px ${font || 'Nunito'}, sans-serif`;
  while (ctx.measureText(text).width > maxW && s > 7) { s--; ctx.font = `800 ${s}px ${font || 'Nunito'}, sans-serif`; }
  label(ctx, text, cx, cy, s, color, font);
}

// ------------------------------------------------------------------ TILES
export function drawTile(ctx, ch, i, j, t) {
  const x = i * T, y = j * T, h = hash(i, j);
  switch (ch) {
    case '#':
      ctx.fillStyle = '#4b3e36'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#5e4e44'; ctx.fillRect(x, y, T, 6);
      break;
    case 'b':
      ctx.fillStyle = '#9a4a35'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#7d3a29';
      for (let r = 0; r < 4; r++) {
        ctx.fillRect(x, y + r * 8 + 7, T, 1);
        const off = r % 2 ? 0 : 8;
        ctx.fillRect(x + off, y + r * 8, 1, 8); ctx.fillRect(x + off + 16, y + r * 8, 1, 8);
      }
      break;
    case 'D':
      ctx.fillStyle = '#6e4f33'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#5a3f28'; ctx.fillRect(x + 2, y + 2, T - 4, T - 4);
      ctx.fillStyle = '#d9b44a'; ctx.fillRect(x + T - 9, y + T / 2, 3, 3);
      break;
    case '.':
      ctx.fillStyle = '#c99d6b'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#b88b5a';
      ctx.fillRect(x, y + 10, T, 1); ctx.fillRect(x, y + 21, T, 1);
      ctx.fillRect(x + (h % 24), y, 1, 10); ctx.fillRect(x + ((h * 7) % 28), y + 11, 1, 10);
      break;
    case ',':
      ctx.fillStyle = (i + j) % 2 ? '#e8e2d4' : '#d9d2c2'; ctx.fillRect(x, y, T, T);
      break;
    case '-':
      ctx.fillStyle = '#7f93b3'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#7488a8'; if (h % 3 === 0) ctx.fillRect(x + (h % 20), y + (h % 26), 3, 3);
      break;
    case 'g': {
      ctx.fillStyle = (h % 5 === 0) ? '#78ad55' : '#7fb55c'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#6a9c48';
      if (h % 4 === 0) { ctx.fillRect(x + (h % 22) + 3, y + (h % 18) + 6, 2, 5); ctx.fillRect(x + (h % 22) + 6, y + (h % 18) + 4, 2, 7); }
      if (h % 37 === 0) { ctx.fillStyle = '#f4e27a'; ctx.fillRect(x + 12, y + 14, 4, 4); }
      break;
    }
    case 'd':
      ctx.fillStyle = '#b48d5c'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#a07a4c'; if (h % 3 === 0) ctx.fillRect(x + (h % 25), y + (h % 23), 4, 3);
      break;
    case 'r':
    case '=':
      ctx.fillStyle = '#4a4d52'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#44474c'; if (h % 4 === 0) ctx.fillRect(x + (h % 26), y + (h % 24), 5, 2);
      if (ch === '=' && i % 2 === 0) { ctx.fillStyle = '#e8c547'; ctx.fillRect(x + 4, y + T / 2 - 2, T - 8, 4); }
      break;
    case 's':
      ctx.fillStyle = '#bfc2c4'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#a9adb0'; ctx.fillRect(x, y, T, 1); ctx.fillRect(x, y, 1, T);
      break;
    case 'c': {
      ctx.fillStyle = '#5f7f34'; ctx.fillRect(x, y, T, T);
      const sway = Math.sin(t * 1.5 + i * 0.7 + j) * 2;
      for (let k = 0; k < 3; k++) {
        const sx = x + 5 + k * 10 + sway;
        ctx.fillStyle = '#7d9b3c'; ctx.fillRect(sx, y + 2, 3, T - 4);
        ctx.fillStyle = '#9dbb4a'; ctx.fillRect(sx - 4, y + 8 + k * 3, 5, 2); ctx.fillRect(sx + 2, y + 14 + k * 2, 5, 2);
        ctx.fillStyle = '#e7cf56'; ctx.fillRect(sx, y + 1, 3, 4);
      }
      break;
    }
    case 'p':
      ctx.fillStyle = '#a7834f'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#93713f'; if (h % 3 === 0) ctx.fillRect(x + (h % 25), y + (h % 26), 3, 3);
      break;
    case 'f':
      ctx.fillStyle = '#8f949a'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#868b91'; ctx.fillRect(x, y, T, 1); ctx.fillRect(x, y, 1, T);
      if (h % 9 === 0) { ctx.fillStyle = '#7d8288'; ctx.fillRect(x + 8, y + 10, 12, 7); }
      break;
    case 'y':
      ctx.fillStyle = '#8f949a'; ctx.fillRect(x, y, T, T);
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, T, T); ctx.clip();
      ctx.fillStyle = '#e2b51b';
      for (let k = -T; k < T * 2; k += 16) { ctx.beginPath(); ctx.moveTo(x + k, y); ctx.lineTo(x + k + 8, y); ctx.lineTo(x + k + 8 - T, y + T); ctx.lineTo(x + k - T, y + T); ctx.fill(); }
      ctx.restore();
      ctx.globalAlpha = 0.55; ctx.fillStyle = '#8f949a'; ctx.fillRect(x + 3, y + 3, T - 6, T - 6); ctx.globalAlpha = 1;
      break;
    case 'm':
      ctx.fillStyle = (i + j) % 2 ? '#efe8da' : '#e3dac8'; ctx.fillRect(x, y, T, T);
      break;
    case 'k':
      ctx.fillStyle = '#a3262b'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#c9a23a'; if (i % 2 === 0) ctx.fillRect(x, y, 2, T); else ctx.fillRect(x + T - 2, y, 2, T);
      break;
    case 'h':
      ctx.fillStyle = '#c8c1b2'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#bcb4a4'; ctx.fillRect(x, y, T, 1); ctx.fillRect(x, y, 1, T);
      break;
    case 'w':
      ctx.fillStyle = '#3f86b8'; ctx.fillRect(x, y, T, T);
      break;
    case 't':
      ctx.fillStyle = '#3e6b33'; ctx.fillRect(x, y, T, T);
      break;
    case 'x':
    default:
      ctx.fillStyle = '#07070a'; ctx.fillRect(x, y, T, T);
      if (h % 23 === 0) { ctx.fillStyle = '#ffffff22'; ctx.fillRect(x + h % 30, y + h % 29, 2, 2); }
  }
}

// ------------------------------------------------------------------ OBJECTS
// Objects with flat:true are drawn under characters.
export const FLAT_KINDS = new Set(['rug', 'stage', 'sign', 'bigsign', 'frame', 'gate', 'spotline']);

export function drawObject(ctx, o, t, G) {
  const x = o.x * T, y = o.y * T, w = o.w * T, h = o.h * T;
  const text = typeof o.text === 'function' ? o.text(G) : o.text;
  const f = OBJ[o.kind] || OBJ.generic;
  f(ctx, x, y, w, h, o, t, text, G);
}

const shadow = (ctx, x, y, w, h) => { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x + 4, y + h - 4, w - 2, 6); };

const OBJ = {
  generic(ctx, x, y, w, h, o) { shadow(ctx, x, y, w, h); box(ctx, x + 2, y + 2, w - 4, h - 4, o.color || '#8a7a6a', 5); fitText(ctx, o.label || '', x + w / 2, y + h / 2, w - 6, 10); },
  bed(ctx, x, y, w, h, o, t, _, G) {
    shadow(ctx, x, y, w, h);
    box(ctx, x + 2, y + 2, w - 4, h - 4, '#6b4a33', 5);
    box(ctx, x + 5, y + 5, w - 10, h - 10, '#3f6fb3', 4);
    box(ctx, x + 8, y + 7, w - 16, 14, '#f4f1ea', 5);
    ctx.fillStyle = '#2f5a96'; ctx.fillRect(x + 5, y + 28, w - 10, 4);
    if (G && !G.flags.awake) { box(ctx, x + 12, y + 18, w - 24, 26, '#5a85c8', 8); label(ctx, 'z', x + w - 10, y + 10 + Math.sin(t * 3) * 3, 14, '#fff'); }
  },
  dresser(ctx, x, y, w, h) { shadow(ctx, x, y, w, h); box(ctx, x + 2, y + 2, w - 4, h - 2, '#8b5e3c', 3); ctx.fillStyle = '#6e4628'; ctx.fillRect(x + 6, y + 12, w - 12, 2); ctx.fillRect(x + 6, y + 21, w - 12, 2); ctx.fillStyle = '#d9b44a'; ctx.fillRect(x + w / 2 - 3, y + 7, 6, 3); },
  mirror(ctx, x, y) { box(ctx, x + 6, y, 20, 28, '#c9a95c', 8); box(ctx, x + 9, y + 3, 14, 22, '#cfe7f3', 6); ctx.fillStyle = '#fff8'; ctx.fillRect(x + 12, y + 6, 3, 10); },
  tank(ctx, x, y, w, h, o, t) {
    shadow(ctx, x, y, w, h); box(ctx, x + 2, y + 4, w - 4, h - 6, '#2b2b2b', 3); box(ctx, x + 4, y + 6, w - 8, h - 10, '#8fd1c4', 2);
    ctx.fillStyle = '#c9a86a'; ctx.fillRect(x + 4, y + h - 10, w - 8, 4);
    const lx = x + 18 + Math.sin(t * 0.7) * 10; ctx.fillStyle = '#5aa04a'; ctx.fillRect(lx, y + h - 14, 14, 5); ctx.fillRect(lx + 12, y + h - 15, 5, 4); ctx.fillRect(lx - 6, y + h - 12, 7, 2);
  },
  pc(ctx, x, y, w, h) { shadow(ctx, x, y, w, h); box(ctx, x + 2, y + 10, w - 4, h - 10, '#6b4a33', 3); box(ctx, x + 14, y - 4, 30, 18, '#1d1d1d', 3); ctx.fillStyle = '#5bbf4a'; ctx.fillRect(x + 17, y - 1, 24, 6); ctx.fillStyle = '#8b6a3c'; ctx.fillRect(x + 17, y + 5, 24, 6); },
  shelf(ctx, x, y, w, h, o) { shadow(ctx, x, y, w, h); box(ctx, x + 2, y + 2, w - 4, h - 4, o.color || '#7a5a3a', 3); const cols = ['#d9534f', '#5bc0de', '#f0ad4e', '#5cb85c', '#9b59b6']; for (let i = 0; i < w / 8 - 1; i++) { ctx.fillStyle = cols[i % 5]; ctx.fillRect(x + 5 + i * 8, y + 6, 6, h - 14); } },
  hook(ctx, x, y, w, h, o, t, _, G) { box(ctx, x + 6, y + 4, 20, 8, '#6b4a33', 2); ctx.fillStyle = '#ccc'; ctx.fillRect(x + 10, y + 12, 2, 6); ctx.fillRect(x + 20, y + 12, 2, 6); if (G && G.chapter === 1 && !G.inv.includes('keys')) { ctx.fillStyle = '#e0c14a'; ctx.fillRect(x + 8, y + 18, 6, 8); } },
  counter(ctx, x, y, w, h, o) { shadow(ctx, x, y, w, h); box(ctx, x, y + 2, w, h - 2, '#8b6a4a', 2); ctx.fillStyle = '#d6d0c4'; ctx.fillRect(x, y + 2, w, 8); if (o.register) { box(ctx, x + w - 26, y - 6, 20, 14, '#333', 2); ctx.fillStyle = '#7fd36b'; ctx.fillRect(x + w - 23, y - 3, 14, 4); } if (o.micro) { box(ctx, x + 8, y - 6, 26, 14, '#ddd', 2); ctx.fillStyle = '#333'; ctx.fillRect(x + 11, y - 3, 16, 9); } },
  stove(ctx, x, y) { box(ctx, x + 1, y + 2, 30, 28, '#e9e9e9', 3); ctx.fillStyle = '#333'; [[8, 9], [22, 9], [8, 21], [22, 21]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(x + a, y + b, 4, 0, 7); ctx.fill(); }); },
  fridge(ctx, x, y, w, h) { shadow(ctx, x, y, w, h); box(ctx, x + 1, y, w - 2, h, '#eef2f4', 4, '#c4cbd0'); ctx.fillStyle = '#c4cbd0'; ctx.fillRect(x + 1, y + h * 0.38, w - 2, 2); ctx.fillStyle = '#888'; ctx.fillRect(x + w - 8, y + 8, 3, 12); ctx.fillRect(x + w - 8, y + h * 0.45, 3, 16); },
  table(ctx, x, y, w, h, o) { shadow(ctx, x, y, w, h); box(ctx, x + 3, y + 3, w - 6, h - 6, '#a87a4f', 6); ctx.fillStyle = '#c79b6b'; ctx.fillRect(x + 6, y + 6, w - 12, 3); },
  rug(ctx, x, y, w, h) { box(ctx, x, y, w, h, '#a5463c', 8); box(ctx, x + 6, y + 6, w - 12, h - 12, '#c9654f', 6); },
  couch(ctx, x, y, w, h, o) { shadow(ctx, x, y, w, h); const c = o.color || '#4f6d7a'; box(ctx, x, y, w, h, c, 7); ctx.fillStyle = '#0002'; ctx.fillRect(x + 4, y + h - 12, w - 8, 3); box(ctx, x, y - 6, w, 12, c, 6); },
  tv(ctx, x, y, w, h) { box(ctx, x + 8, y + 10, w - 16, h - 12, '#5a4030', 3); box(ctx, x + 18, y - 10, w - 36, 24, '#111', 3); ctx.fillStyle = '#2f6db0'; ctx.fillRect(x + 21, y - 7, w - 42, 18); },
  plant(ctx, x, y) { box(ctx, x + 9, y + 16, 14, 14, '#b0623a', 3); ctx.fillStyle = '#3f8f3a'; ctx.beginPath(); ctx.arc(x + 16, y + 12, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#56a84a'; ctx.beginPath(); ctx.arc(x + 12, y + 9, 6, 0, 7); ctx.fill(); },
  frame(ctx, x, y, w, h, o) { box(ctx, x + 4, y + 2, w - 8, h - 8, '#7a5a3a', 2); box(ctx, x + 7, y + 5, w - 14, h - 14, '#e9d9b4', 1); ctx.fillStyle = '#f3d36b'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 - 3, 4, 0, 7); ctx.fill(); },
  sign(ctx, x, y, w, h, o, t, text) { box(ctx, x + 2, y + 3, w - 4, h - 8, '#2f3a3f', 3); fitText(ctx, text || o.label || '', x + w / 2, y + h / 2 - 1, w - 8, 10, '#f5f5f5'); },
  bigsign(ctx, x, y, w, h, o, t, text) { box(ctx, x, y + 2, w, h - 4, '#c0392b', 4); fitText(ctx, text || '', x + w / 2, y + h / 2, w - 10, 13, '#fff', 'Bungee'); },
  truck(ctx, x, y, w, h, o) {
    const c = o.color || '#8c2f2f', lift = o.lifted ? 4 : 0;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 4, y + h - 6, w - 6, 8);
    ctx.fillStyle = '#1b1b1b'; [[x + 12, y + 6 - lift], [x + w - 22, y + 6 - lift], [x + 12, y + h - 14], [x + w - 22, y + h - 14]].forEach(([a, b]) => ctx.fillRect(a, b, 14, 10 + lift));
    box(ctx, x + 2, y + 8 - lift, w - 4, h - 16, c, 6);
    ctx.fillStyle = '#0003'; ctx.fillRect(x + 4, y + h - 14 - lift, w - 8, 4);
    box(ctx, x + w - 44, y + 12 - lift, 30, h - 24, shade(c, 0.85), 4);   // cab roof
    ctx.fillStyle = '#9fc6d8'; ctx.fillRect(x + w - 16, y + 14 - lift, 6, h - 28);  // windshield
    ctx.fillStyle = shade(c, 0.7); ctx.fillRect(x + 8, y + 14 - lift, w - 56, h - 28); // bed
    ctx.fillStyle = '#d8d8d8'; ctx.fillRect(x + w - 6, y + 14 - lift, 3, h - 28);
    if (!o.color) { ctx.fillStyle = '#c9a23a'; ctx.fillRect(x + w - 6, y + h / 2 - 3, 3, 6); }
  },
  car(ctx, x, y, w, h, o) {
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 4, y + h - 6, w - 6, 8);
    ctx.fillStyle = '#111'; [[x + 10, y + 8], [x + w - 22, y + 8], [x + 10, y + h - 16], [x + w - 22, y + h - 16]].forEach(([a, b]) => ctx.fillRect(a, b, 13, 9));
    const c = o.gold ? '#d4a72c' : '#c9c9cf';
    box(ctx, x + 2, y + 12, w - 4, h - 22, c, 12);
    box(ctx, x + 26, y + 16, w - 52, h - 30, '#2a3440', 8);
    ctx.fillStyle = '#fff6'; ctx.fillRect(x + 8, y + 15, w - 16, 2);
  },
  shed(ctx, x, y, w, h) { shadow(ctx, x, y, w, h); box(ctx, x, y + 16, w, h - 16, '#8b3a2e', 2); ctx.fillStyle = '#5a5a5a'; ctx.beginPath(); ctx.moveTo(x - 4, y + 18); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w + 4, y + 18); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x + w / 2 - 12, y + 40, 24, 2); ctx.fillRect(x + w / 2 - 12, y + 40, 2, h - 40); ctx.fillRect(x + w / 2 + 10, y + 40, 2, h - 40); },
  mailbox(ctx, x, y) { ctx.fillStyle = '#6b4a33'; ctx.fillRect(x + 14, y + 12, 4, 20); box(ctx, x + 4, y + 2, 24, 13, '#555', 6); ctx.fillStyle = '#d33'; ctx.fillRect(x + 24, y - 2, 3, 9); },
  tree(ctx, x, y, w, h, o, t) {
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x + w / 2 + 6, y + h - 4, w / 2, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x + w / 2 - 6, y + h / 2, 12, h / 2);
    if (o.square) { box(ctx, x + 4, y - 6, w - 8, h - 6, '#3f8f3a', 2); ctx.fillStyle = '#56a84a'; ctx.fillRect(x + 8, y - 2, 12, 12); ctx.fillRect(x + w - 22, y + 14, 12, 12); return; }
    const s = Math.sin(t + x) * 1.5;
    ctx.fillStyle = '#3d7d33'; ctx.beginPath(); ctx.arc(x + w / 2 + s, y + h / 2 - 8, w / 2 + 2, 0, 7); ctx.fill();
    ctx.fillStyle = '#4f9a42'; ctx.beginPath(); ctx.arc(x + w / 2 - 8 + s, y + h / 2 - 16, w / 3, 0, 7); ctx.fill();
  },
  hay(ctx, x, y, w, h) { for (let i = 0; i < o2(w); i++) { box(ctx, x + i * 32 + 2, y + 4, 28, 24, '#d9b85a', 8); ctx.fillStyle = '#b89640'; ctx.fillRect(x + i * 32 + 8, y + 4, 2, 24); ctx.fillRect(x + i * 32 + 20, y + 4, 2, 24); } },
  grill(ctx, x, y) { ctx.fillStyle = '#333'; ctx.fillRect(x + 8, y + 18, 2, 12); ctx.fillRect(x + 22, y + 18, 2, 12); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(x + 16, y + 14, 12, 0, 7); ctx.fill(); },
  pump(ctx, x, y) { shadow(ctx, x, y, 32, 32); box(ctx, x + 6, y - 6, 20, 34, '#d6d6d6', 3); box(ctx, x + 9, y - 2, 14, 10, '#2c3e50', 2); ctx.fillStyle = '#c0392b'; ctx.fillRect(x + 6, y + 14, 20, 4); },
  storefront(ctx, x, y, w, h, o, t, text) {
    box(ctx, x + 6, y + h - 26, w - 12, 22, '#2b3940', 3);
    ctx.fillStyle = '#9fc6d8'; ctx.fillRect(x + 10, y + h - 22, w / 2 - 16, 14); ctx.fillRect(x + w / 2 + 6, y + h - 22, w / 2 - 16, 14);
    box(ctx, x + 4, y + 6, w - 8, 18, '#f1e4c3', 3);
    fitText(ctx, text || '', x + w / 2, y + 15, w - 14, 12, '#3a2a22', 'Bungee');
    if (o.steeple) { ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.moveTo(x + w / 2 - 14, y + 6); ctx.lineTo(x + w / 2, y - 30); ctx.lineTo(x + w / 2 + 14, y + 6); ctx.fill(); ctx.fillStyle = '#c9a23a'; ctx.fillRect(x + w / 2 - 1, y - 44, 3, 16); ctx.fillRect(x + w / 2 - 6, y - 38, 13, 3); }
  },
  rack(ctx, x, y, w, h) { ctx.fillStyle = '#aaa'; ctx.fillRect(x + 4, y + 6, w - 8, 3); ctx.fillRect(x + 6, y + 6, 2, 24); ctx.fillRect(x + w - 8, y + 6, 2, 24); const c = ['#c0392b', '#2980b9', '#27ae60', '#8e44ad', '#f39c12', '#333']; for (let i = 0; i < 6; i++) { ctx.fillStyle = c[i]; ctx.fillRect(x + 10 + i * 8, y + 9, 6, 16); } },
  box(ctx, x, y) { shadow(ctx, x, y, 32, 32); box(ctx, x + 5, y + 4, 22, 24, '#2c4a7a', 3); ctx.fillStyle = '#111'; ctx.fillRect(x + 9, y + 9, 14, 3); label(ctx, '?', x + 16, y + 20, 11); },
  watertower(ctx, x, y, w, h, o, t, text) {
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x + w / 2 + 10, y + h - 2, w / 2, 12, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a8f94'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 18, y + h); ctx.lineTo(x + 28, y + 40); ctx.moveTo(x + w - 18, y + h); ctx.lineTo(x + w - 28, y + 40); ctx.moveTo(x + 22, y + 80); ctx.lineTo(x + w - 22, y + 100); ctx.stroke();
    box(ctx, x + 6, y - 16, w - 12, 62, '#c3c8cc', 28);
    fitText(ctx, text || '', x + w / 2, y + 16, w - 24, 11, '#2c4a7a', 'Bungee');
  },
  goat(ctx, x, y, w, h, o, t) { const b = Math.sin(t * 4) * 1; box(ctx, x + 4, y + 10 + b, 22, 14, '#f2f2f2', 6); ctx.fillStyle = '#ddd'; ctx.fillRect(x + 22, y + 4 + b, 9, 10); ctx.fillStyle = '#333'; ctx.fillRect(x + 6, y + 22, 3, 8); ctx.fillRect(x + 20, y + 22, 3, 8); ctx.fillRect(x + 27, y + 6 + b, 2, 2); },
  bench(ctx, x, y, w, h) { ctx.fillStyle = '#5a3f28'; ctx.fillRect(x + 4, y + 18, 4, 12); ctx.fillRect(x + w - 8, y + 18, 4, 12); box(ctx, x + 2, y + 10, w - 4, 10, '#8b5e3c', 2); box(ctx, x + 2, y, w - 4, 7, '#8b5e3c', 2); },
  billboard(ctx, x, y, w, h, o, t, text) { ctx.fillStyle = '#5a5a5a'; ctx.fillRect(x + 20, y + h - 4, 6, 16); ctx.fillRect(x + w - 26, y + h - 4, 6, 16); box(ctx, x, y - 10, w, h + 6, '#f5f1e6', 3, '#444'); fitText(ctx, text || '', x + w / 2, y + h / 2 - 7, w - 12, 13, '#b2302a', 'Bungee'); },
  booth(ctx, x, y, w, h, o, t, text) {
    shadow(ctx, x, y, w, h); box(ctx, x, y, w, h, '#4b5560', 3);
    box(ctx, x + 6, y + 6, w - 12, h - 16, '#2b3138', 2);
    ctx.fillStyle = '#9aa3ab'; ctx.fillRect(x + 14, y + h - 22, w - 28, 8);
    ctx.fillStyle = '#e2b51b'; ctx.fillRect(x, y + h - 8, w, 8);
    label(ctx, 'BOOTH ' + (text || ''), x + w / 2, y + h - 4, 9, '#222');
    if (o.id === 'booth') { const a = (Math.sin(t * 9) + 1) / 2; ctx.fillStyle = `rgba(120,200,255,${0.15 + a * 0.2})`; ctx.fillRect(x + 6, y + 6, w - 12, h - 16); }
  },
  machine(ctx, x, y, w, h, o, t) { shadow(ctx, x, y, w, h); box(ctx, x + 2, y + 2, w - 4, h - 4, '#5d6d7e', 4, '#3e4a56'); box(ctx, x + 10, y + 10, w - 20, o.small ? 10 : 18, '#2c3e50', 2); ctx.fillStyle = Math.sin(t * 5) > 0 ? '#e74c3c' : '#7f1d14'; ctx.beginPath(); ctx.arc(x + w - 12, y + h - 12, 4, 0, 7); ctx.fill(); },
  conveyor(ctx, x, y, w, h, o, t) { box(ctx, x, y + 6, w, h - 12, '#2d3238', 3); ctx.fillStyle = '#454c54'; const off = (t * 30) % 16; for (let i = -16; i < w; i += 16) ctx.fillRect(x + i + off, y + 10, 8, h - 20); ctx.fillStyle = '#9aa3ab'; for (let i = 0; i < w - 30; i += 70) box(ctx, x + ((i + t * 30) % (w - 30)), y + 12, 24, h - 24, '#b0b7be', 2); },
  timeclock(ctx, x, y) { box(ctx, x + 4, y - 4, 24, 32, '#6c7a89', 3); ctx.fillStyle = '#0d0'; ctx.fillRect(x + 8, y, 16, 7); ctx.fillStyle = '#ddd'; ctx.fillRect(x + 10, y + 12, 12, 10); },
  desk(ctx, x, y, w, h) { shadow(ctx, x, y, w, h); box(ctx, x + 2, y + 2, w - 4, h - 2, '#7a5a3a', 3); ctx.fillStyle = '#111'; ctx.fillRect(x + w / 2 - 10, y - 6, 20, 12); ctx.fillStyle = '#eee'; ctx.fillRect(x + 8, y + 6, 12, 8); },
  board(ctx, x, y, w, h) { box(ctx, x + 2, y + 2, w - 4, h - 4, '#b5895a', 2); const c = ['#fff59d', '#fff', '#ffcdd2', '#c8e6c9']; for (let i = 0; i < 5; i++) { ctx.fillStyle = c[i % 4]; ctx.fillRect(x + 6 + i * 17, y + 6 + (i % 2) * 6, 12, 12); } },
  spot(ctx, x, y, w, h, o, t, text, G) {
    ctx.fillStyle = '#eee'; ctx.fillRect(x + 6, y + 30, 20, 2);
    ctx.fillStyle = '#777'; ctx.fillRect(x + 15, y + 10, 2, 22);
    const taken = G && G.flags['parked_' + o.id];
    box(ctx, x + 4, y - 4, 24, 16, taken ? '#c9302c' : '#2d6cb5', 2);
    label(ctx, taken ? 'ELI' : 'P', x + 16, y + 4, taken ? 9 : 11);
  },
  cone(ctx, x, y) { ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(x + 16, y + 4); ctx.lineTo(x + 26, y + 28); ctx.lineTo(x + 6, y + 28); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x + 11, y + 16, 10, 3); },
  vending(ctx, x, y, w, h) { shadow(ctx, x, y, w, h); box(ctx, x + 4, y - 14, w - 8, h + 14, '#c0392b', 3); box(ctx, x + 8, y - 10, w - 26, h + 4, '#1d2a33', 2); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = ['#f39c12', '#3498db', '#2ecc71', '#e84393'][(i + j) % 4]; ctx.fillRect(x + 11 + j * 10, y - 7 + i * 9, 6, 5); } },
  coffee(ctx, x, y) { box(ctx, x + 6, y - 4, 20, 30, '#2b2b2b', 3); ctx.fillStyle = '#6b3e1f'; ctx.fillRect(x + 11, y + 12, 10, 10); ctx.fillStyle = '#e74c3c'; ctx.fillRect(x + 20, y, 3, 3); },
  cooler(ctx, x, y, w, h) { box(ctx, x, y - 10, w, h + 10, '#dfe6e9', 2, '#a4b0be'); for (let i = 0; i < w / 32; i++) { ctx.fillStyle = '#bfe3f2'; ctx.fillRect(x + 4 + i * 32, y - 6, 26, h + 2); ctx.fillStyle = '#fff'; ctx.fillRect(x + 8 + i * 32, y + 2, 7, 12); ctx.fillStyle = '#2e86de'; ctx.fillRect(x + 18 + i * 32, y + 4, 7, 10); } },
  slushie(ctx, x, y) { box(ctx, x + 4, y - 8, 24, 36, '#ddd', 3); ctx.fillStyle = '#e84393'; ctx.fillRect(x + 7, y - 4, 8, 14); ctx.fillStyle = '#0984e3'; ctx.fillRect(x + 17, y - 4, 8, 14); },
  atm(ctx, x, y) { box(ctx, x + 5, y - 6, 22, 34, '#2d3436', 3); ctx.fillStyle = '#74b9ff'; ctx.fillRect(x + 9, y - 2, 14, 9); },
  scarecrow(ctx, x, y, w, h, o, t) { const s = Math.sin(t * 2) * 2; ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x + w / 2 - 2, y - 10, 4, 42); ctx.fillRect(x + 6, y + 2 + s, w - 12, 4); box(ctx, x + w / 2 - 10, y - 2, 20, 18, '#b23a2e', 3); ctx.fillStyle = '#e8c76a'; ctx.beginPath(); ctx.arc(x + w / 2, y - 12, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x + w / 2 - 13, y - 22, 26, 5); ctx.fillRect(x + w / 2 - 7, y - 30, 14, 9); },
  gate(ctx, x, y, w, h, o, t) { const a = (Math.sin(t * 3) + 1) / 2; ctx.fillStyle = `rgba(255,240,170,${0.35 + a * 0.4})`; ctx.fillRect(x, y, w, h + 6); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, w - 4, h + 2); },
  door(ctx, x, y, w, h) { box(ctx, x + 2, y - 8, w - 4, h + 8, '#7a5230', 2, '#4e331d'); ctx.fillStyle = '#d9b44a'; ctx.fillRect(x + w - 9, y + 6, 3, 4); },
  fountain(ctx, x, y, w, h, o, t) { box(ctx, x, y, w, h, '#b9bcbf', 18); box(ctx, x + 6, y + 6, w - 12, h - 12, '#4aa3d8', 14); ctx.fillStyle = '#d7f0ff'; for (let i = 0; i < 6; i++) { const a = t * 2 + i; ctx.fillRect(x + w / 2 + Math.cos(a) * 14, y + h / 2 + Math.sin(a) * 9, 3, 3); } box(ctx, x + w / 2 - 6, y + h / 2 - 14, 12, 18, '#9aa3ab', 4); },
  stage(ctx, x, y, w, h, o, t, text) { box(ctx, x, y, w, h, '#5a3f28', 4); ctx.fillStyle = '#7a5a3a'; for (let i = 0; i < h; i += 10) ctx.fillRect(x + 2, y + i + 4, w - 4, 1); box(ctx, x + 8, y - 22, w - 16, 18, '#b2302a', 3); fitText(ctx, text || '', x + w / 2, y - 13, w - 24, 11, '#fff', 'Bungee'); },
  kiosk(ctx, x, y, w, h, o, t, text) { shadow(ctx, x, y, w, h); box(ctx, x + 2, y + 6, w - 4, h - 6, '#2d6cb5', 4); box(ctx, x + 6, y - 6, w - 12, 14, '#f1e4c3', 3); fitText(ctx, text || '', x + w / 2, y + 1, w - 16, 10, '#2d3436'); },
  escalator(ctx, x, y, w, h, o, t) { box(ctx, x, y, w, h, '#555', 4); ctx.fillStyle = '#888'; const off = (t * 20) % 10; for (let i = 0; i < h; i += 10) ctx.fillRect(x + 6, y + h - i - off, w - 12, 4); label(ctx, '▲ UP', x + w / 2, y - 8, 11, '#fff'); },
  mansion(ctx, x, y, w, h) {
    box(ctx, x, y, w, h, '#efe8da', 3);
    ctx.fillStyle = '#d9cfbb'; for (let i = 1; i < 8; i++) ctx.fillRect(x + i * (w / 8) - 4, y + 20, 8, h - 20);
    ctx.fillStyle = '#3d4a5c'; ctx.beginPath(); ctx.moveTo(x - 6, y + 22); ctx.lineTo(x + w / 2, y - 26); ctx.lineTo(x + w + 6, y + 22); ctx.fill();
    box(ctx, x + w / 2 - 70, y - 10, 140, 20, '#c9a23a', 3); label(ctx, 'ELI', x + w / 2, y, 14, '#3a2a10', 'Bungee');
    ctx.fillStyle = '#9fc6d8'; for (let i = 0; i < 6; i++) { if (i === 2 || i === 3) continue; ctx.fillRect(x + 30 + i * (w - 60) / 5 - 12, y + 40, 24, 30); }
  },
  podium(ctx, x, y) { box(ctx, x + 4, y - 4, 24, 32, '#3d4a5c', 3); ctx.fillStyle = '#c9a23a'; ctx.beginPath(); ctx.arc(x + 16, y + 10, 6, 0, 7); ctx.fill(); },
  statue(ctx, x, y, w, h, o, t) { box(ctx, x + 6, y + h - 18, w - 12, 18, '#b9bcbf', 3); ctx.fillStyle = '#d4a72c'; ctx.fillRect(x + w / 2 - 8, y - 10, 16, 36); ctx.beginPath(); ctx.arc(x + w / 2, y - 18, 9, 0, 7); ctx.fill(); ctx.fillRect(x + w / 2 + 6, y - 18, 14, 4); },
  bigdesk(ctx, x, y, w, h) { shadow(ctx, x, y, w, h); box(ctx, x, y + 4, w, h - 4, '#3a2418', 4); ctx.fillStyle = '#5a3a28'; ctx.fillRect(x + 4, y + 8, w - 8, 4); ctx.fillStyle = '#c9a23a'; ctx.fillRect(x + w / 2 - 30, y + h - 14, 60, 8); label(ctx, 'ELI — DIRECTOR', x + w / 2, y + h - 10, 7, '#3a2418'); box(ctx, x + w / 2 + 20, y + 6, 26, 8, '#e8d39a', 1); },
  server(ctx, x, y, w, h, o, t) { box(ctx, x + 2, y, w - 4, h, '#1f2933', 2); for (let i = 0; i < h / 8; i++) { ctx.fillStyle = Math.sin(t * 7 + i * 1.3) > 0 ? '#2ecc71' : '#0b3d1f'; ctx.fillRect(x + 6, y + 4 + i * 8, 4, 3); } },
  whiteboard(ctx, x, y, w, h) { box(ctx, x + 2, y + 2, w - 4, h - 4, '#fafafa', 2, '#999'); ctx.font = '700 8px Nunito, sans-serif'; ctx.fillStyle = '#c0392b'; ctx.textAlign = 'left'; ctx.fillText('CONNOR PATCH 2.0??', x + 6, y + 11); ctx.fillStyle = '#2d6cb5'; ctx.fillText('more red lights', x + 6, y + 21); },
  devdesk(ctx, x, y, w, h) { shadow(ctx, x, y, w, h); box(ctx, x + 2, y + 6, w - 4, h - 8, '#6b6f75', 3); box(ctx, x + w / 2 - 14, y - 4, 28, 16, '#111', 2); ctx.fillStyle = '#c0392b'; ctx.fillRect(x + w / 2 - 11, y - 1, 22, 10); ctx.fillStyle = '#fff'; ctx.fillRect(x + w / 2 - 8, y + 2, 10, 2); },
};
function o2(w) { return Math.max(1, Math.round(w / 32)); }

export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round((n >> 16) * f)), g = Math.min(255, Math.round(((n >> 8) & 255) * f)), b = Math.min(255, Math.round((n & 255) * f));
  return `rgb(${r},${g},${b})`;
}

// ------------------------------------------------------------------ CHARACTERS
// (px, py) is the point between the feet.
export function drawChar(ctx, look, px, py, dir, phase, opt = {}) {
  const s = look.scale || 1;
  const z = opt.z || 0;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.beginPath(); ctx.ellipse(px, py, 12 * s * (1 - z / 80), 4.5 * s, 0, 0, 7); ctx.fill();
  ctx.save();
  ctx.translate(px, py - z);
  ctx.scale(s, s);
  if (look.aura) {
    const g = ctx.createRadialGradient(0, -24, 4, 0, -24, 34);
    g.addColorStop(0, 'rgba(255,220,90,.55)'); g.addColorStop(1, 'rgba(255,220,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -24, 34, 0, 7); ctx.fill();
  }
  const sw = Math.sin(phase) * 3.2;
  const shirt = opt.shirt || look.shirt, pants = opt.pants || look.pants;
  // legs
  ctx.fillStyle = pants;
  ctx.fillRect(-7, -15, 6, 13 + sw * 0.6);
  ctx.fillRect(1, -15, 6, 13 - sw * 0.6);
  ctx.fillStyle = opt.boots || '#3b2a1e';
  ctx.fillRect(-8, -3 + sw * 0.6, 7, 4); ctx.fillRect(1, -3 - sw * 0.6, 7, 4);
  // arms
  ctx.fillStyle = shirt;
  ctx.fillRect(-14, -30 - sw * 0.3, 5, 13); ctx.fillRect(9, -30 + sw * 0.3, 5, 13);
  ctx.fillStyle = look.skin;
  ctx.fillRect(-14, -18 - sw * 0.3, 5, 4); ctx.fillRect(9, -18 + sw * 0.3, 5, 4);
  // torso
  rr(ctx, -10, -32, 20, 19, 5); ctx.fillStyle = look.overalls || shirt; ctx.fill();
  if (look.overalls) { ctx.fillStyle = shirt; ctx.fillRect(-10, -32, 20, 6); ctx.fillStyle = look.overalls; ctx.fillRect(-7, -32, 3, 7); ctx.fillRect(4, -32, 3, 7); }
  if (look.plaid) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-10, -26, 20, 2); ctx.fillRect(-10, -20, 20, 2); ctx.fillRect(-4, -32, 2, 19); ctx.fillRect(3, -32, 2, 19); }
  if (look.vest) { ctx.fillStyle = '#d4ff3a'; ctx.fillRect(-8, -24, 16, 2); ctx.fillStyle = '#ffffffaa'; ctx.fillRect(-8, -20, 16, 2); }
  if (look.tie && dir !== 'up') { ctx.fillStyle = '#fff'; ctx.fillRect(-3, -32, 6, 10); ctx.fillStyle = look.tie; ctx.fillRect(-1.5, -31, 3, 12); }
  if (opt.clipTie && dir !== 'up') { ctx.fillStyle = '#c0392b'; ctx.fillRect(-1.5, -31, 3, 11); }
  // head
  ctx.fillStyle = look.skin;
  ctx.beginPath(); ctx.arc(0, -41, 10, 0, 7); ctx.fill();
  if (opt.helmet) { drawHelmet(ctx); ctx.restore(); return; }
  drawHair(ctx, look, dir);
  // face
  if (dir !== 'up') {
    const ex = dir === 'left' ? -3 : dir === 'right' ? 3 : 0;
    if (look.shades) { ctx.fillStyle = '#111'; ctx.fillRect(-7 + ex, -43, 14, 4); }
    else {
      ctx.fillStyle = '#222';
      if (dir === 'down') { ctx.fillRect(-4, -42, 2, 3); ctx.fillRect(2, -42, 2, 3); }
      else ctx.fillRect(ex + (dir === 'left' ? -2 : 1), -42, 2, 3);
      if (opt.mood === 'mad') { ctx.fillRect(-6, -45, 4, 1.5); ctx.fillRect(2, -45, 4, 1.5); }
    }
    if (look.beard) { ctx.fillStyle = look.beard; ctx.beginPath(); ctx.arc(ex * 0.5, -37, 7, 0.1, Math.PI - 0.1); ctx.fill(); }
  }
  ctx.restore();
}

function drawHelmet(ctx) {
  ctx.fillStyle = '#9aa3ab'; rr(ctx, -12, -54, 24, 24, 6); ctx.fill();
  ctx.fillStyle = '#222'; ctx.fillRect(-9, -44, 18, 3); ctx.fillRect(-1, -44, 2, 10);
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-1.5, -52, 3, 7); ctx.fillRect(-5, -50, 10, 3);
}

function drawHair(ctx, look, dir) {
  const c = look.hair;
  ctx.fillStyle = c;
  switch (look.style) {
    case 'fluff': {
      ctx.beginPath(); ctx.arc(0, -44, 10.5, Math.PI, 0); ctx.fill();
      if (dir === 'up') { ctx.beginPath(); ctx.arc(0, -42, 10.5, 0, 7); ctx.fill(); break; }
      // the fluff in the front
      ctx.beginPath();
      ctx.moveTo(-9, -46); ctx.quadraticCurveTo(-6, -58, 1, -54); ctx.quadraticCurveTo(7, -60, 10, -47); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-3, -55, 5, 2);
      break;
    }
    case 'slick':
      ctx.beginPath(); ctx.arc(0, -43, 10.5, Math.PI * 1.02, -0.02); ctx.fill();
      ctx.fillRect(-10, -46, 20, 4);
      if (dir === 'up') { ctx.beginPath(); ctx.arc(0, -42, 10.5, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-5, -51, 2, 6); }
      break;
    case 'cap':
      ctx.fillStyle = look.hat;
      ctx.beginPath(); ctx.arc(0, -45, 10.5, Math.PI, 0); ctx.fill();
      ctx.fillRect(-10.5, -46, 21, 4);
      if (dir === 'down') ctx.fillRect(-9, -44, 18, 4);
      else if (dir === 'left') ctx.fillRect(-17, -45, 10, 3);
      else if (dir === 'right') ctx.fillRect(7, -45, 10, 3);
      if (look.hat === '#5d6b3a') { ctx.fillStyle = '#3f4a26'; ctx.fillRect(-6, -52, 4, 3); ctx.fillRect(2, -49, 5, 3); }
      break;
    case 'long':
      ctx.beginPath(); ctx.arc(0, -43, 11, Math.PI, 0); ctx.fill();
      ctx.fillRect(-11, -44, 5, 16); ctx.fillRect(6, -44, 5, 16);
      if (dir === 'up') ctx.fillRect(-11, -44, 22, 16);
      break;
    case 'kid':
      ctx.beginPath(); ctx.arc(0, -44, 10.5, Math.PI, 0); ctx.fill();
      ctx.fillRect(-8, -51, 3, 4); ctx.fillRect(2, -53, 3, 5);
      if (dir === 'up') { ctx.beginPath(); ctx.arc(0, -42, 10.5, 0, 7); ctx.fill(); }
      break;
    case 'hardhat':
      ctx.fillStyle = look.hat;
      ctx.beginPath(); ctx.arc(0, -45, 11, Math.PI, 0); ctx.fill();
      ctx.fillRect(-13, -46, 26, 3);
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-2, -55, 4, 8);
      break;
    case 'bald':
      ctx.fillRect(-10, -44, 3, 6); ctx.fillRect(7, -44, 3, 6);
      break;
    case 'bun':
      ctx.beginPath(); ctx.arc(0, -43, 10.5, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -55, 5, 0, 7); ctx.fill();
      break;
    case 'hood':
      ctx.fillStyle = look.hat;
      ctx.beginPath(); ctx.arc(0, -42, 13, Math.PI * 0.9, Math.PI * 2.1); ctx.lineWidth = 5; ctx.strokeStyle = look.hat; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -45, 11, Math.PI, 0); ctx.fill();
      break;
  }
}
