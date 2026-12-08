// Chapter 1: Just Another Tuesday. Everything is normal. Completely normal.
import * as K from '../kit.js';
import { G } from '../state.js';

const { say, C, N, quest, done, active, give, has, rage } = K;
const f = () => G.flags;

export default {
  async start() {
    await N('Tuesday. 5:12 AM. Your alarm is going off.');
    quest('c1_wake');
  },

  destinations() { return ['factory']; },

  on: {
    async bed() {
      if (f().awake) return N('You are already up. The bed is still warm. Tempting.');
      const c = await K.ask('Your alarm is going off.', ['Get up.', 'Snooze (5 more minutes).']);
      if (c === 1) { await N('You hit snooze. The alarm goes off again immediately, slightly louder.'); await C('...Bet. Fine.'); }
      f().awake = true;
      await N('You get up. Floor is cold. Normal Tuesday.');
      done('c1_wake');
      quest('c1_dress');
      quest('c1_lizard');
    },
    async dresser() {
      if (!f().awake) return N('You should probably get out of bed first.');
      if (f().dressed) return N('You are already dressed. Jeans and a T-shirt. The uniform.');
      f().dressed = true;
      await N('Blue jeans. Grey T-shirt. You\'re dressed.');
      done('c1_dress');
      quest('c1_keys');
    },
    async tank() {
      if (G.quests.c1_lizard !== 'active') return 'pass';
      await N('You drop a cricket in the tank. The lizard eats it in one snap and looks at you with mild respect.');
      done('c1_lizard');
    },
    async hook() {
      if (has('keys')) return N('An empty key hook. Your keys are in your pocket.');
      if (!f().dressed) return N('Your truck keys are on the hook. Where they always are. Get dressed first.');
      give('keys');
      done('c1_keys');
      quest('c1_leave');
    },
    async fridge() { return N('Milk, eggs, leftover chili, and your lunch in a Cool Whip container. Normal fridge things.'); },
    async truck() { return 'pass'; },
    async dale() {
      if (G.map !== 'factory') return 'pass';
      if (active('c1_talk')) {
        await say('dale', 'Morning, Connor. Booth 3\'s yours today. We got a run of brackets for the trailer order.');
        await C('Bet.');
        await say('dale', 'Three good ones and you can go home early. Clock out at the time clock by the door.');
        done('c1_talk'); quest('c1_work');
        return;
      }
      return 'pass';
    },
    async rick() {
      if (active('c1_talk')) {
        await say('rick', 'Bengals gonna break your heart again this year?');
        await C('Every year.');
        await say('rick', 'Every year, brother. Dale\'s looking for you, by the way. Booth 3.');
        done('c1_talk'); quest('c1_work');
        return;
      }
      return 'pass';
    },
    async booth() {
      if (!G.quests.c1_work) return N('Booth 3. Your booth. Check in with somebody first.');
      if (G.quests.c1_work === 'done') return N('Done for the day.');
      const w = G.flags.c1_welds || 0;
      if (w >= 3) return N('Three good brackets. Go clock out.');
      await weldRun(3 - w);
    },
    async timeclock() {
      if (!G.quests.c1_work) return N('The time clock. You punched in already. You think.');
      if ((G.flags.c1_welds || 0) < 3) return N('You can\'t clock out yet. Brackets first.');
      await N('You punch out. The time clock prints your card.');
      await N('It says: "GOODBYE, CONNOR :)"');
      await C('...Huh.');
      await rage(3, 'The time clock has never used a smiley face before.');
      done('c1_work');
      await K.ui_.endOfDay('End of Day 1', [
        'A normal workday. You drove home with the windows down.',
        `Brackets welded: ${G.flags.c1_welds}. Rage: ${Math.round(G.rage)}%. Feeling: pretty good, honestly.`,
        'Tomorrow will probably be normal too.',
      ]);
      await K.nextChapter();
    },
  },

  async exit(e) {
    if (e.id === 'frontdoor') {
      if (!f().dressed) { await N('You are not walking out in pajamas.'); return false; }
      if (!has('keys')) { await N('You need your keys. They\'re on the hook, like always.'); return false; }
      if (active('c1_leave')) { done('c1_leave'); quest('c1_drive'); }
    }
    if (e.id === 'halldoor') { await N('The east hallway door. It\'s a closet. Mops and a single roller skate.'); return false; }
    return true;
  },

  async drive(dest) {
    if (dest !== 'factory') return false;
    await K.drive('factory', {
      dest: 'Cincinnati', scenery: 'mixed', length: 3200,
      lights: [{ at: 1300, mode: 'green' }, { at: 2400, mode: 'green' }],
      gps: [{ at: 200, text: 'Radio: "...clear skies, 62 degrees, light traffic on 50..."' }],
      billboards: [{ at: 900, text: 'JESUS LOVES YOU' }, { at: 1900, text: 'SKYLINE CHILI', side: 'left' }],
    });
    return true;
  },

  async enter(map) {
    if (map === 'factory' && active('c1_drive')) {
      done('c1_drive');
      quest('c1_talk');
      await N('Tri-State Steel Fabrication. 5:54 AM. Six minutes early.');
    }
  },
};

async function weldRun(left) {
  const r = await K.weld({ rounds: left, title: 'Weld the trailer bracket', done: G.flags.c1_welds || 0 });
  G.flags.c1_welds = (G.flags.c1_welds || 0) + left;
  K.meUp(Math.round(r.avg), 'Solid welding');
  await N(r.avg >= 70 ? 'Clean beads. Dale walks by and nods. That\'s the highest honor at this factory.' : 'Not your best, but they\'ll hold. Probably.');
  await N('Brackets done. Time to clock out.');
}
