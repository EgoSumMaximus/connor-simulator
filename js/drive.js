// Driving scene: the Chevy on a scrolling road. Hold W to drive, S to brake, A/D to change lanes.
import { input } from './input.js';
import { sfx } from './audio.js';
import { rr, shade } from './render.js';

const W = 960, H = 600, ROAD_W = 300, CX = W / 2, TRUCK_Y = 470;

export function createDrive(o) {
  const s = {
    dist: 0, speed: 0, lane: 1, laneX: CX + 60,
    length: o.length || 2600,
    lights: (o.lights || []).map((l) => ({ ...l, state: l.mode === 'green' ? 'green' : 'green', stopped: 0, done: false, ran: false })),
    gps: (o.gps || []).map((g) => ({ ...g, shown: false })),
    boards: o.billboards || [],
    inter: (o.intersections || []).map((at) => ({ at, done: false })),
    msg: '', msgT: 0, gpsText: '', gpsT: 0,
    paused: false, finished: false, exitReady: false,
    cars: Array.from({ length: 5 }, (_, i) => ({ y: -i * 260 - 100, c: ['#2d6cb5', '#ececec', '#3a3a3a', '#b23a2e', '#c9a23a'][i] })),
    scenery: o.scenery || 'rural',
    dest: o.dest || 'Somewhere',
    loops: 0,
  };
  let resolve;
  const done = new Promise((r) => (resolve = r));

  function say(t, d = 2.4) { s.msg = t; s.msgT = d; }

  async function hitIntersection(it) {
    s.paused = true; s.speed = 0;
    const r = await o.onIntersection(s.loops, it);
    if (r === 'loop') {
      s.loops++;
      s.dist = Math.max(0, it.at - 900);
      for (const l of s.lights) if (l.at > s.dist && l.at < it.at) { l.done = false; l.state = 'green'; l.stopped = 0; }
      say(`Welcome back to the intersection. (Visit #${s.loops + 1})`, 3);
    } else it.done = true;
    s.paused = false;
  }

  function update(dt) {
    if (s.finished) return;
    s.msgT -= dt; s.gpsT -= dt;
    if (s.paused) return;
    const acc = input.down('KeyW') ? 320 : 0;
    const brake = input.down('KeyS') ? 900 : 0;
    s.speed += (acc - brake - 40) * dt;
    s.speed = Math.max(0, Math.min(o.maxSpeed || 520, s.speed));
    if (input.consume('KeyA')) s.lane = 0;
    if (input.consume('KeyD')) s.lane = 1;
    s.laneX += ((s.lane ? CX + 60 : CX - 60) - s.laneX) * Math.min(1, dt * 8);
    if (s.speed > 30 && Math.random() < dt * 3) sfx.engine();
    s.dist += s.speed * dt;
    for (const c of s.cars) { c.y += (s.speed + 260) * dt; if (c.y > H + 120) c.y -= 1400; }

    for (const l of s.lights) {
      if (l.done) continue;
      const ahead = l.at - s.dist;
      if (l.mode === 'red') {
        if (ahead < 420 && l.state === 'green') l.state = 'yellow';
        if (ahead < 300 && l.state === 'yellow') { l.state = 'red'; say('Red light. Hold S to brake.'); }
      }
      if (l.state === 'red') {
        if (ahead < 0 && !l.ran) {
          l.ran = true; l.done = true;
          if (s.speed > 30) { say('You ran it. Of course there was a cop.'); o.onRan && o.onRan(); sfx.horn(); }
        } else if (ahead < 170 && s.speed < 8) {
          l.stopped += dt;
          if (l.stopped > 2.2) { l.state = 'green'; l.done = true; o.onRed && o.onRed(); say(['Green. Finally.', 'Another one. Cool.', 'It waited for you specifically.', 'Every. Single. Light.'][Math.floor(Math.random() * 4)]); }
        }
      } else if (ahead < 0) l.done = true;
    }
    for (const g of s.gps) if (!g.shown && s.dist >= g.at) { g.shown = true; s.gpsText = g.text; s.gpsT = g.dur || 4; sfx.select(); o.onGps && o.onGps(g); }
    for (const it of s.inter) if (!it.done && s.dist >= it.at) { hitIntersection(it); return; }
    if (o.endless) {
      if (!s.exitReady && s.dist > (o.exitAt || 3000)) { s.exitReady = true; say('Press F to get out of the truck. Or keep driving. Forever.', 99); }
      if (s.exitReady && input.consume('KeyF')) { s.finished = true; resolve(); }
    } else if (s.dist >= s.length) { s.finished = true; setTimeout(resolve, 300); }
  }

  function draw(ctx, t) {
    const off = s.dist % 64;
    // scenery
    const city = s.scenery === 'city' || (s.scenery === 'mixed' && s.dist > s.length * 0.65);
    ctx.fillStyle = city ? '#7c8288' : s.scenery === 'void' ? '#0b0b10' : '#6f9e4c';
    ctx.fillRect(0, 0, W, H);
    for (let y = -64; y < H + 64; y += 64) {
      const yy = y + off;
      if (city) {
        ctx.fillStyle = '#5b6168'; ctx.fillRect(40, yy, 120, 52); ctx.fillRect(W - 170, yy + 10, 130, 44);
        ctx.fillStyle = '#ffe27a'; if (((y / 64) | 0) % 3 === 0) { ctx.fillRect(60, yy + 12, 10, 8); ctx.fillRect(W - 140, yy + 22, 10, 8); }
      } else if (s.scenery === 'void') {
        ctx.fillStyle = '#ffffff10'; ctx.fillRect((y * 7) % W, yy, 2, 2);
      } else {
        for (let k = 0; k < 5; k++) { ctx.fillStyle = '#c9b04a'; ctx.fillRect(30 + k * 26, yy + 6, 6, 44); ctx.fillRect(W - 160 + k * 26, yy + 6, 6, 44); }
      }
    }
    // billboards
    for (const b of s.boards) {
      const sy = TRUCK_Y - (b.at - s.dist);
      if (sy < -120 || sy > H + 40) continue;
      const bx = b.side === 'left' ? 30 : W - 300;
      ctx.fillStyle = '#555'; ctx.fillRect(bx + 60, sy, 8, 60); ctx.fillRect(bx + 200, sy, 8, 60);
      rr(ctx, bx, sy - 70, 270, 74, 4); ctx.fillStyle = b.bg || '#f5f1e6'; ctx.fill();
      ctx.font = '800 20px Bungee, sans-serif'; ctx.fillStyle = b.fg || '#b2302a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.text, bx + 135, sy - 33, 250);
    }
    // road
    ctx.fillStyle = '#44474c'; ctx.fillRect(CX - ROAD_W / 2, 0, ROAD_W, H);
    ctx.fillStyle = '#e8e8e8'; ctx.fillRect(CX - ROAD_W / 2 + 6, 0, 4, H); ctx.fillRect(CX + ROAD_W / 2 - 10, 0, 4, H);
    ctx.fillStyle = '#e8c547';
    for (let y = -64; y < H + 64; y += 64) ctx.fillRect(CX - 3, y + off, 6, 34);
    // oncoming cars
    for (const c of s.cars) { drawCar(ctx, CX - 60, c.y, c.c, true); }
    // intersections & lights
    for (const it of s.inter) drawCross(ctx, TRUCK_Y - (it.at - s.dist) - 60);
    for (const l of s.lights) {
      const sy = TRUCK_Y - (l.at - s.dist) - 60;
      if (sy < -100 || sy > H + 60) continue;
      ctx.fillStyle = '#eee'; ctx.fillRect(CX - ROAD_W / 2 + 10, sy, ROAD_W - 20, 6);
      const px = CX + ROAD_W / 2 + 20;
      ctx.fillStyle = '#333'; ctx.fillRect(px, sy - 80, 8, 86);
      rr(ctx, px - 10, sy - 140, 28, 66, 5); ctx.fillStyle = '#1b1b1b'; ctx.fill();
      [['red', '#ff3b30'], ['yellow', '#ffcc00'], ['green', '#34c759']].forEach(([st, c], i) => {
        ctx.fillStyle = l.state === st ? c : '#3a3a3a';
        ctx.beginPath(); ctx.arc(px + 4, sy - 128 + i * 21, 8, 0, 7); ctx.fill();
        if (l.state === st) { ctx.fillStyle = c + '44'; ctx.beginPath(); ctx.arc(px + 4, sy - 128 + i * 21, 16, 0, 7); ctx.fill(); }
      });
    }
    // the truck
    drawTruck(ctx, s.laneX, TRUCK_Y, t, s.speed);
    // HUD
    rr(ctx, 16, 16, 300, 64, 10); ctx.fillStyle = 'rgba(14,16,22,.8)'; ctx.fill();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = '800 13px Nunito, sans-serif'; ctx.fillStyle = '#9aa3ab'; ctx.fillText('DESTINATION', 30, 38);
    ctx.font = '800 18px Nunito, sans-serif'; ctx.fillStyle = '#fff';
    const left = o.endless ? `${(s.dist / 400 + 1).toFixed(1)} mi driven` : `${Math.max(0, (s.length - s.dist) / 400).toFixed(1)} mi`;
    ctx.fillText(`${s.dest}  •  ${left}`, 30, 64, 276);
    // speed
    rr(ctx, 16, H - 92, 150, 76, 10); ctx.fillStyle = 'rgba(14,16,22,.8)'; ctx.fill();
    ctx.font = '800 34px Bungee, sans-serif'; ctx.fillStyle = '#ffd54a'; ctx.fillText(String(Math.round(s.speed / 8)), 30, H - 40);
    ctx.font = '800 12px Nunito, sans-serif'; ctx.fillStyle = '#9aa3ab'; ctx.fillText('MPH', 112, H - 40);
    ctx.fillText('W gas · S brake · A/D lane', 30, H - 24);
    if (s.gpsT > 0 && s.gpsText) {
      ctx.font = '800 17px Nunito, sans-serif';
      const w = Math.min(640, ctx.measureText(s.gpsText).width + 70);
      rr(ctx, CX - w / 2, 96, w, 46, 10); ctx.fillStyle = '#0e3b52'; ctx.fill();
      ctx.fillStyle = '#7fd3ff'; ctx.textAlign = 'center'; ctx.fillText('📍 ' + s.gpsText, CX, 126, w - 20);
    }
    if (s.msgT > 0 && s.msg) {
      ctx.font = '800 18px Nunito, sans-serif';
      const w = Math.min(700, ctx.measureText(s.msg).width + 40);
      rr(ctx, CX - w / 2, H - 150, w, 40, 10); ctx.fillStyle = 'rgba(14,16,22,.85)'; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(s.msg, CX, H - 124, w - 20);
    }
  }

  return { update, draw, done, state: s, say };
}

