// Chapter 3: The World Has Favorites. Enter Eli.
import * as K from '../kit.js';
import { G } from '../state.js';
import { autoMorning, needMorning, redLights } from './shared.js';

const { say, C, N, quest, done, active, give, has, rage, eliUp } = K;
const f = () => G.flags;

export default {
  async start() {
    await N('Thursday. 5:12 AM. Somewhere nearby, a man named Eli is already awake. And he woke up better.');
    quest('c3_work');
  },

  destinations() { return ['factory', 'town']; },

  on: {
    async bed() { return autoMorning(); },
    async dresser() { return autoMorning(); },
    async hook() { if (!f().awake) return N('Get up first.'); if (has('keys')) return N('Keys: on you. Hook: empty. Order: restored.'); give('keys'); return N('Your keys are on the hook. Huh. Normal.'); },
    async table() {
      if (f().c3_paper) return N('LOCAL MAN ELI PARKS CAR. You read it again. It doesn\'t get better.');
      f().c3_paper = true;
      await N('The newspaper. Front page, above the fold:');
      await N('"LOCAL MAN ELI PARKS CAR. \'Flawless,\' say witnesses. \'I wept,\' says one."');
      await C('Get out of here.');
      await rage(2, 'Front page news: parking.');
      eliUp(300, 'Parked');
    },
    async dale() {
      if (G.map !== 'factory') return 'pass';
      if (!f().c3_meeting) return meeting();
      if (active('showdown')) return showdown();
      return 'pass';
    },
    async rick() {
      if (G.map !== 'factory' || !f().c3_meeting || f().c3_rick) return 'pass';
      f().c3_rick = true;
      await say('rick', 'You see Eli? Greatest man alive.');
      const c = await K.ask('', ['He doesn\'t even work here.', 'Greatest man alive?', 'Bet.']);
      if (c === 0) await say('rick', 'Imagine how good he\'d be if he did.');
      else if (c === 1) await say('rick', 'Heard he welded a bridge with his mind. Then he un-welded it, because it was in the wrong spot. Then he welded it with his mind again.');
      else { await C('Bet.'); await say('rick', 'Exactly. Bet.'); }
      await rage(3, 'An NPC called Eli the greatest man alive.');
    },
    async eli() {
      if (!f().c3_card) {
        f().c3_card = true;
        await say('eli', 'Connor! Hey man. Big fan of your work.');
        await C('...You know what I do?');
        await say('eli', 'No. Here, take my card. I started a business this morning. It\'s already public.');
        give('card');
        eliUp(1000, 'IPO before lunch');
        return;
      }
      return 'pass';
    },
    async booth() {
      if (!f().c3_meeting) return N('Dale\'s holding a meeting first. He\'s in his office.');
      if (G.quests.merit !== 'active') return N('Booth 3. You did your five. Go see Dale.');
      const w = f().c3_welds || 0;
      if (w >= 5) return N('Five brackets. Best work you\'ve ever done. Clock out.');
      const r = await K.weld({ rounds: 5 - w, title: 'Work hard for an entire day (5 brackets)', done: w });
      f().c3_welds = 5;
      K.meUp(Math.round(r.avg * 2), 'Working hard');
      await N('Five brackets. Every bead perfect. You might actually get noticed today.');
    },
    async timeclock() {
      if (G.quests.merit !== 'active' || (f().c3_welds || 0) < 5) return N('Not done yet.');
      await N('You go to punch out. There\'s a note stapled to your time card.');
      await N('COMPLAINT: "Welds too consistent. Made the rest of us look bad." — Anonymous (Eli)');
      await C('He doesn\'t even work here!');
      give('complaint');
      give('nothing');
      done('merit');
      K.ach('merit');
      await rage(4, 'Worked hard all day. Got a complaint.');
      await N('Dale is waving at you from his office. Something about a "showdown."');
      quest('showdown');
    },
  },

  async exit(e) {
    if (e.id === 'halldoor') { await N('The closet door won\'t open. It\'s humming.'); return false; }
    return needMorning(e);
  },

  async drive(dest) {
    if (dest === 'factory') {
      await K.drive('factory', {
        dest: 'Cincinnati', scenery: 'mixed', length: 2800,
        lights: [{ at: 900, mode: 'red' }, { at: 1900, mode: 'green' }],
        gps: [{ at: 300, text: 'Radio: "...and congratulations to local man Eli, who did something today..."', dur: 5 }],
        billboards: [{ at: 1200, text: 'CONGRATS ELI!' }, { at: 2200, text: 'ELI: HE DID IT', side: 'left' }],
        ...redLights(),
      });
      return true;
    }
    return false;
  },

  async enter(map) {
    if (map === 'factory' && !f().c3_arrive) {
      f().c3_arrive = true;
      await N('Your usual parking spot has a new sign. The other spots look... open. For now.');
      await N('Dale is holding a morning meeting in his office.');
    }
  },
};

async function meeting() {
  f().c3_meeting = true;
  await say('dale', 'Alright, everybody, quick meeting. Employee of the Month.');
  await N('You stand up a little straighter. You\'ve had a good month.');
  await say('dale', 'This month\'s Employee of the Month goes to...');
  f().eliFactory = true;
  K.shake(4);
  await N('The door opens. A man walks in. He is glowing slightly. Nobody comments on the glow.');
  await say('dale', '...Eli!');
  await say('eli', 'Thanks, guys. Honestly, I just showed up.');
  await C('Wait a minute. Does he work here?');
  await say('dale', 'Not technically.');
  await rage(5, 'Eli got Employee of the Month. He does not work here.');
  eliUp(500, 'Employee of the Month');
  done('c3_work');
  quest('merit');
  await say('dale', 'Connor, Booth 3. Five brackets today. Big order.');
}

async function showdown() {
  await say('dale', 'Connor! The Annual Welding Showdown. You\'re entered.');
  await C('I didn\'t enter.');
  await say('dale', 'Michael Ramsey entered you. Doesn\'t work here either. It\'s been a weird week.');
  await say('eli', 'Good luck, man. Genuinely.');
  const r = await K.weld({ rounds: 3, title: 'THE WELDING SHOWDOWN', rival: 'eli' });
  K.meUp(Math.round(r.avg), 'Showdown');
  await say('dale', `Connor: ${Math.round(r.scores.reduce((a, b) => a + b, 0))} points. Very, very good. Best I\'ve seen.`);
  await say('dale', `Eli: ${Math.round(r.scores.reduce((a, b) => a + b, 0) + 22)} points.`);
  await C('He didn\'t weld anything!');
  await say('dale', 'He was here, Connor. He was present.');
  await say('eli', 'Good game, man. Genuinely. You were so close.');
  eliUp(2000, 'Won the showdown (didn\'t weld)');
  K.ach('second');
  done('showdown');
  await rage(6, 'Lost a welding competition to a man who did not weld.');
  await K.ui_.endOfDay('End of Day 3', [
    'Employee of the Month: Eli. Showdown champion: Eli. Parking: Eli.',
    `Eli comparison score: Eli ${G.eli.toLocaleString()}, Connor ${G.me.toLocaleString()}.`,
    'The world has favorites. It is not you.',
  ]);
  await K.nextChapter();
}
