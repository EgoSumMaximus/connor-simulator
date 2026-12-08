// Chapter 6: Reality Is a Personal Attack.
import * as K from '../kit.js';
import { G } from '../state.js';
import { autoMorning, needMorning, redLights } from './shared.js';

const { say, C, N, quest, done, active, give, has, take, rage, eliUp } = K;
const f = () => G.flags;

export default {
  async start() {
    G.flags.michaelFridge = true;
    await N('Sunday. Interview day. 5:12 AM. You have one goal: one normal day.');
    quest('c6_normal');
    quest('interview');
  },

  destinations() {
    const d = ['town', 'mall', 'yard'];
    if (has('milk')) d.unshift('eli_house');
    return d;
  },

  on: {
    async bed() { return autoMorning('You get up. You put on the clip-on tie. You spray the Eau de Pump 9. The room evacuates.'); },
    async dresser() { return autoMorning(); },
    async fridge() { return fridgeMike(); },
    async michael() {
      if (G.map === 'house') return fridgeMike();
      if (G.map === 'mall' && !f().c6_fountainMike) {
        f().c6_fountainMike = true;
        await N('Michael is standing in the middle of the mall fountain. Fully clothed. Ankle-deep.');
        await say('michael', 'Mornin\'.');
        await C('How did you get here before me? You were in my FRIDGE.');
        await say('michael', 'I go where I\'m needed.');
        await rage(2, 'Michael is in the fountain.');
        return;
      }
      if (G.map === 'factory') {
        await N('Michael is sitting on top of the steel rack, 12 feet up. There is no ladder.');
        await say('michael', 'Don\'t worry about it.');
        return rage(1, 'Michael is on the rack.');
      }
      return 'pass';
    },
    async mom() {
      if (f().c6_mom) return 'pass';
      f().c6_mom = true;
      await say('mom', 'Oh, honey, before your interview, can you grab a gallon of milk from the gas station?');
      await say('mom', 'It\'s for me. It is definitely for me.');
      await C('...Bet.');
      quest('milk');
    },
    async cooler() {
      if (G.map !== 'gas' || !active('milk') || has('milk')) return 'pass';
      await N('You grab a gallon of 2%. Normal milk. A normal purchase.');
      return buyMilk();
    },
    async brenda() {
      if (active('milk') && !has('milk') && !f().c6_milkBought) return buyMilk();
      return 'pass';
    },
    async eli() {
      if (G.map === 'eli_house' && has('milk')) return deliverMilk();
      if (G.map === 'mall' && has('helmet')) return returnHelmet();
      if (G.map === 'mall' && f().eliCEO && !f().ceremonyStart) {
        return say('eli', 'Hey, the ceremony\'s at the stage. You should come. It\'s for me.');
      }
      return 'pass';
    },
    async recept() {
      if (G.map !== 'mall' || isDone('interview')) return 'pass';
      await say('recept', 'Connor? Ms. Hargrove will see you now. Right over there.');
    },
    async hargrove() { return interview(); },
    async idesk() { if (!isDone('interview')) return interview(); return 'pass'; },
    async announcer() { return ceremony(); },
    async stage() { return ceremony(); },
    async lostfound() {
      if (has('helmet') || G.quests.templar === 'done') return N('Lost & Found: one croc. Still.');
      await N('Lost & Found. Among the crocs and retainers: a full medieval great helm. The tag says "PROPERTY OF ELI."');
      quest('templar');
      const c = await K.ask('Eli\'s Templar helmet.', ['Take it to return to Eli.', 'Put it on.', 'Leave it.']);
      if (c === 2) return C('Not my problem.');
      give('helmet');
      if (c === 1) {
        f().wearingHelmet = true;
        await N('You put it on. You can\'t see. You are a Templar now.');
        await C('...Deus vult?');
        K.ach('templar');
        done('templar');
        await N('(Talk to Eli to give it back. Or don\'t. Templars answer to no one.)');
      } else await N('Find Eli and give it back. He\'s around. He\'s always around.');
    },
  },

  async exit(e) {
    if (e.id === 'frontdoor') {
      if (!(await needMorning(e))) return false;
      if (!f().c6_mom) { await say('mom', 'Connor! Wait! Before you go!'); await this.on.mom(); }
      f().c6_leftHouse = true;
    }
    if (e.id === 'halldoor') { await N('The hallway door opens onto another hallway door. You close it.'); return false; }
    return true;
  },

  async drive(dest) {
    const q = G.quests;
    if (q.interview === 'done' && q.ceremony === 'done' && q.milk === 'done') {
      await N('You get in the truck. The road out of the lot looks... longer than usual.');
      await K.nextChapter();
      return true;
    }
    if (dest === 'eli_house') {
      await K.drive('eli_house', {
        dest: "Eli's House", length: 2000,
        gps: [{ at: 150, text: 'GPS: Delivery route loaded. Customer: ELI.' }],
        ...redLights(),
      });
      return true;
    }
    await K.drive(dest, {
      dest: { town: 'Haskell Ridge', mall: 'Tri-County Mall', yard: 'Home' }[dest] || dest, length: 2200,
      lights: [{ at: 500, mode: 'red' }, { at: 1200, mode: 'red' }, { at: 1800, mode: 'red' }],
      billboards: [{ at: 900, text: "ELI. (THAT'S THE AD.)" }],
      ...redLights(),
    });
    return true;
  },

  async enter(map) {
    if (map === 'mall' && !f().c6_mallIntro) {
      f().c6_mallIntro = true;
      await N('The mall. North side: corporate offices. Three doors: "Interview", "Also Interview", "Definitely Interview".');
      await N('West side: a stage with a banner. ELI APPRECIATION CEREMONY — TODAY.');
    }
  },
};

