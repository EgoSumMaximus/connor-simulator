// Locations. Grids are built with small paint helpers; coordinates are in tiles.
// Tile legend:
//  #  interior wall      b  brick (exterior wall)   D  doorway (walkable)
//  .  wood floor         ,  kitchen tile            -  carpet
//  g  grass              d  dirt                    r  asphalt   =  road center line
//  s  sidewalk/concrete  c  corn (solid)            p  dirt path
//  f  factory concrete   y  hazard stripes          m  mall tile
//  k  red carpet         h  office floor            x  void      w  water   t  tree (solid)
export const TILE = 32;
export const SOLID = new Set(['#', 'b', 'c', 't', 'w', 'x']);

function grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
function fill(g, x, y, w, h, ch) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && g[j][i] !== undefined) g[j][i] = ch;
}
function border(g, ch = '#') {
  const h = g.length, w = g[0].length;
  fill(g, 0, 0, w, 1, ch); fill(g, 0, h - 1, w, 1, ch); fill(g, 0, 0, 1, h, ch); fill(g, w - 1, 0, 1, h, ch);
}
const C = (G, n) => G.chapter >= n;

// ---------------------------------------------------------------- HOUSE
function house() {
  const g = grid(24, 14, '.');
  border(g);
  fill(g, 1, 1, 6, 5, '-');           // bedroom
  fill(g, 7, 1, 1, 5, '#'); g[3][7] = '.';
  fill(g, 15, 1, 8, 5, ',');          // kitchen
  fill(g, 14, 1, 1, 5, '#'); g[3][14] = ',';
  fill(g, 1, 6, 22, 1, '#');          // wall between top rooms and living room
  fill(g, 8, 6, 6, 1, '.');           // hall opens to living room
  g[6][18] = ',';                     // kitchen to living room
  g[13][11] = 'D'; g[13][12] = 'D';   // front door
  return {
    name: "Connor's House", indoor: true, grid: g,
    objects: [
      { id: 'bed', kind: 'bed', x: 1, y: 1, w: 2, h: 2, label: 'Bed' },
      { id: 'dresser', kind: 'dresser', x: 4, y: 1, w: 2, h: 1, label: 'Dresser' },
      { id: 'mirror', kind: 'mirror', x: 6, y: 1, w: 1, h: 1, label: 'Mirror' },
      { id: 'tank', kind: 'tank', x: 1, y: 4, w: 2, h: 1, label: 'Lizard Tank' },
      { id: 'pc', kind: 'pc', x: 5, y: 5, w: 2, h: 1, label: 'Computer' },
      { id: 'shoes', kind: 'shelf', x: 9, y: 1, w: 2, h: 1, label: 'Shoe Rack' },
      { id: 'hook', kind: 'hook', x: 12, y: 1, w: 1, h: 1, label: 'Key Hook' },
      { id: 'counter', kind: 'counter', x: 15, y: 1, w: 5, h: 1, label: 'Counter' },
      { id: 'stove', kind: 'stove', x: 20, y: 1, w: 1, h: 1, label: 'Stove' },
      { id: 'fridge', kind: 'fridge', x: 22, y: 1, w: 1, h: 2, label: 'Fridge' },
      { id: 'table', kind: 'table', x: 17, y: 3, w: 3, h: 2, label: 'Kitchen Table' },
      { id: 'rug', kind: 'rug', x: 3, y: 9, w: 4, h: 2, solid: false },
      { id: 'couch', kind: 'couch', x: 3, y: 8, w: 4, h: 1, label: 'Couch' },
      { id: 'tv', kind: 'tv', x: 3, y: 11, w: 4, h: 1, label: 'TV' },
      { id: 'armchair', kind: 'couch', x: 15, y: 8, w: 2, h: 1, label: "Dad's Chair", color: '#6b4f3a' },
      { id: 'bookshelf', kind: 'shelf', x: 20, y: 7, w: 2, h: 1, label: 'Bookshelf' },
      { id: 'plant', kind: 'plant', x: 1, y: 7, w: 1, h: 1, label: 'Plant' },
      { id: 'photos', kind: 'frame', x: 9, y: 7, w: 2, h: 1, label: 'Family Photos', solid: false },
    ],
    npcs: [
      { id: 'mom', x: 18.5, y: 5.5, dir: 'down' },
      { id: 'dad', x: 16, y: 9.6, dir: 'down', when: (G) => !G.flags.dadOut },
      { id: 'levi', x: 9.5, y: 10.5, dir: 'left' },
      { id: 'michael', x: 21.3, y: 3.6, dir: 'left', when: (G) => G.chapter === 6 && G.flags.michaelFridge && !G.flags.c6_leftHouse },
    ],
    exits: [{ id: 'frontdoor', x: 11, y: 13, w: 2, h: 1, to: 'yard', tx: 7.9, ty: 7.2 }],
  };
}

