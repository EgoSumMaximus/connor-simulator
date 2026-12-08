// Chapter 5: The Game Knows.
import * as K from '../kit.js';
import { G } from '../state.js';
import { needMorning, redLights } from './shared.js';

const { say, C, N, quest, done, active, give, has, rage } = K;
const f = () => G.flags;

export default {
  async start() {
    await N('Saturday. 5:12 AM. You don\'t work Saturdays. The alarm goes off anyway.');
    await say('sys', 'Good morning, Connor.');
    await C('...What?');
    quest('c5_morning');
  },

  destinations() { return ['town', 'yard', 'mall', 'factory']; },

  on: {
    async bed() {
      if (!f().awake) {
        f().awake = true; f().dressed = true;
        await N('You get up and get dressed. Jeans. T-shirt. The quest log updates before you even finish.');
        give('keys');
        done('c5_morning');
        return;
      }
      if (active('c5_sleep')) {
        await N('You lie down. You close your eyes. Somewhere, a progress bar fills up.');
        done('c5_sleep');
        await K.ui_.endOfDay('End of Day 5', [
          'Your mom asked about the frame rate. Your lizard told you to press Escape.',
          'You found patch notes about yourself.',
          `Rage: ${Math.round(G.rage)}% (Suspicion that something is wrong).`,
          'Tomorrow: the job interview. What could go wrong.',
        ]);
        await K.nextChapter();
        return;
      }
      return N(isDone('formal') ? 'Not tired yet. Finish what you\'re doing out there.' : 'It\'s the middle of the day. You have objectives. They are watching.');
    },
    async dresser() { if (!f().awake) return N('Get up first. Use the bed.'); return N('Dressed. The game noticed.'); },
    async mom() {
      if (f().c5_mom) return 'pass';
      f().c5_mom = true;
      await say('mom', 'Morning, Connor! How\'s the frame rate?');
      await C('...What?');
      await say('mom', 'What?');
      await rage(3, 'Mom asked about the frame rate.');
    },
    async dad() {
      if (f().c5_dad) return 'pass';
      f().c5_dad = true;
      await say('dad', 'Son, I\'ve been thinking...');
      await say('dad', 'Why do we only exist when you\'re nearby?');
      await C('Dad, what are you talking about?');
      await say('dad', 'Go in the kitchen. Then look back here real quick. I bet I\'m not here.');
      await rage(3, 'Your dad had a crisis.');
    },
    async levi() {
      if (f().c5_levi) return 'pass';
      f().c5_levi = true;
      await say('levi', 'Bro you\'ve been pressing E on everything for like an hour.');
      await C('I have not.');
      await say('levi', 'You literally just pressed it on me.');
      await rage(2, 'Levi has a point.');
    },
    async michael() { return michaelTalk(); },
    async stranger() {
      if (G.quests.hello === 'done') return say('stranger', 'Please. Go. I\'ve had my one conversation for the day.');
      await say('stranger', 'Hey.');
      await C('Hey.');
      await say('stranger', '...Are you the player?');
      const c = await K.ask('', ['What?', 'Bet.', 'Nice weather we\'re having.']);
      if (c === 0) { await C('What?'); await say('stranger', 'Nothing. Forget it. I\'m an NPC. I mean, a person. A guy. Just a guy.'); }
      if (c === 1) { await C('Bet.'); await say('stranger', 'Bet what? Bet you\'re the player? I knew it.'); }
      if (c === 2) { await C('Nice weather we\'re having.'); await say('stranger', 'It\'s a skybox. It\'s always this weather.'); }
      await say('stranger', 'Well. This was a normal conversation. Great work.');
      done('hello');
      K.ach('natural');
      await rage(3, '"Normal" conversation.');
      afterQuests();
    },
    async earl() {
      if (G.quests.normal === 'failed') return say('earl', '...You stare at people too long, son.');
      if (!G.quests.normal) return 'pass';
      await say('earl', 'Mornin\'. Gonna be a nice one today. My knees say—');
      K.glitch(700);
      await say('sys', '[ALERT: CONNOR IS ABOUT TO HAVE A NORMAL CONVERSATION. PREVENTING.]', { glitch: true });
      await N('Earl freezes mid-sentence for four full seconds. You both pretend this didn\'t happen.');
      await say('earl', '...Why are you starin\' at me like that?');
      await C('I wasn\'t—');
      await say('earl', 'I\'m gonna go sit on a different bench.');
      await N('Earl does not move. There is only one bench.');
      K.fail('normal');
      await rage(3, 'The game made it awkward. As promised.');
      afterQuests();
    },
    async thriftrack() {
      if (!active('formal')) return N('Fifty-cent rack. Bowling shirts and a single tuxedo jacket with no back.');
      if (has('tie')) return N('You already have the tie. Do not look at the jacket with no back.');
      await N('Fifty-cent rack. A clip-on tie. Red. Classic. Someone wrote "ELI" on the back in Sharpie.');
      await C('...It\'s fifty cents.');
      give('tie');
      checkFormal();
    },
    async cologne() {
      if (!active('formal')) return 'pass';
      if (has('cologne')) return N('One bottle is enough. Honestly, one spray is enough.');
      await say('brenda', 'Oh, that one\'s $3, hon. "Eau de Pump 9." It\'s our bestseller. We sell one a year.');
      give('cologne');
      await N('Notes of sandalwood, unleaded, and Slim Jim.');
      checkFormal();
    },
    async mirror() {
      if (!(active('formal') && has('tie') && has('cologne') && has('boots'))) return 'pass';
      f().formalLook = true;
      await N('Clip-on tie: on. Spray-painted boots: on. Eau de Pump 9: applied (generously).');
      await N('You fluff the front. You look in the mirror.');
      await C('Bet.');
      done('formal');
      K.ach('formal');
      await rage(2, 'You look like a substitute teacher at a funeral.');
      afterQuests();
    },
  },

  async exit(e) {
    if (e.id === 'frontdoor') {
      if (!(await needMorning(e))) return false;
      if (!f().c5_patch) {
        f().c5_patch = true;
        await N('You step toward the door. Something slides under it. A single sheet of paper. It is stamped CONFIDENTIAL.');
        await K.ui_.patchNotes();
        K.ach('patch');
        await C('Wait a minute.');
        await C('"Fixed a bug where Connor occasionally enjoyed himself"?!');
        await rage(5, 'The developers confirmed you are the problem.');
        await N('Your phone buzzes. Ms. Hargrove, Tri-County Mall corporate: "Interview tomorrow, 9 AM. Dress sharp!"');
        quest('formal'); quest('hello'); quest('normal');
      }
    }
    if (e.id === 'halldoor') { await N('Locked. A sticky note: "Not in this chapter."'); return false; }
    return true;
  },

  async drive(dest) {
    if (dest === 'factory') { await N('It\'s Saturday. You are not driving to work on a Saturday. That\'s what the game wants.'); return true; }
    if (dest === 'yard') return false;
    await K.drive(dest, {
      dest: dest === 'mall' ? 'Tri-County Mall' : 'Haskell Ridge', length: 2200,
      lights: [{ at: 600, mode: 'red' }, { at: 1500, mode: 'red' }],
      gps: [{ at: 200, text: 'Radio: "...and to Connor, if you\'re listening: we see you."', dur: 5 }],
      billboards: [{ at: 1000, text: 'YOU ARE THE PLAYER', bg: '#111', fg: '#ff5a5a' }],
      ...redLights(),
    });
    return true;
  },

  async enter(map) {
    if (map === 'mall' && !f().c5_mall) {
      f().c5_mall = true;
      await N('The mall. The corporate offices on the north side have three doors. Interviews are tomorrow.');
    }
  },
};

