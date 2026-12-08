// Chapter 2: Minor Inconveniences. Things start being... a little off.
import * as K from '../kit.js';
import { G } from '../state.js';
import { redLights } from './shared.js';

const { say, C, N, quest, done, active, give, has, rage } = K;
const f = () => G.flags;

export default {
  async start() {
    await N('Wednesday. 5:12 AM. The alarm goes off. It sounds slightly more smug than yesterday.');
  },

  destinations() { return has('plug') ? ['factory', 'town'] : ['town', 'factory']; },

  on: {
    async bed() {
      if (f().awake) return N('No. Up. Go.');
      f().awake = true;
      await N('You get up. You stub your toe on the dresser. The dresser was not there yesterday. It was. But still.');
      await rage(1, 'Stubbed toe.');
      quest('c2_dress');
    },
    async dresser() {
      if (!f().awake) return N('Get up first.');
      if (f().dressed) return N('Dressed. Moving on.');
      await N('Your jeans aren\'t in the drawer. They\'re in the dryer. The dryer is... running? Nobody started it.');
      await N('You wait for the dryer. Seven minutes. You get your warm jeans.');
      f().dressed = true;
      done('c2_dress');
      await rage(1, 'Waited for the dryer.');
    },
    async hook() {
      if (has('coldkeys')) return N('Empty hook. Your keys are in your pocket. They\'re still cold.');
      if (!f().c2_noKeys) {
        f().c2_noKeys = true;
        await N('The hook is empty.');
        await C('Wait a minute.');
        await N('Your keys are not on the hook. Your keys are always on the hook.');
        await rage(3, 'Keys are not on the hook.');
        quest('c2_keys');
        return;
      }
      return N('Still empty. Staring at it doesn\'t help. You tried.');
    },
    async couch() {
      if (!active('c2_keys')) return 'pass';
      if (f().c2_couch) return N('You already checked. 41 cents and a Lego.');
      f().c2_couch = true;
      await N('Couch cushions: 41 cents, a Lego, a single Dorito. No keys.');
      await rage(1, 'Not in the couch.');
    },
    async table() { if (!active('c2_keys')) return 'pass'; return N('Not on the table. Just the gas bill and a Bible open to "Seek and ye shall find." Rude.'); },
    async counter() { if (!active('c2_keys')) return 'pass'; return N('Not on the counter. Not in the fruit bowl. Not under the sad banana.'); },
    async shoes() { if (!active('c2_keys')) return 'pass'; return N('Not in your boots. You check twice.'); },
    async fridge() {
      if (!active('c2_keys')) return N('You open the fridge. You close the fridge. A classic.');
      await N('You open the fridge to grab your lunch.');
      await N('Your keys are in the butter dish.');
      await C('...Why would they be in the fridge.');
      give('coldkeys');
      done('c2_keys');
      await rage(3, 'The keys were in the fridge.');
    },
    async levi() {
      if (active('c2_keys')) {
        await say('levi', 'I didn\'t touch your keys.');
        await say('levi', 'Did you check the fridge? I\'m not saying anything. Just check the fridge.');
        return;
      }
      return 'pass';
    },
    async dad() {
      if (!has('plug') && !G.quests.c2_errand) return errandStart();
      if (has('plug') && !f().c2_gavePlug) {
        f().c2_gavePlug = true; K.take('plug');
        await say('dad', 'That my plug? Atta boy. Took you long enough.');
        await C('It took 47 minutes, Dad.');
        await say('dad', 'Huh. Should\'ve took five.');
        return;
      }
      return 'pass';
    },
    async michael() {
      if (G.map !== 'town' || f().c2_mike) return 'pass';
      f().c2_mike = true;
      await say('michael', 'Well look who it is. Boy, your hair\'s doin\' that thing again.');
      await C('What thing.');
      await say('michael', 'Looks like a baby duck stuck a fork in an outlet.');
      const c = await K.ask('', ['It\'s fluffed on purpose.', 'Get out of here.', 'Bet.']);
      if (c === 0) await say('michael', 'On purpose. Mm-hm. That\'s worse, Connor.');
      else if (c === 1) await say('michael', 'I\'m already out of here. I\'m standin\' in a gravel lot.');
      else { await C('Bet.'); await say('michael', 'Bet what? That ain\'t a response. That\'s a noise.'); }
      await rage(3, 'Michael made fun of your hair.');
    },
    async brenda() {
      if (has('plug')) return 'pass';
      if (!G.quests.c2_errand) return 'pass';
      if (f().c2_tower || f().c2_earl) {
        await say('brenda', 'Oh! Spark plug? Hang on...');
        await N('Brenda goes into the back room. She comes out 30 seconds later.');
        await say('brenda', 'Found a box of \'em. Been back there the whole time. Ha!');
        await C('Ha.');
        give('plug');
        done('c2_errand');
        await rage(2, 'It was here the whole time.');
        quest('c2_work');
        return;
      }
      if (!f().c2_hw) {
        f().c2_hw = true;
        await say('brenda', 'Spark plugs? Oh, we\'re out, hon. Try the hardware store behind the water tower.');
        await C('There\'s a hardware store?');
        await say('brenda', 'Behind the water tower. Can\'t miss it.');
        return;
      }
      return say('brenda', 'Behind the water tower, hon.');
    },
    async tower() {
      if (!f().c2_hw || has('plug')) return 'pass';
      if (f().c2_tower) return N('Still no hardware store. Still a goat.');
      f().c2_tower = true;
      await N('You walk all the way around the water tower.');
      await N('There is no hardware store here. There is a goat.');
      await rage(3, 'Incorrect directions.');
    },
    async earl() {
      if (!f().c2_hw || has('plug') || f().c2_earl) return 'pass';
      f().c2_earl = true;
      await say('earl', 'Hardware store? Behind the tower? Son, that closed in 1997.');
      await say('earl', 'Became a tanning salon. Then a different hardware store. Then nothing. Then a goat.');
      await C('Brenda said—');
      await say('earl', 'Brenda\'s been sendin\' folks back there since \'97. Go ask her again.');
      await rage(2, 'Brenda gave you wrong directions.');
    },
    async dale() {
      if (G.map !== 'factory') return 'pass';
      return blame();
    },
    async rick() {
      if (G.map !== 'factory') return 'pass';
      if (f().c2_blamed && !f().c2_rick) {
        f().c2_rick = true;
        await say('rick', 'Psst. It was me. I left the grinder on.');
        await C('Rick.');
        await say('rick', 'I\'m not telling him, though. I got a mortgage.');
        return rage(1, 'Rick.');
      }
      return 'pass';
    },
    async booth() {
      if (!f().c2_blamed) { await N('Dale\'s waving you over to his office before you start. He doesn\'t look happy.'); return; }
      if ((f().c2_welds || 0) >= 3) return N('Done. Go clock out.');
      const left = 3 - (f().c2_welds || 0);
      const r = await K.weld({ rounds: left, title: 'Weld the bracket (with grinder guilt)' });
      f().c2_welds = 3;
      K.meUp(Math.round(r.avg), 'Welding');
      await N('Three brackets. Nobody says anything. Go clock out.');
    },
    async timeclock() {
      if (!G.quests.c2_work || (f().c2_welds || 0) < 3) return N('Not yet.');
      await N('You punch out. Your card says "CONNOR (THE GRINDER GUY)."');
      await rage(1, 'Branded.');
      done('c2_work');
      await K.ui_.endOfDay('End of Day 2', [
        'Keys in the fridge. A goat. Every red light between here and Cincinnati.',
        `Rage: ${Math.round(G.rage)}% (${G.rage >= 10 ? 'Annoyance' : 'Mild confusion'}).`,
        'Just a weird day. Tomorrow will be better. Probably.',
      ]);
      await K.nextChapter();
    },
  },

  async exit(e) {
    if (e.id === 'frontdoor') {
      if (!f().dressed) { await N('Pants first.'); return false; }
      if (!has('coldkeys')) {
        if (!G.quests.c2_keys) { await N('Keys. Grab them off the hook.'); return false; }
        await N('You still can\'t find your keys.'); return false;
      }
      if (!G.quests.c2_errand) { await errandStart(); }
    }
    if (e.id === 'halldoor') { await N('Still a closet. The roller skate is gone.'); return false; }
    return true;
  },

  async drive(dest) {
    if (dest === 'factory' && !has('plug') && !f().c2_gavePlug && G.quests.c2_errand !== 'done') {
      await N('Dad needs that spark plug first. The gas station is in town.');
      return true;
    }
    if (dest === 'town') {
      await K.drive('town', {
        dest: 'Haskell Ridge', length: 2600,
        lights: [{ at: 700, mode: 'red' }, { at: 1500, mode: 'red' }, { at: 2200, mode: 'red' }],
        billboards: [{ at: 1100, text: 'GAS • SNACKS • BAIT' }],
        ...redLights(),
      });
      return true;
    }
    if (dest === 'factory') {
      await K.drive('factory', {
        dest: 'Cincinnati', scenery: 'mixed', length: 3000,
        lights: [{ at: 800, mode: 'red' }, { at: 1800, mode: 'red' }, { at: 2500, mode: 'green' }],
        gps: [{ at: 300, text: 'Radio: "...traffic is light everywhere except wherever you are..."' }],
        ...redLights(),
      });
      return true;
    }
    return false;
  },

  async enter(map) {
    if (map === 'factory' && !f().c2_arrive) {
      f().c2_arrive = true;
      await N('6:21 AM. Twenty-one minutes late. Every light was red.');
      if (!G.quests.c2_work) quest('c2_work');
    }
  },
};

async function errandStart() {
  await say('dad', 'Hey! Before work. Grab me a spark plug from the gas station in town.');
  await say('dad', 'Should have one behind the counter. Five minutes.');
  await C('Bet.');
  quest('c2_errand');
}

async function blame() {
  const f = G.flags;
  if (f.c2_blamed) return 'pass';
  f.c2_blamed = true;
  await say('dale', 'Connor. Somebody left the grinder running all night.');
  await say('dale', 'Was that you?');
  const c = await K.ask('', ['It wasn\'t me.', 'I wasn\'t even here last night.', '...Bet?']);
  if (c === 2) await C('...Bet?');
  await say('dale', c === 1 ? 'That\'s what somebody who left a grinder on would say.' : 'Well, it\'s on your sheet now.');
  await rage(4, 'Blamed for something you didn\'t do.');
  await say('dale', 'Booth 3. Three brackets.');
}