// ---------------------------------------------------------------- YARD
function yard() {
  const g = grid(32, 20, 'g');
  fill(g, 0, 16, 32, 3, 'r'); fill(g, 0, 17, 32, 1, '=');
  fill(g, 7, 6, 3, 10, 'd');          // driveway
  fill(g, 2, 1, 12, 5, 'b');          // house facade
  g[5][7] = 'D'; g[5][8] = 'D';
  fill(g, 27, 0, 5, 15, 'c');         // cornfield edge
  return {
    name: 'Home — Rural Southeastern Indiana', grid: g,
    objects: [
      { id: 'truck', kind: 'truck', x: 7, y: 10, w: 3, h: 2, label: 'Chevy 1500 (F to drive)' },
      { id: 'shed', kind: 'shed', x: 18, y: 2, w: 4, h: 3, label: 'Shed' },
      { id: 'mailbox', kind: 'mailbox', x: 11, y: 15, w: 1, h: 1, label: 'Mailbox' },
      { id: 'tree', kind: 'tree', x: 15, y: 9, w: 2, h: 2, label: 'Big Oak Tree' },
      { id: 'tree2', kind: 'tree', x: 23, y: 11, w: 2, h: 2, label: 'Tree' },
      { id: 'tree3', kind: 'tree', x: 2, y: 9, w: 2, h: 2, label: 'Tree' },
      { id: 'hay', kind: 'hay', x: 24, y: 4, w: 2, h: 1, label: 'Hay Bales' },
      { id: 'grill', kind: 'grill', x: 12, y: 7, w: 1, h: 1, label: 'Grill' },
    ],
    npcs: [
      { id: 'michael', x: 12.5, y: 11.5, dir: 'left', when: (G) => G.chapter === 5 && !G.flags.c5_michaelYard },
    ],
    exits: [{ id: 'housedoor', x: 7, y: 5, w: 2, h: 1, to: 'house', tx: 12, ty: 12.2 }],
    truckSpawn: { x: 11.3, y: 12.6 },
  };
}