const isDone = (q) => G.quests[q] === 'done';

async function fridgeMike() {
  if (!f().michaelFridge || f().c6_leftHouse) return N('The fridge. Michael-free. For now.');
  if (f().c6_fridged) return say('michael', 'Close the door, you\'re lettin\' the cold out.');
  f().c6_fridged = true;
  await N('You open the fridge for breakfast.');
  await N('Michael is in the fridge. He is sitting on the middle shelf, holding a pudding cup.');
  await say('michael', 'Mornin\'. Don\'t ask.');
  await C('Michael. Why are you in my refrigerator.');
  await say('michael', 'Said don\'t ask.');
  K.fail('c6_normal');
  await rage(3, 'Michael was in the refrigerator.');
}

async function buyMilk() {
  f().c6_milkBought = true;
  await say('brenda', 'Oh, that milk? That\'s for Eli, hon.');
  await C('It\'s for my mom.');
  await say('brenda', 'Delivery\'s in your name now. Says so right here on the screen. "Connor: deliver milk to Eli."');
  give('milk');
  await rage(3, 'Your milk is for Eli now.');
  await N('Your GPS has already loaded the route. "Eli\'s House" is now a destination in your truck.');
}

async function deliverMilk() {
  take('milk');
  await say('eli', 'Oh, nice! The milk! Thanks, Connor.');
  await say('eli', 'This is 2%? I usually do oat. No, it\'s fine. I\'ll make it work. I always do.');
  await N('Eli reaches into his pocket and tips you. With a signed photo of himself.');
  give('photo');
  K.ach('milkman');
  done('milk');
  eliUp(800, 'Received milk');
  await rage(4, 'You bought milk and delivered it to Eli.');
  if (!isDone('interview')) await say('eli', 'Good luck at the interview today, by the way! I might stop by. Gotta use the bathroom at the mall later.');
}

