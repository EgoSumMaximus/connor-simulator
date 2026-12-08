// Game state, settings and save data.
const SAVE_KEY = 'connorsim.save.v1';
const SET_KEY = 'connorsim.settings.v1';
const META_KEY = 'connorsim.meta.v1';

function fresh() {
  return {
    chapter: 1,
    map: 'house',
    x: 3.5, y: 3.5, dir: 'down',
    flags: {},
    rage: 0,
    eli: 0,          // Eli comparison score
    me: 0,           // Connor comparison score
    inv: [],
    quests: {},      // id -> 'active' | 'done' | 'failed'
    questOrder: [],
    ach: {},
    connorMode: false,
    keysFound: 0,    // post-game key hunt
    playtime: 0,
  };
}

export const G = fresh();

export function resetGame(over = {}) {
  for (const k of Object.keys(G)) delete G[k];
  Object.assign(G, fresh(), over);
}

export const settings = Object.assign(
  { vol: 0.6, text: 'normal', fx: true, touch: 'auto' },
  read(SET_KEY) || {}
);
export function saveSettings() { write(SET_KEY, settings); }

// Meta: things that survive new games (post-game unlocks)
export const meta = Object.assign({ beaten: false, connorModeBeaten: false }, read(META_KEY) || {});
export function saveMeta() { write(META_KEY, meta); }

export function saveGame() { write(SAVE_KEY, G); }
const SNAP_KEY = 'connorsim.chapterstart.v1';
export function snapshotChapter(n) { write(SNAP_KEY, { n, g: JSON.parse(JSON.stringify(G)) }); }
export function restoreChapterSnapshot() {
  const s = read(SNAP_KEY);
  if (!s) return 0;
  resetGame(s.g);
  return s.n;
}
export function hasSave() { return !!read(SAVE_KEY); }
export function loadGame() {
  const s = read(SAVE_KEY);
  if (!s) return false;
  resetGame(s);
  return true;
}
export function deleteSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }

function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }

export const flag = (k) => !!G.flags[k];
export const setFlag = (k, v = true) => { G.flags[k] = v; };
export const num = (k) => G.flags[k] || 0;
export const inc = (k, n = 1) => (G.flags[k] = (G.flags[k] || 0) + n);
export const has = (id) => G.inv.includes(id);

export const RAGE_BANDS = [
  [0, 'Mild confusion'],
  [10, 'Annoyance'],
  [25, 'Frustration'],
  [45, 'Serious irritation'],
  [65, 'Suspicion that something is wrong'],
  [80, 'Complete disbelief'],
  [95, 'ABSOLUTE MELTDOWN'],
];
export function rageBand(r = G.rage) {
  let label = RAGE_BANDS[0][1];
  for (const [min, l] of RAGE_BANDS) if (r >= min) label = l;
  return label;
}