// ---------------------------------------------------------------- TOWN
function town() {
  const g = grid(44, 26, 'g');
  fill(g, 0, 12, 44, 3, 'r'); fill(g, 0, 13, 44, 1, '=');
  fill(g, 0, 11, 44, 1, 's'); fill(g, 0, 15, 44, 1, 's');
  fill(g, 3, 9, 10, 2, 's');                                   // gas forecourt
  fill(g, 4, 3, 8, 6, 'b'); g[8][7] = 'D'; g[8][8] = 'D';      // gas station
  fill(g, 15, 4, 7, 5, 'b');                                   // diner
  fill(g, 24, 4, 6, 5, 'b');                                   // thrift
  fill(g, 33, 3, 8, 6, 'b');                                   // town hall
  fill(g, 18, 16, 9, 3, 'd');                                  // gravel lot
  fill(g, 28, 17, 8, 6, 'b');                                  // church
  return {
    name: 'Haskell Ridge, Indiana (pop. 1,412)', grid: g,
    objects: [
      { id: 'gassign', kind: 'bigsign', x: 4, y: 2, w: 8, h: 1, text: 'GAS • SNACKS • BAIT', solid: false },
      { id: 'pump1', kind: 'pump', x: 5, y: 9, w: 1, h: 1, label: 'Gas Pump' },
      { id: 'pump2', kind: 'pump', x: 10, y: 9, w: 1, h: 1, label: 'Gas Pump' },
      { id: 'diner', kind: 'storefront', x: 15, y: 4, w: 7, h: 5, text: "DOT'S DINER", label: "Dot's Diner" },
      { id: 'thrift', kind: 'storefront', x: 24, y: 4, w: 6, h: 5, text: 'THRIFT & BAIT', label: 'Thrift & Bait' },
      { id: 'thriftrack', kind: 'rack', x: 26, y: 9, w: 2, h: 1, label: 'Thrift Rack ($0.50)' },
      { id: 'townhall', kind: 'storefront', x: 33, y: 3, w: 8, h: 6, text: 'TOWN HALL', label: 'Town Hall' },
      { id: 'complaints', kind: 'box', x: 36, y: 9, w: 1, h: 1, label: 'Complaint Box' },
      { id: 'tower', kind: 'watertower', x: 4, y: 17, w: 4, h: 4, label: 'Water Tower', text: 'HASKELL RIDGE' },
      { id: 'goat', kind: 'goat', x: 9, y: 19, w: 1, h: 1, label: 'Goat', when: (G) => G.chapter >= 2 },
      { id: 'bench', kind: 'bench', x: 14, y: 18, w: 2, h: 1, label: 'Bench' },
      { id: 'truck', kind: 'truck', x: 19, y: 16, w: 3, h: 2, label: 'Chevy 1500 (F to drive)' },
      { id: 'mtruck', kind: 'truck', x: 23, y: 16, w: 3, h: 2, label: "Michael's Truck", color: '#3d5a3a', lifted: true },
      { id: 'church', kind: 'storefront', x: 28, y: 17, w: 8, h: 6, text: 'FIRST BAPTIST', label: 'Church', steeple: true },
      { id: 'billboard', kind: 'billboard', x: 37, y: 18, w: 5, h: 2, label: 'Billboard',
        text: (G) => G.chapter >= 6 ? 'ELI. (THAT\'S THE AD.)' : G.chapter >= 3 ? 'CONGRATS ELI!' : 'JESUS LOVES YOU • EXIT 156' },
      { id: 'blocktree', kind: 'tree', x: 40, y: 22, w: 2, h: 2, label: 'Suspiciously Square Tree', square: true },
    ],
    npcs: [
      { id: 'michael', x: 24.5, y: 19, dir: 'up', when: (G) => G.chapter >= 2 && G.chapter <= 5 },
      { id: 'earl', x: 15, y: 19.4, dir: 'up' },
      { id: 'stranger', x: 30.5, y: 10.6, dir: 'down', when: (G) => G.chapter === 5 },
    ],
    exits: [{ id: 'gasdoor', x: 7, y: 8, w: 2, h: 1, to: 'gas', tx: 8, ty: 9 }],
    truckSpawn: { x: 20.5, y: 18.7 },
  };
}

// ---------------------------------------------------------------- GAS STATION
function gas() {
  const g = grid(16, 11, ',');
  border(g);
  g[10][7] = 'D'; g[10][8] = 'D';
  return {
    name: 'Gas Station', indoor: true, grid: g,
    objects: [
      { id: 'cooler', kind: 'cooler', x: 1, y: 1, w: 6, h: 1, label: 'Cooler' },
      { id: 'shelf1', kind: 'shelf', x: 2, y: 4, w: 5, h: 1, label: 'Snack Aisle' },
      { id: 'shelf2', kind: 'shelf', x: 2, y: 7, w: 5, h: 1, label: 'Auto Parts' },
      { id: 'register', kind: 'counter', x: 10, y: 4, w: 4, h: 1, label: 'Register', register: true },
      { id: 'slushie', kind: 'slushie', x: 14, y: 1, w: 1, h: 1, label: 'Slushie Machine' },
      { id: 'cologne', kind: 'shelf', x: 9, y: 1, w: 3, h: 1, label: 'Fragrance Rack (?)' },
      { id: 'atm', kind: 'atm', x: 14, y: 7, w: 1, h: 1, label: 'ATM' },
    ],
    npcs: [{ id: 'brenda', x: 12, y: 3.3, dir: 'down' }],
    exits: [{ id: 'out', x: 7, y: 10, w: 2, h: 1, to: 'town', tx: 8, ty: 10 }],
  };
}

