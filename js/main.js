// Boot, main loop and scene switching.
import { G, resetGame, saveGame, loadGame, settings, restoreChapterSnapshot } from './state.js';
import { input, bindTouch } from './input.js';
import { sfx } from './audio.js';
import { world, loadMap, updateWorld, drawWorld, snapCamera } from './world.js';
import { TILE } from './maps.js';
import { createDrive } from './drive.js';
import * as ui from './ui.js';
import { isTalking } from './dialogue.js';
import { story, initStory, interact, truckKey, onExit, onWrap, beginChapter, resumeChapter } from './story.js';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const stage = document.getElementById('stage');
let scene = 'title';       // title | play | drive
let driveScene = null;
let blockT = 0;
let t = 0;

// ------------------------------------------------------------ layout
function fit() {
  const s = Math.min(window.innerWidth / 960, window.innerHeight / 600);
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
}
window.addEventListener('resize', fit);
fit();

function touchVisible() {
  const want = settings.touch === 'on' || (settings.touch === 'auto' && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
  document.getElementById('touch').hidden = !want;
}
bindTouch(document.getElementById('touch'));
touchVisible();

// ------------------------------------------------------------ API for the story
const api = {
  async drive(dest, opts) {
    if (G.connorMode && opts.lights) opts.lights = opts.lights.map((l) => ({ ...l, mode: 'red' }));
    driveScene = createDrive(opts);
    scene = 'drive';
    ui.setHudVisible(false);
    await ui.fade(false, 300);
    await driveScene.done;
    await ui.fade(true, 300);
    driveScene = null;
    scene = 'play';
    ui.setHudVisible(true);
  },
  mapChanged() { if (world.map) ui.updateHud(world.map.name); },
  save() {
    if (scene === 'title' || !world.map || G.flags.c7_final) return;
    G.x = world.player.x / TILE; G.y = world.player.y / TILE; G.dir = world.player.dir;
    saveGame();
  },
  glitch(ms) {
    stage.classList.add('glitching');
    setTimeout(() => stage.classList.remove('glitching'), ms);
  },
  blockInput(s) { blockT = Math.max(blockT, s); },
  async newGame(connorMode, fromEnding) {
    resetGame({ connorMode: !!connorMode });
    ui.closeScreen();
    scene = 'play';
    await ui.fade(true, fromEnding ? 10 : 300);
    await beginChapter(1);
  },
  toTitle,
};
world.hooks.onExit = onExit;
world.hooks.onWrap = onWrap;
initStory(api);

ui.initUI({
  newGame: (cm) => { sfx.unlock(); api.newGame(cm); },
  async continueGame() {
    sfx.unlock();
    if (!loadGame()) return ui.mainMenu();
    ui.closeScreen();
    await ui.fade(true, 200);
    loadMap(G.map, G.x, G.y, G.dir);
    scene = 'play';
    ui.setHudVisible(true);
    ui.updateHud(world.map.name);
    await ui.fade(false, 300);
    await resumeChapter();
  },
  save: () => api.save(),
  quit: () => toTitle(),
  async restartChapter() {
    const n = restoreChapterSnapshot();
    if (!n) return;
    await ui.fade(true, 300);
    await beginChapter(n);
  },
  touchChanged: touchVisible,
});

function toTitle() {
  scene = 'title';
  ui.setHudVisible(false);
  ui.closeScreen();
  loadMap('yard', 12, 11, 'down');
  ui.fade(false, 400);
  ui.mainMenu();
}

// ------------------------------------------------------------ loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  t += dt;
  blockT = Math.max(0, blockT - dt);

  const modal = ui.isScreenOpen();
  const blocked = story.busy || isTalking() || modal;
  if (blocked) blockT = Math.max(blockT, 0.15);

  if (scene === 'drive' && driveScene) {
    if (!modal) driveScene.update(dt);
    driveScene.draw(ctx, t);
  } else if (world.map) {
    const canMove = scene === 'play' && !blocked && blockT <= 0;
    if (scene === 'title') {
      world.player.x = (12 + Math.sin(t * 0.15) * 6) * TILE;
      world.player.y = 11 * TILE;
      world.cam.x = world.player.x - 480; world.cam.y = 40;
    }
    updateWorld(dt, canMove);
    drawWorld(ctx, t);
    if (scene === 'play') {
      G.playtime += dt;
      if (!blocked && blockT <= 0) {
        if (input.consume('KeyE') && world.target) interact(world.target);
        else if (input.consume('KeyF')) truckKey();
        else if (input.consume('Escape') || input.consume('KeyP')) ui.pauseMenu();
        else if (input.consume('KeyI') || input.consume('Tab')) ui.inventory();
        else if (input.consume('KeyJ')) ui.journal();
      } else if (modal && ['pause', 'journal', 'inventory', 'settings'].includes(ui.screenType()) && input.consume('Escape')) {
        ui.closeScreen();
      }
    }
  }
  rageFx();
  input.endFrame();
  requestAnimationFrame(frame);
}

const fx = document.getElementById('fx');
function rageFx() {
  const r = scene === 'play' ? G.rage : 0;
  fx.style.opacity = settings.fx ? Math.max(0, (r - 40) / 60) : 0;
  const hue = settings.fx && r >= 95 ? Math.sin(t * 2) * 12 : 0;
  cv.style.filter = hue ? `hue-rotate(${hue}deg) saturate(1.2)` : '';
  if (settings.fx && scene === 'play' && r >= 80 && Math.random() < 0.0015) api.glitch(160);
}

// ------------------------------------------------------------ boot
document.fonts && document.fonts.ready.then(() => {});
window.addEventListener('pointerdown', () => sfx.unlock(), { once: true });
toTitle();
snapCamera();
requestAnimationFrame(frame);

// Debug helpers for testing: window.__cs
window.__cs = { G, world, story, api, beginChapter, loadMap, interact, truckKey, onExit, onWrap, drive: () => driveScene && driveScene.state, scene: () => scene };
