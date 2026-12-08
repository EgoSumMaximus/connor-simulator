// Chapter 7: Who Made This Game?
import * as K from '../kit.js';
import { G } from '../state.js';

const { say, C, N, quest, done, give, has, take, rage } = K;
const f = () => G.flags;

export default {
  async start() {
    f().cornGate = false;
    f().cornLoops = 0;
    f().brLoops = 0;
    quest('c7_out');
    await K.drive('cornfield', {
      dest: 'Cincinnati', endless: true, exitAt: 3400, scenery: 'rural', maxSpeed: 620,
      gps: [
        { at: 300, text: 'GPS: Recalculating...' },
        { at: 900, text: 'GPS: Recalculating... recalculating...' },
        { at: 1700, text: 'GPS: There is no Cincinnati.', dur: 5 },
        { at: 2600, text: 'GPS: There was never a Cincinnati.', dur: 5 },
      ],
      billboards: [
        { at: 500, text: 'CINCINNATI 1 MI' },
        { at: 1100, text: 'CINCINNATI 1 MI', side: 'left' },
        { at: 1600, text: 'HAVE YOU TRIED BEING ELI?' },
        { at: 2100, text: 'RAMSEY ENGINEERING: DUCT TAPE SINCE 2007', side: 'left', bg: '#5d6b3a', fg: '#fff' },
        { at: 2600, text: 'CINCINNATI 1 MI' },
        { at: 3100, text: 'YOU ARE STILL DRIVING', bg: '#111', fg: '#ff5a5a' },
        { at: 3600, text: 'PRESS F. PLEASE.', side: 'left', bg: '#111', fg: '#ffd54a' },
      ],
      onGps: (g) => { if (g.at === 1700) K.rage(2, 'There is no Cincinnati.'); },
    });
  },

  destinations() { return []; },

  on: {
    async michael() {
      if (G.map === 'cornfield') {
        if (f().cornGate) return say('michael', 'North. Go on.');
        await N('Michael is standing in the corn, dressed as a scarecrow. He has been dressed as a scarecrow this whole time, possibly.');
        await C('Michael. What is happening.');
        await say('michael', 'Reality\'s fallin\' apart, bud. Happens every so often. Usually on a Sunday.');
        await C('How do I get out?');
        await say('michael', 'Redneck Engineering: you walk north real confident. That\'s it. That\'s the engineering.');
        await say('michael', 'Bet.');
        f().cornGate = true;
        f().c7_cornDone = true;
        await N('The gate glows at the north end of the field.');
        return;
      }
      if (G.map === 'hq') return say('michael', 'Bet.');
      return 'pass';
    },
    async scarecrow() { return N('This scarecrow is NOT Michael. You check its face. It\'s a pumpkin with "ELI" carved in it.'); },
    async vending() {
      if (G.map !== 'breakroom') return 'pass';
      if (has('exit')) return N('You already have the EXIT. Use it on a door.');
      if ((f().brLoops || 0) < 2) { await N('Every slot says "B4." Every B4 is sold out.'); return rage(1, 'B4 is always sold out.'); }
      await N('Every slot is now labeled "EXIT (1)". Price: FREE. You press B4.');
      await N('A small folded door drops into the tray. You unfold it. It\'s a door.');
      give('exit');
      await N('Use it on either break room door.');
    },
    async bigdesk() { return finale(); },
    async eli() { if (G.map === 'hq') return finale(); return 'pass'; },
    async escalator() {
      await N('You ride the escalator up. There is no second floor. You keep going up anyway.');
      await K.goto('hq', 11, 13.8, 'up');
    },
  },

  async exit(e) {
    if (e.id === 'cornexit') {
      await K.goto('breakroom', 11.6, 5.5, 'left');
      await N('You step through the gate and come out in... the factory break room. The sign says BREAK ROOM #1.');
      return false;
    }
    if (e.id === 'beast' || e.id === 'bwest') {
      if (has('exit')) {
        take('exit');
        await K.goto('mall', 19.6, 16.6, 'up');
        await N('You press the folded door against the break room door. Both doors open into a mall.');
        await N('It\'s the Tri-County Mall. Except every store is named Eli. There\'s an escalator on the east side that wasn\'t there before.');
        return false;
      }
      const n = K.inc('brLoops');
      await K.goto('breakroom', e.id === 'beast' ? 1.6 : 11.6, 5.5, e.id === 'beast' ? 'right' : 'left');
      await N(`You walk through the door into the break room. BREAK ROOM #${n + 1}. The coffee is still burnt.`);
      await rage(2, 'Infinite break room.');
      if (n === 2) await N('The vending machine just made a noise. It sounded like it said "B4."');
      return false;
    }
    return true;
  },

  async wrap() {
    const n = K.inc('cornLoops');
    if (n === 1) await N('The sign says "MILE 2." The sign has always said "MILE 2."');
    if (n === 2) await N('Somewhere in the corn, Michael is whistling.');
    K.getApi().mapChanged();
  },

  async enter(map) {
    if (map === 'cornfield' && !f().c7_corn) {
      f().c7_corn = true;
      await N('You get out of the truck. You turn around. The truck is gone. The highway is gone. It\'s corn.');
      await N('Of course it\'s corn.');
      await rage(2, 'Corn.');
    }
    if (map === 'hq' && !f().c7_hq) {
      f().c7_hq = true;
      done('c7_out');
      quest('c7_eli');
      await N('Developer Headquarters. Server racks. Whiteboards. Desks labeled with your suffering.');
      await N('At the far end, behind a very large desk, someone is waiting.');
    }
  },
};

async function finale() {
  if (f().c7_final) return 'pass';
  f().c7_final = true;
  K.face('eli');
  await say('eli', 'Hey, Connor. You made it. Took you a while. The hallway, right?');
  const c = await K.ask('Eli is sitting behind the desk. Of course he is.', ['Why?', 'Wait a minute.', 'Get out of here.']);
  if (c === 0) await C('Why? The keys. The lights. The hallway. The MILK. Why?');
  if (c === 1) { await C('Wait a minute.'); await C('Wait a MINUTE. Why?'); }
  if (c === 2) { await C('Get out of here.'); await C('No. Actually. Explain. Why?'); }
  await say('eli', 'You really want to know?');
  await N('Eli slides a plain manila folder across the desk. He opens it.');
  await N('Inside is a single piece of paper.');
  await K.ui_.bigReveal("BECAUSE IT'S FUNNY.");
  G.rage = 100;
  K.ui_.toast('RAGE: 100%', 'rage', 'ABSOLUTE MELTDOWN');
  K.shake(14); K.glitch(1200);
  K.ui_.updateHud();
  await N('...');
  f().hqMichael = true;
  K.getApi().mapChanged();
  await N('A door you didn\'t notice opens. Michael walks in, eating a pudding cup.');
  await say('michael', 'Bet.');
  done('c7_eli');
  K.ach('credits');
  await K.getApi().ending();
}