// ---------------------------------------------------------------- FACTORY
function factory() {
  const g = grid(40, 26, 'f');
  border(g);
  fill(g, 1, 8, 9, 1, '#'); g[8][5] = 'f';                 // office partition
  fill(g, 1, 1, 9, 7, 'h');                                  // office floor
  fill(g, 11, 2, 5, 5, 'y'); fill(g, 23, 1, 13, 5, 'y');    // hazard zones
  fill(g, 0, 18, 40, 1, '#'); g[18][19] = 'D'; g[18][20] = 'D';
  fill(g, 1, 19, 38, 6, 'r');                                // parking lot
  g[12][0] = 'D';                                            // break room door
  g[8][39] = 'D';                                            // east hallway door
  return {
    name: 'Tri-State Steel Fabrication — Cincinnati', indoor: true, grid: g,
    objects: [
      { id: 'desk', kind: 'desk', x: 2, y: 2, w: 3, h: 1, label: "Dale's Desk" },
      { id: 'board', kind: 'board', x: 6, y: 1, w: 3, h: 1, label: 'Bulletin Board' },
      { id: 'press', kind: 'machine', x: 12, y: 3, w: 3, h: 3, label: 'Hydraulic Press' },
      { id: 'booth1', kind: 'booth', x: 24, y: 1, w: 3, h: 3, label: 'Booth 1', text: '1' },
      { id: 'booth2', kind: 'booth', x: 28, y: 1, w: 3, h: 3, label: 'Booth 2', text: '2' },
      { id: 'booth', kind: 'booth', x: 32, y: 1, w: 3, h: 3, label: 'Booth 3 (yours)', text: '3' },
      { id: 'conveyor', kind: 'conveyor', x: 12, y: 10, w: 15, h: 2, label: 'Conveyor' },
      { id: 'rack', kind: 'shelf', x: 30, y: 10, w: 6, h: 1, label: 'Steel Rack' },
      { id: 'grinder', kind: 'machine', x: 32, y: 14, w: 2, h: 2, label: 'Grinder', small: true },
      { id: 'timeclock', kind: 'timeclock', x: 17, y: 17, w: 1, h: 1, label: 'Time Clock' },
      { id: 'eotm', kind: 'frame', x: 22, y: 17, w: 2, h: 1, label: 'Employee of the Month', solid: true },
      { id: 'truck', kind: 'truck', x: 17, y: 21, w: 3, h: 2, label: 'Chevy 1500 (F to drive)' },
      { id: 'elicar', kind: 'car', x: 24, y: 21, w: 3, h: 2, label: "Eli's Car", when: (G) => C(G, 3) },
      { id: 'spot1', kind: 'spot', x: 23, y: 19, w: 1, h: 1, label: 'Parking Spot Sign' },
      { id: 'spot2', kind: 'spot', x: 28, y: 19, w: 1, h: 1, label: 'Parking Spot Sign' },
      { id: 'spot3', kind: 'spot', x: 33, y: 19, w: 1, h: 1, label: 'Parking Spot Sign' },
      { id: 'cones', kind: 'cone', x: 8, y: 22, w: 1, h: 1, label: 'Traffic Cone' },
    ],
    npcs: [
      { id: 'dale', x: 4.5, y: 4.5, dir: 'down' },
      { id: 'rick', x: 22, y: 8.5, dir: 'left' },
      { id: 'eli', x: 19.5, y: 13.5, dir: 'down', when: (G) => G.chapter === 3 && G.flags.eliFactory },
      { id: 'michael', x: 36.5, y: 16, dir: 'left', when: (G) => G.chapter === 6 },
    ],
    exits: [
      { id: 'breakdoor', x: 0, y: 12, w: 1, h: 1, to: 'breakroom', tx: 11.6, ty: 5.5 },
      { id: 'halldoor', x: 39, y: 8, w: 1, h: 1, to: 'hallway', tx: 1.8, ty: 3.5 },
    ],
    truckSpawn: { x: 18.5, y: 20.2 },
  };
}