function drawCross(ctx, y) {
  if (y < -200 || y > H + 100) return;
  ctx.fillStyle = '#44474c'; ctx.fillRect(0, y - 120, W, 110);
  ctx.fillStyle = '#e8c547'; for (let x = 0; x < W; x += 64) ctx.fillRect(x, y - 67, 34, 5);
  ctx.fillStyle = '#eee'; ctx.fillRect(CX - ROAD_W / 2 + 10, y, ROAD_W - 20, 6);
}

function drawCar(ctx, x, y, c, flip) {
  ctx.save(); ctx.translate(x, y); if (flip) ctx.rotate(Math.PI);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-26, -40, 56, 86);
  rr(ctx, -26, -44, 52, 88, 12); ctx.fillStyle = c; ctx.fill();
  rr(ctx, -20, -20, 40, 30, 6); ctx.fillStyle = '#2a3440'; ctx.fill();
  ctx.restore();
}

function drawTruck(ctx, x, y, t, speed) {
  const c = '#8c2f2f';
  const bob = speed > 20 ? Math.sin(t * 30) * 0.8 : 0;
  ctx.save(); ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-34, -60, 74, 140);
  ctx.fillStyle = '#151515'; [[-38, -44], [26, -44], [-38, 40], [26, 40]].forEach(([a, b]) => ctx.fillRect(a, b, 12, 26));
  rr(ctx, -32, -70, 64, 150, 10); ctx.fillStyle = c; ctx.fill();
  rr(ctx, -26, -50, 52, 40, 6); ctx.fillStyle = shade(c, 0.8); ctx.fill();
  ctx.fillStyle = '#9fc6d8'; ctx.fillRect(-24, -62, 48, 12);
  ctx.fillStyle = shade(c, 0.65); ctx.fillRect(-24, 0, 48, 72);
  ctx.fillStyle = '#0003'; ctx.fillRect(-24, 22, 48, 3); ctx.fillRect(-24, 46, 48, 3);
  ctx.fillStyle = '#ffeaa0'; ctx.fillRect(-28, -72, 12, 5); ctx.fillRect(16, -72, 12, 5);
  ctx.fillStyle = '#ff4433'; ctx.fillRect(-28, 76, 10, 4); ctx.fillRect(18, 76, 10, 4);
  ctx.restore();
}