const isDone = (q) => G.quests[q] === 'done';

async function michaelTalk() {
  const f = G.flags;
  if (!f.c5_skill) {
    f.c5_skill = true;
    await say('michael', 'Mornin\'. Saw the light on.');
    await C('Michael, something is wrong. My mom asked about the frame rate. There are PATCH NOTES. About ME.');
    await say('michael', 'Huh.');
    await say('michael', 'Sounds like a skill issue.');
    await C('A skill issue?!');
    await say('michael', 'Yep. Skill issue. I\'d know. I got skills.');
    K.ach('skill');
    await rage(3, 'Michael said it was a skill issue.');
  }
  if (active('formal') && !has('boots')) {
    await say('michael', 'Heard you got an interview. You ain\'t got dress shoes, do ya.');
    await C('No.');
    await say('michael', 'Gimme your boots.');
    await N('Michael takes your work boots, spray-paints them black on the spot, and hands them back. They\'re still wet.');
    await say('michael', 'Redneck Engineering. Dress shoes. Don\'t walk on carpet for an hour.');
    give('boots');
    checkFormal();
    return;
  }
  if (!f.c5_skill2) { f.c5_skill2 = true; return say('michael', 'Still a skill issue, by the way.'); }
  return say('michael', 'Go on, I got stuff to do. (He does not have stuff to do.)');
}

function checkFormal() {
  if (has('tie') && has('cologne') && has('boots')) K.toast('Now check yourself out in the mirror at home.', 'info');
}

function afterQuests() {
  const g = G.quests;
  if (g.formal === 'done' && g.hello === 'done' && (g.normal === 'failed' || g.normal === 'done') && !g.c5_sleep) {
    quest('c5_sleep');
  }
}