// ---------------------------------------------------------------- BREAK ROOM
function breakroom() {
  const g = grid(14, 10, ',');
  border(g);
  g[5][13] = 'D'; g[5][0] = 'D';
  return {
    name: 'Break Room', indoor: true, grid: g,
    objects: [
      { id: 'vending', kind: 'vending', x: 2, y: 1, w: 2, h: 1, label: 'Vending Machine' },
      { id: 'coffee', kind: 'coffee', x: 5, y: 1, w: 1, h: 1, label: 'Coffee Maker' },
      { id: 'bfridge', kind: 'fridge', x: 7, y: 1, w: 1, h: 2, label: 'Break Room Fridge' },
      { id: 'micro', kind: 'counter', x: 8, y: 1, w: 3, h: 1, label: 'Microwave', micro: true },
      { id: 'btable', kind: 'table', x: 5, y: 5, w: 4, h: 2, label: 'Table' },
      { id: 'bsign', kind: 'sign', x: 11, y: 1, w: 2, h: 1, label: 'Sign', solid: false,
        text: (G) => (G.chapter === 7 ? `BREAK ROOM #${(G.flags.brLoops || 0) + 1}` : 'BREAK ROOM') },
      { id: 'poster', kind: 'frame', x: 1, y: 7, w: 2, h: 1, label: 'Motivational Poster', solid: false },
    ],
    npcs: [],
    exits: [
      { id: 'beast', x: 13, y: 5, w: 1, h: 1, to: 'factory', tx: 1.7, ty: 12.5 },
      { id: 'bwest', x: 0, y: 5, w: 1, h: 1, to: 'factory', tx: 1.7, ty: 12.5 },
    ],
  };
}

// ---------------------------------------------------------------- HALLWAY (grows)
function hallway(G) {
  const L = 18 + 14 * Math.min(G.flags.hallVisits || 0, 6);
  const g = grid(L, 7, 'f');
  border(g);
  g[3][0] = 'D'; g[3][L - 1] = 'D';
  const posters = ['SAFETY FIRST', '0 DAYS SINCE THIS HALLWAY WAS THIS LONG', 'ELI WOULD BE DONE BY NOW', 'KEEP WALKING', 'ARE YOU SURE?', 'HALFWAY? (NO)', 'TRUST THE PROCESS', 'BET.'];
  const objects = [];
  for (let i = 0, x = 4; x < L - 4; x += 7, i++) {
    objects.push({ id: 'hp' + i, kind: 'sign', x, y: 1, w: 3, h: 1, solid: false, text: posters[i % posters.length], label: 'Poster' });
  }
  objects.push({ id: 'hlen', kind: 'sign', x: 2, y: 5, w: 3, h: 1, solid: false, text: `LENGTH: ${L * 3} FT`, label: 'Sign' });
  return {
    name: 'East Hallway', indoor: true, grid: g, objects,
    npcs: [{ id: 'michael', x: 3.5, y: 4.6, dir: 'right', when: (G) => G.flags.hallMichael && !G.inv.includes('chair') }],
    exits: [
      { id: 'hwest', x: 0, y: 3, w: 1, h: 1, to: 'factory', tx: 37.8, ty: 8.5 },
      { id: 'heast', x: L - 1, y: 3, w: 1, h: 1, to: 'hallway', tx: 1.8, ty: 3.5 },
    ],
  };
}

// ---------------------------------------------------------------- CORNFIELD (wraps)
function cornfield() {
  const g = grid(34, 24, 'c');
  for (const r of [3, 11, 19]) fill(g, 0, r, 34, 2, 'p');
  for (const c of [4, 16, 28]) fill(g, c, 0, 2, 24, 'p');
  fill(g, 13, 8, 8, 6, 'p');
  return {
    name: 'A Cornfield', grid: g, wrap: true, spawn: { x: 14.5, y: 12.5 },
    objects: [
      { id: 'scarecrow', kind: 'scarecrow', x: 16, y: 9, w: 2, h: 1, label: 'Scarecrow' },
      { id: 'milesign', kind: 'sign', x: 6, y: 5, w: 2, h: 1, solid: false, label: 'Sign',
        text: (G) => `MILE ${(G.flags.cornLoops || 0) + 1}` },
      { id: 'corngate', kind: 'gate', x: 16, y: 0, w: 2, h: 1, label: 'A Gate That Was Not There Before', solid: false,
        when: (G) => G.flags.cornGate },
    ],
    npcs: [{ id: 'michael', x: 19.5, y: 12.5, dir: 'left', when: (G) => G.chapter === 7 && G.flags.c7_corn && !G.flags.c7_cornDone }],
    exits: [{ id: 'cornexit', x: 16, y: 0, w: 2, h: 1, to: '@corn', when: (G) => G.flags.cornGate }],
  };
}

