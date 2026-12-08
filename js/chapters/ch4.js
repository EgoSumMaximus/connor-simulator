// Chapter 4: Indiana Is No Longer Geographically Stable.
import * as K from '../kit.js';
import { G } from '../state.js';
import { autoMorning, needMorning, redLights } from './shared.js';

const { say, C, N, quest, done, active, give, has, rage, eliUp } = K;
const f = () => G.flags;

export default {
  async start() {
    await N('Friday. 5:12 AM. Levi left his old phone on your nightstand with a note: "GPS APP. U WILL NEED IT. TRUST."');
    give('phone');
    quest('c4_work');
  },

  destinations() {
    if (G.map === 'eli_house') return ['factory'];
    return ['factory', 'town'];
  },

  on: {
    async bed() { return autoMorning('You get up. Outside your window, the cornfield is slightly closer to the house than yesterday.'); },
    async dresser() { return autoMorning(); },
    async eli() {
      if (G.map === 'eli_house' && !f().medalDone) return medal();
      return 'pass';
    },
    async official() { return medal(); },
    async podium() { if (!f().medalDone) return medal(); return 'pass'; },
    async scarecrow() {
      if ((f().cornLoops || 0) < 2) return N('A scarecrow in a camo hat. It is definitely just a scarecrow.');
      if (f().cornGate) return N('The scarecrow points north. You did not see it move.');
      f().cornGate = true;
      await N('The scarecrow\'s head turns toward you. Slowly.');
      await say('narrator', '"Ain\'t no way out but through, son."', { name: 'Scarecrow' });
      await say('narrator', '"Walk north while thinkin\' about somethin\' else. Like baseball. Or Eli."', { name: 'Scarecrow' });
      await C('...Did Michael put you up to this?');
      await say('narrator', '"Bet."', { name: 'Scarecrow' });
      await N('A gate is glowing at the north edge of the field. It was not there before.');
    },
    async dale() {
      if (G.map !== 'factory') return 'pass';
      if (!f().c4_dale) {
        f().c4_dale = true;
        await say('dale', 'Connor! You\'re late. Again. Where were you?');
        await C('Eli\'s house. Then the same intersection four times. Then a cornfield.');
        await say('dale', 'Sure. Anyway, Booth 3 got moved to the east wing. Down the east hallway.');
        await say('dale', 'And nobody welds till we find the toolbox.');
        await C('Which toolbox?');
        await say('dale', 'THE toolbox. The Governor called. It\'s the most important object in Indiana now.');
        await C('Since when?');
        await say('dale', 'Since this morning. Check everywhere. Break room\'s on the west wall.');
        quest('hallway'); quest('toolbox');
        return;
      }
      if (isDone('hallway') && isDone('toolbox') && !G.quests.c4_shift) { quest('c4_shift'); return say('dale', 'Toolbox and you\'re at the booth. Weld. Go. Before something else happens.'); }
      return 'pass';
    },
    async vending() {
      if (G.map !== 'breakroom' || !active('toolbox')) return 'pass';
      await N('The vending machine. Row B: chips, chips, chips. B4: "TOOLBOX — $1.75".');
      await C('Wait a minute.');
      const c = await K.ask('B4. Toolbox. $1.75.', ['Buy it.', 'Walk away. This is insane.']);
      if (c === 1) return C('No. I\'m not doing this.');
      await N('You feed in a crumpled dollar and three quarters. The spiral turns. The toolbox slides forward... and gets stuck.');
      await rage(2, 'It got stuck. Of course it got stuck.');
      for (let i = 0; i < 3; i++) {
        const s = await K.ask(['The toolbox is dangling.', 'Still dangling.', 'It\'s barely hanging on.'][i], ['Shake the machine.', 'Punch the glass.']);
        K.shake(10);
        await N(s === 0 ? 'You shake the machine. It wobbles.' : 'You punch the glass. Your hand hurts. The toolbox wobbles.');
      }
      await N('THUNK. The toolbox drops. You got THE Toolbox.');
      give('toolbox');
      done('toolbox');
      K.ach('toolbox');
      await N('Your phone buzzes. A text from an unknown number: "The State of Indiana thanks Eli for recovering the toolbox."');
      eliUp(25000, 'Recovered the toolbox (you did)');
      await rage(4, 'Eli got credit for the toolbox.');
      checkShift();
    },
    async michael() {
      if (G.map !== 'hallway') return 'pass';
      if (has('chair')) return say('michael', 'Go on, git.');
      await say('michael', 'Heard you been walkin\' this hallway all mornin\'.');
      await C('It keeps getting longer.');
      await say('michael', 'Course it does. It\'s Indiana. That\'s why I brought this.');
      await N('Michael rolls out an office chair with a leaf blower ratchet-strapped to the back.');
      await say('michael', 'Redneck Engineering. Pull the cord and hold on to somethin\'. Not me.');
      give('chair');
      await say('michael', 'Sprint with Shift. Or don\'t. It goes fast either way.');
    },
    async booth() {
      if (!f().hallDone) return N('There\'s a sign on Booth 3: "MOVED → EAST WING." The booth is right here. It\'s just not Booth 3 anymore.');
      if (!isDone('toolbox')) return N('You\'re at the real Booth 3 (allegedly). Nobody welds till the toolbox turns up.');
      if (!G.quests.c4_shift) quest('c4_shift');
      if ((f().c4_welds || 0) >= 3) return N('Done. Clock out. Leave. Quickly.');
      const r = await K.weld({ rounds: 3, title: 'Weld the bracket (geographically unstable)' });
      f().c4_welds = 3;
      K.meUp(Math.round(r.avg), 'Welding');
      await N('Three brackets. The booth moved two feet to the left while you welded. Your welds did not.');
    },
    async timeclock() {
      if ((f().c4_welds || 0) < 3) return N('Not yet. Hallway, toolbox, booth. In that order. Or any order. Indiana doesn\'t care.');
      await N('You punch out. The time clock asks for your location. You don\'t know anymore.');
      done('c4_shift');
      await K.ui_.endOfDay('End of Day 4', [
        'Driven: to Eli\'s house, around one intersection several times, and into a cornfield.',
        'Walked: one hallway that kept getting longer.',
        `Rage: ${Math.round(G.rage)}%. Indiana: no longer geographically stable.`,
      ]);
      await K.nextChapter();
    },
  },

  async exit(e) {
    if (e.id === 'heast') {
      if (has('chair')) {
        f().hallDone = true;
        done('hallway');
        K.ach('hallway');
        await K.goto('factory', 33.5, 5.4, 'up');
        await N('You blast out the end of the hallway and roll to a stop... right next to Booth 3. The same Booth 3. It\'s the east wing now. Apparently.');
        checkShift();
        return false;
      }
      const v = K.inc('hallVisits');
      if (v >= 2) f().hallMichael = true;
      await K.goto('hallway', 1.8, 3.5, 'right');
      await N(v === 1 ? 'You open the door at the end... and you\'re at the start of the hallway. It looks longer.' : 'The start of the hallway again. Longer. There\'s someone sitting by the door.');
      await rage(3, 'The hallway got longer.');
      return false;
    }
    if (e.id === 'halldoor') {
      if (!G.quests.hallway) { await N('Dale said to check in with him first.'); return false; }
      return true;
    }
    if (e.id === 'cornexit') {
      done('corn');
      await K.goto('factory', 19.5, 16.6, 'up');
      await N('You step through the gate and walk out of a broom closet in the factory. Your truck is in the lot.');
      await N('There\'s a note on the windshield: "Towed it here. U owe me gas. — Michael"');
      return false;
    }
    return needMorning(e);
  },

  async wrap() {
    const n = K.inc('cornLoops');
    if (n === 1) await N('Mile 2. You are pretty sure you just walked past that exact ear of corn.');
    if (n === 2) { await N('Mile 3. The scarecrow in the middle of the field is facing you now.'); K.ach('corn'); await rage(3, 'Walked in a circle through the corn.'); }
    if (n === 4) await N('The sign says MILE 5. Maybe go talk to the scarecrow.');
    K.getApi().mapChanged();
  },

  async drive(dest) {
    if (dest !== 'factory') return false;
    if (!f().c4_gps) {
      f().c4_gps = true;
      await K.drive('eli_house', {
        dest: 'Tri-State Steel (GPS)', length: 2600,
        lights: [{ at: 1500, mode: 'red' }],
        gps: [
          { at: 150, text: 'GPS: Starting route to Tri-State Steel Fabrication.' },
          { at: 800, text: 'GPS: Rerouting...' },
          { at: 1150, text: 'GPS: Rerouting... (to somewhere better)' },
          { at: 1900, text: 'GPS: In 500 feet, turn into Eli\'s driveway.' },
          { at: 2400, text: 'GPS: You have arrived at: ELI\'S HOUSE.', dur: 6 },
        ],
        billboards: [{ at: 1100, text: 'ELI: HOUSE THIS WAY →' }],
        ...redLights(),
      });
      return true;
    }
    if (!f().c4_loopDone) {
      await K.drive('cornfield', {
        dest: 'Tri-State Steel', length: 2300, scenery: 'rural',
        intersections: [1200],
        gps: [{ at: 300, text: 'GPS: Continue straight. Then continue straight. Then straight.' }],
        onIntersection: intersection,
        ...redLights(),
      });
      return true;
    }
    return false;
  },

  async enter(map) {
    if (map === 'eli_house' && !f().medalDone) {
      await N('This is not the factory. This is a mansion. With columns.');
      await N('There is a podium on the driveway. A man in a black suit is standing next to it.');
      return medal();
    }
    if (map === 'cornfield' && !f().c4_cornIntro) {
      f().c4_cornIntro = true;
      f().c4_loopDone = true;
      await N('The truck sputters, coughs, and dies. Out of gas. You were sure you had half a tank.');
      await N('A hand-painted sign: "FACTORY → JUST PAST THE CORNFIELD."');
      quest('corn');
    }
    if (map === 'factory' && active('c4_work')) done('c4_work');
  },
};