async function interview() {
  if (isDone('interview')) return 'pass';
  if (G.map !== 'mall') return 'pass';
  await say('hargrove', 'Connor. Please, sit. Nice tie.');
  await C('Thanks. It was fifty cents.');
  const q1 = await K.ask('"Tell me about yourself."', ['I\'m a welder. Hardworking. Dependable.', 'I like Minecraft and my lizard.', 'Bet.']);
  if (q1 === 1) await say('hargrove', 'Honest. I respect that. Strangely.');
  else if (q1 === 2) await say('hargrove', 'I\'ll write down "bet."');
  else await say('hargrove', 'Wonderful. That\'s exactly what we need.');
  const q2 = await K.ask('"Where do you see yourself in five years?"', ['Running my own shop.', 'Finding a parking spot.', 'Not in this game.']);
  await say('hargrove', q2 === 2 ? 'Excuse me?' : 'Ambitious. I like ambitious.');
  await say('hargrove', 'Honestly, Connor, you\'re the most qualified candidate we\'ve ever—');
  await N('A toilet flushes somewhere nearby. A door opens. Eli walks out, drying his hands.');
  await say('eli', 'Oh, hey, Connor! Sorry, I was just using the bathroom.');
  await say('hargrove', 'ELI. Oh my goodness. Would you be our CEO?');
  await say('eli', 'Sure, I guess.');
  f().eliCEO = true;
  K.ach('ceo');
  eliUp(50000, 'Became CEO (bathroom break)');
  await rage(5, 'Went to a job interview. Eli became CEO.');
  await say('hargrove', 'Connor, thank you for coming. We\'ve decided to go with Eli.');
  await C('He wasn\'t even interviewing!');
  await say('eli', 'Hey, I\'ll put in a good word. With myself. Also, come to my ceremony at the stage!');
  done('interview');
  quest('ceremony');
}

async function ceremony() {
  if (!isDone('interview')) return say('announcer', 'The ceremony starts later! Go do your interview first, champ.');
  if (isDone('ceremony')) return say('announcer', 'What a day. What a man.');
  f().ceremonyStart = true;
  await N('You walk up to the stage. A crowd you don\'t remember arriving is already cheering.');
  await say('announcer', 'LADIES AND GENTLEMEN! Welcome to the ELI APPRECIATION CEREMONY!');
  await say('announcer', 'Today we honor Eli... for breathing at a professional level!');
  await N('Eli takes a deep, professional breath. The crowd loses its mind.');
  await say('announcer', 'And for his outstanding welding on the trailer bracket order at Tri-State Steel!');
  await C('Wait a minute. That was ME. I welded those.');
  await say('announcer', 'Congratulations, Eli!');
  await rage(4, 'An NPC congratulated Eli for your accomplishment.');
  const c = await K.ask('The crowd is clapping. Everyone is looking at you.', ['Clap.', 'Don\'t clap.', 'Yell "HE DOESN\'T EVEN WORK THERE."']);
  if (c === 0) await N('You clap. Eli points at you and mouths "thank you." You hate how genuine it is.');
  if (c === 1) { await N('You don\'t clap. The crowd turns to look at you. All of them. At once.'); await rage(2, 'Peer pressure.'); }
  if (c === 2) { await C('HE DOESN\'T EVEN WORK THERE!'); await say('eli', 'He\'s right, guys. I don\'t. I own it now.'); await N('Bigger applause.'); }
  await say('eli', 'I\'d like to thank the little people. Connor. You\'re a little people.');
  eliUp(1e6, 'Appreciated');
  done('ceremony');
  await N('Something feels wrong. Like the whole map just got a little bit thinner.');
  if (!isDone('milk')) await N('(You still have a milk errand. Your mom is waiting. Allegedly.)');
  else await N('Get in your truck. Go home. Have one normal evening.');
}

async function returnHelmet() {
  take('helmet');
  f().wearingHelmet = false;
  await say('eli', 'My helm! Where\'d you find it? I lost it at a Renaissance faire I won.');
  await say('eli', 'Deus vult, my guy.');
  K.ach('templar');
  done('templar');
  eliUp(1000, 'Got his helmet back');
}