// ---------------------------------------------------------------- MALL
function mall(G) {
  const g = grid(40, 24, 'm');
  border(g);
  fill(g, 26, 1, 13, 7, 'h');                     // corporate office
  fill(g, 25, 1, 1, 8, '#'); fill(g, 25, 8, 14, 1, '#');
  fill(g, 0, 18, 40, 1, '#'); g[18][19] = 'D'; g[18][20] = 'D';
  fill(g, 1, 19, 38, 4, 'r');
  const eli7 = G.chapter === 7;
  const store = (x, name, eliName) => ({ id: 'store' + x, kind: 'storefront', x, y: 1, w: 5, h: 3, text: eli7 ? eliName : name, label: eli7 ? eliName : name });
  return {
    name: eli7 ? 'ELI MALL' : 'Tri-County Mall', indoor: true, grid: g,
    objects: [
      store(2, 'SHOE BARN', "ELI'S"),
      store(8, 'CINNA-MAN', 'ELI 2'),
      store(14, 'GAME VAULT', 'ELI & SONS'),
      store(20, 'SUNGLASS SHACK', "ELI'S ELI"),
      { id: 'corpsign', kind: 'bigsign', x: 26, y: 9, w: 12, h: 1, solid: false, text: eli7 ? 'ELI HOLDINGS' : (G.chapter >= 6 && G.flags.eliCEO ? 'ELI CORP (FORMERLY EVERYTHING)' : 'CORPORATE OFFICES — INTERVIEWS') },
      { id: 'door1', kind: 'door', x: 27, y: 8, w: 1, h: 1, label: 'Door: "Interview"' },
      { id: 'door2', kind: 'door', x: 31, y: 8, w: 1, h: 1, label: 'Door: "Also Interview"' },
      { id: 'door3', kind: 'door', x: 35, y: 8, w: 1, h: 1, label: 'Door: "Definitely Interview"' },
      { id: 'rdesk', kind: 'desk', x: 28, y: 4, w: 3, h: 1, label: 'Reception Desk' },
      { id: 'idesk', kind: 'desk', x: 33, y: 3, w: 3, h: 1, label: 'Interview Desk' },
      { id: 'officeexit', kind: 'door', x: 37, y: 6, w: 1, h: 1, label: 'Exit to Mall' },
      { id: 'fountain', kind: 'fountain', x: 16, y: 9, w: 4, h: 3, label: 'Fountain' },
      { id: 'stage', kind: 'stage', x: 2, y: 11, w: 8, h: 4, label: 'Stage', text: G.chapter >= 6 ? 'ELI APPRECIATION' : 'OPEN MIC SAT' },
      { id: 'lostfound', kind: 'kiosk', x: 32, y: 13, w: 3, h: 2, label: 'Lost & Found', text: 'LOST & FOUND' },
      { id: 'foodtable1', kind: 'table', x: 22, y: 13, w: 2, h: 2, label: 'Food Court Table' },
      { id: 'foodtable2', kind: 'table', x: 26, y: 13, w: 2, h: 2, label: 'Food Court Table' },
      { id: 'kiosk', kind: 'kiosk', x: 12, y: 14, w: 3, h: 2, label: 'Phone Case Kiosk', text: 'CASES' },
      { id: 'escalator', kind: 'escalator', x: 36, y: 10, w: 3, h: 3, label: 'Escalator UP', when: (G) => G.chapter === 7 },
      { id: 'truck', kind: 'truck', x: 18, y: 20, w: 3, h: 2, label: 'Chevy 1500 (F to drive)' },
    ],
    npcs: [
      { id: 'recept', x: 29.5, y: 3, dir: 'down' },
      { id: 'hargrove', x: 34.5, y: 2.2, dir: 'down', when: (G) => !G.flags.eliCEO },
      { id: 'eli', x: 34.5, y: 2.2, dir: 'down', when: (G) => G.chapter === 6 && G.flags.eliCEO && !G.flags.ceremonyStart },
      { id: 'announcer', x: 5.5, y: 12.2, dir: 'down', when: (G) => G.chapter === 6 },
      { id: 'eli', x: 11.2, y: 13.6, dir: 'left', when: (G) => G.chapter === 6 && G.flags.ceremonyStart },
      { id: 'michael', x: 18, y: 8.4, dir: 'down', when: (G) => G.chapter === 6 && !G.flags.c6_fountainMike },
    ],
    exits: [],
    truckSpawn: { x: 19.5, y: 19.6 },
  };
}