const isDone = (q) => G.quests[q] === 'done';

function checkShift() {
  if (isDone('hallway') && isDone('toolbox') && !G.quests.c4_shift) quest('c4_shift');
}

async function medal() {
  if (f().medalDone) return 'pass';
  f().medalDone = true;
  K.face('official');
  await say('official', 'Ladies and gentlemen. By order of the President of the United States...');
  await N('Eli walks from his front door to his car. It takes nine seconds. He does it flawlessly.');
  await say('official', '...for successfully walking to his car, Eli is hereby awarded the Presidential Medal of Freedom.');
  await N('Applause comes from somewhere. There is no one else here.');
  await say('eli', 'Wow. Thank you. Honestly, I couldn\'t have done it without the car.');
  K.ach('american');
  eliUp(100000, 'Medal of Freedom (walked to car)');
  await rage(5, 'American Excellence.');
  await say('eli', 'Oh hey, Connor! Want a protein bar? I invented it. This morning.');
  await C('I\'m supposed to be at work.');
  await say('eli', 'Oh, the factory? Just drive straight. Roads always go where I\'m going.');
  await N('The official climbs into a black SUV that wasn\'t there and leaves. Get back in your truck.');
}

async function intersection(loops) {
  const opts = ['Turn left.', 'Turn right.', 'Go straight.'];
  if (loops >= 2) opts.push('Call Michael.');
  const c = await K.ask(loops ? `The same intersection. Same gas station. Same dog. (Visit #${loops + 1})` : 'A four-way stop in the middle of nowhere.', opts);
  if (c === 3) {
    await say('michael', 'Yeah? ...Oh, that intersection. Yeah, it does that.');
    await say('michael', 'Redneck Engineering: duct tape a compass to your dash, then turn left twice and back up once. Don\'t ask why.');
    await N('You duct tape a compass to your dash. (You had duct tape. Everyone in Indiana has duct tape.)');
    const d = await K.ask('', ['Do what Michael said.', 'Ignore him.']);
    if (d === 0) {
      await N('Left. Left. Reverse. The compass spins twice and points at Cincinnati. It works. You hate that it works.');
      return 'go';
    }
  }
  await rage(2, 'Back at the same intersection.');
  return 'loop';
}