// ---------------------------------------------------------------- ELI'S HOUSE
function eliHouse() {
  const g = grid(28, 18, 'g');
  fill(g, 3, 1, 22, 6, 'b');
  fill(g, 10, 7, 8, 10, 's');
  fill(g, 0, 17, 28, 1, 'r');
  return {
    name: "Eli's House (somehow)", grid: g,
    objects: [
      { id: 'mansion', kind: 'mansion', x: 3, y: 1, w: 22, h: 6, label: "Eli's House" },
      { id: 'elidoor', kind: 'door', x: 13, y: 6, w: 2, h: 1, label: 'Front Door (retinal scanner)' },
      { id: 'elicar', kind: 'car', x: 15, y: 10, w: 3, h: 2, label: "Eli's Car", gold: true },
      { id: 'podium', kind: 'podium', x: 11, y: 9, w: 1, h: 1, label: 'Podium', when: (G) => G.chapter === 4 },
      { id: 'statue', kind: 'statue', x: 21, y: 9, w: 2, h: 2, label: 'Statue of Eli' },
      { id: 'hedge1', kind: 'tree', x: 5, y: 9, w: 2, h: 2, label: 'Hedge shaped like Eli', square: true },
      { id: 'truck', kind: 'truck', x: 9, y: 13, w: 3, h: 2, label: 'Chevy 1500 (F to drive)' },
    ],
    npcs: [
      { id: 'eli', x: 14, y: 8.6, dir: 'down' },
      { id: 'official', x: 11.5, y: 10.4, dir: 'right', when: (G) => G.chapter === 4 && !G.flags.medalDone },
    ],
    exits: [],
    truckSpawn: { x: 12.8, y: 15.4 },
  };
}

// ---------------------------------------------------------------- DEV HQ
function hq() {
  const g = grid(22, 16, 'h');
  border(g);
  fill(g, 10, 4, 2, 11, 'k');
  return {
    name: 'Developer Headquarters', indoor: true, grid: g,
    objects: [
      { id: 'bigdesk', kind: 'bigdesk', x: 8, y: 2, w: 6, h: 2, label: 'The Desk' },
      { id: 'server1', kind: 'server', x: 1, y: 1, w: 1, h: 3, label: 'Server Rack' },
      { id: 'server2', kind: 'server', x: 2, y: 1, w: 1, h: 3, label: 'Server Rack' },
      { id: 'server3', kind: 'server', x: 20, y: 1, w: 1, h: 3, label: 'Server Rack' },
      { id: 'whiteboard', kind: 'whiteboard', x: 15, y: 1, w: 4, h: 1, label: 'Whiteboard' },
      { id: 'dev1', kind: 'devdesk', x: 2, y: 7, w: 3, h: 2, label: 'Desk: "Level Design"' },
      { id: 'dev2', kind: 'devdesk', x: 2, y: 11, w: 3, h: 2, label: 'Desk: "Connor Suffering Dept."' },
      { id: 'dev3', kind: 'devdesk', x: 17, y: 7, w: 3, h: 2, label: 'Desk: "Michael Placement"' },
      { id: 'dev4', kind: 'devdesk', x: 17, y: 11, w: 3, h: 2, label: 'Desk: "Traffic Light Control"' },
    ],
    npcs: [
      { id: 'eli', x: 11, y: 1.6, dir: 'down' },
      { id: 'michael', x: 13.8, y: 9, dir: 'left', when: (G) => G.flags.hqMichael },
    ],
    exits: [],
    spawn: { x: 11, y: 13.8 },
  };
}

const BUILDERS = { house, yard, town, gas, factory, breakroom, hallway, cornfield, mall, eli_house: eliHouse, hq };

export function buildMap(id, G) {
  const b = BUILDERS[id];
  if (!b) throw new Error('Unknown map ' + id);
  const m = b(G);
  m.id = id;
  m.h = m.grid.length;
  m.w = m.grid[0].length;
  for (const o of m.objects) if (o.solid === undefined) o.solid = true;
  return m;
}

export const DESTINATIONS = {
  yard: 'Home',
  town: 'Haskell Ridge (town)',
  factory: 'Factory (Cincinnati)',
  mall: 'Tri-County Mall',
  eli_house: "Eli's House",
};
