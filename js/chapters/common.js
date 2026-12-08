// Interactions that work in every chapter, plus flavor text for everything else.
import * as K from '../kit.js';
import { G } from '../state.js';
import { world, loadMap } from '../world.js';

const { say, C, N, rage, ach, give, has, inc, num } = K;

// cycle through lines each time you interact
async function cycle(key, who, lines) {
  const i = inc('cyc_' + key) - 1;
  const l = lines[i % lines.length];
  if (Array.isArray(l)) { for (const [w, t] of l) await say(w, t); } else await say(who, l);
}

export const COMMON = {
  async mirror() {
    const f = G.flags;
    const n = inc('mirror');
    ach('looks');
    const ch = G.chapter;
    if (ch === 1 || n === 1) {
      await N('You fluff the front of your hair. Up and slightly to the left.');
      const c = await K.choose(['Bet.', 'Could be better.', 'Jawline check.'], 'connor', 'Verdict?');
      if (c === 0) await C('Bet.');
      else if (c === 1) await C('...No. It could not be better.');
      else await N('Jawline: present. Accounted for.');
      return;
    }
    if (ch === 2) return cycle('m2', 'narrator', ['The fluff is doing the thing Michael was talking about. You fix it. It un-fixes.', 'You look tired. Handsomely tired.']);
    if (ch === 3) { await N('Your reflection looks good. Then, for a second, it looks like Eli. Then you again.'); return rage(1, 'Your reflection hesitated.'); }
    if (ch === 4) return N('The mirror is showing a slightly different room. You decide not to think about it.');
    if (ch === 5) {
      if (G.quests.formal === 'active' && has('tie') && has('cologne') && has('boots')) return 'pass';
      await say('sys', 'LOOKSMAXXING: 8.1/10. (Eli: 10/10. Eli was not asked.)');
      return rage(2, 'The mirror rated you.');
    }
    if (ch >= 6) return N(f.formalLook ? 'Clip-on tie. Black spray-painted boots. You look like a substitute teacher at a funeral. Still fluffed, though.' : 'The mirror just says "bet" back at you.');
  },

  async tank() {
    const ch = G.chapter;
    if (ch === 5) {
      ach('lizard');
      await say('lizard', '...Connor.');
      await C('Wait a minute.');
      await say('lizard', "Listen to me. It's a game. You're in a game. Press Escape.");
      await C('...');
      await say('lizard', 'Never mind. That just pauses it. I forgot.');
      return rage(3, 'The lizard knew.');
    }
    if (ch >= 6) return cycle('liz6', 'lizard', ['Told you.', "Don't look at me. I'm just a lizard. Allegedly.", 'Have you tried being Eli? No? Well.']);
    if (ch === 4) return N('Your lizard is facing the wall. He has been facing the wall since yesterday.');
    if (ch === 3) return N('Your lizard is watching the window. A car drives by. It is Eli\'s. The lizard hisses.');
    return cycle('liz', 'narrator', ['Your lizard is basking under his lamp. Living the dream.', 'He blinks one eye at a time. Respect.']);
  },

  async pc() {
    const ch = G.chapter;
    if (ch >= 5) { await N('Your Minecraft world loads. Your house is gone. In its place: a dirt statue of Eli, 40 blocks tall.'); return rage(2, 'Somebody griefed your world.'); }
    if (ch >= 3) return N('Minecraft. 412 hours. A server notification: "Eli has joined the game. Eli has completed the advancement [Beat the Ender Dragon]."');
    return N('Your Minecraft world. 400 hours, a full automatic farm, and one creeper hole you refuse to fix. No time today.');
  },

  async tree(tg) {
    const n = inc('punch');
    if (has('wood')) return N('You already have wood. You don\'t need more wood. You punch it once more anyway.');
    if (n < 5) return N(['You punch the tree. Ow.', 'You punch the tree again. Why are you doing this.', 'The tree is cracking. That is not how trees work.', 'One more...'][n - 1]);
    give('wood');
    ach('blockhead');
    await C('Wait a minute.');
    await N('You got Wood. A small block of it is floating and spinning near your feet. You pick it up. Nobody saw. Probably.');
  },
  blocktree() { return COMMON.tree(); },

  async complaints() {
    const ch = G.chapter;
    if (ch < 5) return N('The town complaint box. Someone has written "TRAFFIC LIGHTS" on it in Sharpie. It wasn\'t you. Yet.');
    await K.ask('Submit a complaint?', ['Yes: "Every light turns red at me."', 'Yes: "Eli doesn\'t even work there."', 'No.']).then(async (c) => {
      if (c === 2) return C('Not worth it.');
      await N('You slide the card in. You hear a shredder. Then a small voice from inside: "Thank you, Eli."');
      await rage(3, 'Your complaint was automatically ignored.');
    });
  },

  async mailbox() {
    const ch = G.chapter;
    const lines = {
      1: 'Mail: a seed catalog, a coupon for oil changes, and a postcard from Aunt Becky.',
      2: 'Mail: a seed catalog. Again. You already got this one.',
      3: 'Mail: "ELI MONTHLY — Volume 1, Issue 1. Free subscription for all residents."',
      4: 'Mail: a map of Indiana. Most of it is labeled "corn (approx.)".',
      5: 'Mail: a letter addressed to "the player." You put it back.',
      6: 'Mail: a thank-you card from Eli. Thanking you for the milk. You haven\'t bought the milk yet.',
      7: 'The mailbox is full of corn.',
    };
    return N(lines[G.chapter] || lines[1]);
  },

  async eotm() {
    const ch = G.chapter;
    if (ch < 3) return N('Employee of the Month: Rick. (Every month since 2019. Nobody else applies.)');
    if (ch === 3) return N('Employee of the Month: ELI. Photo: Eli, smiling, holding the award, in front of this exact wall.');
    return N(`Employee of the Month: ELI. Employee of the Year: ELI. Employee of the Decade: ELI. Employee of Next Month: ELI (pre-awarded).`);
  },

  async board() {
    const ch = G.chapter;
    if (ch === 1) return N('Bulletin board: "Safety meeting Thursday." "Lost: tape measure." "Chili cook-off sign-up."');
    if (ch === 2) return N('Bulletin board: "WHO LEFT THE GRINDER ON. — Dale". There is a drawing of a stick figure with fluffy hair.');
    if (ch === 3) return N('Bulletin board: "ANNUAL WELDING SHOWDOWN — Entrants: ELI, CONNOR (entered by Michael Ramsey, who does not work here)."');
    if (ch === 4) return N('Bulletin board: "MISSING: TOOLBOX. If found, contact the Governor of Indiana."');
    return N('Bulletin board: one sheet of paper. It says "Connor is reading this." You stop reading it.');
  },

  async spot1(tg) { return parking(tg); },
  async spot2(tg) { return parking(tg); },
  async spot3(tg) { return parking(tg); },

  async coffee() {
    if (G.chapter === 1 && !G.flags.c1_coffee) { G.flags.c1_coffee = true; await N('The coffee maker has a sticky note: "OUT OF ORDER." The coffee maker is clearly working. It is brewing right now.'); return rage(2, 'Mild confusion.'); }
    if (G.chapter >= 5) return N('You pour a cup. It says "for Eli" in foam.');
    return N('Burnt coffee. Smells like 2009. You drink it anyway.');
  },

  async door1() { return officeDoor(1); },
  async door2() { return officeDoor(2); },
  async door3() { return officeDoor(3); },
  async officeexit() {
    await K.goto('mall', 31.5, 9.8, 'down');
  },

  async lostfound() {
    if (G.chapter !== 6) return N('Lost & Found: one croc, a retainer, and a "World\'s Okayest Dad" mug.');
    return 'pass';
  },

  async goat() {
    const n = inc('goat');
    if (n === 1) return N('It\'s a goat. It\'s eating a "HARDWARE STORE" sign.');
    return N(['The goat stares at you. You stare at the goat. Neither of you blinks.', 'The goat is chewing something that looks like your old tape measure.', 'Baaa. (It sounds a little like "bet.")'][n % 3]);
  },
};

async function parking(tg) {
  const f = G.flags;
  const id = tg.id;
  if (G.chapter < 3) return N('A parking spot. Wide open. You never really noticed parking before.');
  if (f['parked_' + id]) return N('This spot says ELI. It has always said ELI. (It has not.)');
  if (!G.quests.parking) K.quest('parking');
  f['parked_' + id] = true;
  await N('You go to claim the spot. As you reach it, the sign flips over by itself: RESERVED — ELI.');
  const taken = ['spot1', 'spot2', 'spot3'].filter((s) => f['parked_' + s]).length;
  await rage(2, 'Eli took a parking spot.');
  K.eliUp(150, 'Parked (didn\'t)');
  if (taken === 3) {
    K.fail('parking');
    K.ach('parking');
    await say('eli', 'Hey Connor! Sorry, man. They just keep doing that. I only have the one car.');
  }
}

async function officeDoor(n) {
  if (G.chapter < 5) return N('Locked. A sign says "Interviews by appointment only."');
  inc('doorsUsed');
  const names = ['', 'Interview', 'Also Interview', 'Definitely Interview'];
  if (G.chapter === 6) {
    G.flags['door' + n] = true;
    await K.goto('mall', 32, 6.4, 'up');
    await N(`You went through the "${names[n]}" door. You are in the lobby.`);
    if (G.flags.door1 || G.flags.door2 || G.flags.door3) {
      const used = [1, 2, 3].filter((i) => G.flags['door' + i]).length;
      if (used >= 2 && !G.ach.doors) { await N('This is the same lobby you got to through the other door.'); K.ach('doors'); await rage(2, 'All doors lead to the same place.'); }
    }
    return;
  }
  await K.goto('mall', 32, 6.4, 'up');
}

// ---------- flavor text for anything without a handler ----------
export const FLAVOR = {
  bed: ['Your bed. Perfectly made. By your mom. You are 18.', 'You consider lying back down. You do not.'],
  dresser: 'Jeans and T-shirts. 14 T-shirts. 12 are grey.',
  shoes: 'Work boots, sneakers, and one fancy shoe whose partner has been missing since prom.',
  counter: 'Coffee, a fruit bowl with one sad banana, and the mail pile of doom.',
  stove: "Mom's cast iron. Do not touch the cast iron.",
  table: 'Kitchen table. Somebody left a Bible open to Proverbs and a gas bill on top of it.',
  couch: 'The couch. Levi has fused with it on Saturdays.',
  tv: 'The news: "Local corn: still growing." Riveting.',
  armchair: "Dad's chair. You do not sit in Dad's chair.",
  bookshelf: 'Field guides, a Bible, three Chilton manuals and "Welding for Dummies" (yours, unread, you didn\'t need it).',
  plant: 'A fake plant. Mom waters it.',
  photos: 'Family photos. In one of them, you blinked. In every one of them, actually.',
  shed: 'The shed. Contents: a mower, two broken weed eaters, a deer stand and something under a tarp.',
  hay: 'Round bales. A barn cat is asleep on top.',
  grill: 'Dad\'s grill. Seasoned with 20 years of burgers.',
  tree2: 'A tree. A normal one. For now.',
  tree3: 'A tree with a rope swing nobody has used since 2014.',
  pump1: 'Regular unleaded: $2.99. Somehow the cheapest gas in the tri-state. Somehow.',
  pump2: 'This pump only takes cash. And exact change. And it doesn\'t take cash.',
  diner: "Dot's Diner. Closed Tuesdays. And Wednesdays. And when Dot doesn't feel like it.",
  thrift: 'Thrift & Bait. You can buy a used tuxedo and nightcrawlers at the same counter.',
  townhall: 'Town Hall. Open 9–11 on alternating Thursdays.',
  tower: 'The water tower. Someone spray-painted "CLASS OF \'24" on it. Then someone else painted over it with "CLASS OF \'24 BUT BETTER."',
  bench: 'A bench. Dedicated to "Earl, who sits here."',
  mtruck: "Michael's truck. Lifted. Lift kit held on by what looks like ratchet straps and confidence.",
  church: 'First Baptist. The sign says: "CH__CH. WHAT\'S MISSING? U R."',
  billboard: 'A billboard.',
  cooler: 'Milk, Mountain Dew, Mountain Dew, Mountain Dew, and a single Fiji water nobody will ever buy.',
  shelf1: 'Beef jerky, sunflower seeds, and a pickle in a bag.',
  shelf2: 'Motor oil, wiper blades, and a "DON\'T TREAD ON ME" air freshener.',
  slushie: 'Blue raspberry and "Red." Just red.',
  atm: 'ATM. Fee: $4.50. Balance: you don\'t want to know.',
  cologne: 'A rack of gas-station cologne. Smells like a vanilla candle got in a fistfight.',
  register: 'The register. There is a bowl of "take a penny" with zero pennies.',
  press: 'Hydraulic press. 200 tons. Has a sign: "DO NOT PUT HAND IN PRESS." Someone wrote "or do" under it.',
  conveyor: 'The conveyor. It moves brackets from one end to the other. Like you, but faster.',
  rack: 'Steel stock. Angle iron, flat bar, and one piece of pipe someone labeled "Gerald."',
  grinder: 'The grinder. It\'s off. You make sure. Twice.',
  desk: "Dale's desk. A coffee mug that says \"I'D RATHER BE FISHING\" and a framed picture of a bass.",
  booth1: "Booth 1. Not yours. There's a sticker that says \"MY OTHER BOOTH IS ALSO A BOOTH.\"",
  booth2: "Booth 2. Smells like burnt flux and Copenhagen.",
  thriftrack: 'The fifty-cent rack. Bowling shirts, a prom dress, and a single tuxedo jacket with no back.',
  cones: 'A traffic cone. Someone wrote ELI on it. You don\'t know why. Yet.',
  vending: 'The vending machine. B4 is always sold out. B4 is always sold out.',
  bfridge: 'Break room fridge. A Tupperware labeled "RICK — DO NOT EAT" contains one (1) hot dog.',
  micro: 'The microwave. Still smells like the fish incident.',
  btable: 'A table with a half-finished puzzle of a bald eagle. The eagle\'s head is missing.',
  poster: '"HANG IN THERE" — a cat, hanging, unclear if it\'s going to make it.',
  bsign: 'Break room sign.',
  elicar: "Eli's car. You don't know cars like this. It costs more than your house and Michael's truck combined.",
  fountain: 'The mall fountain. Mostly pennies. One Canadian quarter.',
  foodtable1: 'Sticky. All food court tables are sticky. It\'s the law.',
  foodtable2: 'Someone left half a pretzel. You leave it. Growth.',
  kiosk: 'A phone case kiosk. The guy is trying to make eye contact. Don\'t.',
  stage: 'The mall stage.',
  rdesk: 'The reception desk. A bowl of mints and a sign: "PLEASE WAIT. (FOREVER)"',
  idesk: 'The interview desk.',
  mansion: "Eli's house. It has columns. Columns!",
  elidoor: 'The door has a retinal scanner. It scans you and says "no."',
  statue: 'A bronze statue of Eli pointing toward the future. Plaque: "ELI. (HE DID IT.)"',
  hedge1: 'A hedge trimmed into the shape of Eli. It\'s better looking than you. It\'s a hedge.',
  podium: 'A podium with the Presidential seal. On Eli\'s driveway. Sure.',
  server1: 'Servers humming. A label: "CONNOR LUCK — THROTTLED."',
  server2: 'Servers humming. A label: "TRAFFIC LIGHTS (INDIANA)".',
  server3: 'Servers humming. A label: "MICHAEL — SPAWN ANYWHERE."',
  whiteboard: 'Whiteboard: "CONNOR PATCH 2.0 ideas: more red lights, longer hallway, Eli gets a second car (for parking)."',
  dev1: 'A desk labeled "Level Design." The monitor shows a map of your house with your bed circled.',
  dev2: 'A desk labeled "Connor Suffering Dept." There is an Employee of the Month plaque on it. It says Eli.',
  dev3: 'A desk labeled "Michael Placement." A map with 400 pins in it. One pin is inside your refrigerator.',
  dev4: 'A desk labeled "Traffic Light Control." There is one button. It is red. It is labeled "CONNOR NEARBY."',
  scarecrow: 'A scarecrow. It\'s wearing a hat exactly like Michael\'s.',
  milesign: 'A sign in the corn.',
  corngate: 'A glowing gate in the corn. Where did that come from?',
  escalator: 'An escalator going up. There is no second floor.',
  truck: 'Your Chevy 1500. 214,000 miles. Makes "that noise." Press F to drive.',
};

export async function describe(tg) {
  const o = tg.o;
  let t = FLAVOR[tg.id];
  if (!t && o && o.kind === 'sign') t = `The sign says: "${typeof o.text === 'function' ? o.text(G) : o.text}"`;
  if (!t && o && o.kind === 'storefront') t = `${o.label}. Closed. Everything is closed.`;
  if (Array.isArray(t)) t = t[(inc('fl_' + tg.id) - 1) % t.length];
  await N(t || `It's ${/^[aeiou]/i.test(tg.label) ? 'an' : 'a'} ${tg.label.toLowerCase()}. Nothing weird about it. Yet.`);
}

// ---------- default NPC lines per chapter (used when a chapter has no specific script) ----------
export const NPC_LINES = {
  mom: {
    1: ['Morning, hon. There\'s coffee. Drive safe, they\'re doing roadwork on 50.', 'Don\'t forget your lunch. It\'s the one in the Cool Whip container.'],
    2: ['Did you check the fridge? For food, I mean. Just in general.', 'Your dad needs a spark plug, did he tell you? He told me to tell you.'],
    3: ['Did you see Eli in the paper? He parked. They said it was flawless.', 'You know, Eli\'s mother says he calls every day. Just saying.'],
    4: ['If you get lost, just follow the corn. Everything leads to more corn.', 'Have you seen the map of Indiana lately? It looks different.'],
    5: ['Morning, Connor! How\'s the frame rate?', 'Oh, I\'m just standing here until you talk to me. Like always. Ha ha. Ha.'],
    6: ['Can you grab milk? It\'s for me. It is definitely for me.', 'Honey, why is Michael in the refrigerator?'],
    7: ['...'],
  },
  dad: {
    1: [['dad', 'Truck still making that noise?'], ['connor', 'Yeah, a little.'], ['dad', 'That\'s how it starts.']],
    2: ['Spark plug. Gas station. Should have one behind the counter. Five minutes.', 'Back in my day keys stayed where you put them.'],
    3: ['Thanks for the plug. Hey, did you know Eli got a medal for mowing? Mowing.', 'Eli came by. Fixed the truck noise just by looking at it. Then it came back when he left.'],
    4: ['Son, I took the back road to the feed store and ended up at the feed store. Then the feed store again.', 'Don\'t trust the GPS. Trust the sun. Unless the sun moves, which it did this morning.'],
    5: ['Son, I\'ve been thinking... why do we only exist when you\'re nearby?', 'Go ask your mother. Actually, I can\'t find her when you\'re not looking at her.'],
    6: ['I don\'t know why Michael\'s in the fridge. I just put the ketchup on the door so he can have room.', 'Proud of you, son. Whatever happens at that interview.'],
    7: ['...'],
  },
  levi: {
    1: [['levi', 'Can you drive me to school?'], ['connor', 'I gotta be at work at six.'], ['levi', 'Bet.'], ['connor', '...That\'s my word.']],
    2: ['I didn\'t touch your keys. Did you check the fridge? I\'m not saying anything. Just check the fridge.', 'Bro your hair looks like a baby chick.'],
    3: ['Eli\'s on TikTok. He has 4 million followers. He posted once.', 'Can I have your truck when you die?'],
    4: ['I put my old phone in your truck. It has GPS. It works... mostly.', 'I walked to the bus stop and it took 45 minutes. It\'s at the end of the driveway.'],
    5: ['Bro you\'ve been pressing E on everything for like an hour.', 'Why are you walking like that? Like, only in 4 directions?'],
    6: ['Michael\'s in the fridge. He said "don\'t ask." So I didn\'t ask.', 'Can I come to Eli\'s ceremony? Everybody\'s going.'],
    7: ['...'],
  },
  michael: {
    2: ['Boy, your hair\'s doin\' that thing again.', 'You still drivin\' that Chevy? Sounds like a coffee can full of bolts.'],
    3: ['I signed you up for the welding thing. Don\'t thank me.', 'Eli\'s alright. Just a little too alright.'],
    4: ['Indiana\'s been actin\' up. My cousin drove to Kentucky and ended up in Indiana. Different Indiana.', 'If somethin\' don\'t move and it should, duct tape. If it moves and it shouldn\'t, more duct tape.'],
    5: ['That\'s a skill issue.', 'You doin\' that thing where you talk to everybody in a certain order again?'],
    6: ['Mornin\'. Don\'t ask.', 'I go where I\'m needed. Mostly in places I shouldn\'t fit.'],
  },
  dale: {
    1: ['Booth 3 is yours. Brackets today. Holler if the wire feed acts up.', 'Clock out when you\'re done. Normal day.'],
    2: ['Don\'t leave the grinder on. (Looks at you.)', 'Get to work, Connor.'],
    3: ['Eli\'s doing great things for this company. He doesn\'t work here. Still.', 'Booth 3.'],
    4: ['Find the toolbox. The Governor called again.', 'East hallway. Booth 3\'s at the end of it. Somewhere.'],
    5: ['Connor, the higher-ups say you\'re "the player." Is that a union thing?', 'Get back to... you know. Your objectives.'],
    6: ['Eli bought the company this morning. Then he bought the company that owns the company.', 'You\'re doing great, Eli. Sorry. Connor.'],
    7: ['...'],
  },
  rick: {
    1: [['rick', 'Bengals gonna break your heart again this year?'], ['connor', 'Every year.'], ['rick', 'Every year, brother.']],
    2: ['It was me. I left the grinder on. I\'m not telling him though.', 'You look tired. Me too. Since 1994.'],
    3: ['Eli? Greatest man alive. Heard he welded a bridge with his mind.', 'You did good on those brackets. Nobody\'ll notice. But I did.'],
    4: ['This hallway wasn\'t here yesterday. I\'m not going down there.', 'You seen the toolbox? Governor called ME too.'],
    5: ['Hey, do you ever feel like we only say like two things?', 'Bengals gonna break your heart? See, I said it again.'],
    6: ['Eli\'s our CEO now? He came in, said "nice," and left. Best boss I ever had.', 'I wish I had main character energy.'],
    7: ['...'],
  },
  brenda: {
    1: ['Morning hon. Pump 2\'s cash only. And it doesn\'t take cash.'],
    2: ['Spark plugs? We\'re out. Try the hardware store behind the water tower.'],
    3: ['Eli bought a gallon of milk here once. We framed the receipt.'],
    4: ['If you\'re lost, you\'re in Haskell Ridge. If you\'re not lost, you\'re also in Haskell Ridge.'],
    5: ['Would you like to round up for the Eli Foundation?', 'Have a nice day, player.'],
    6: ['The milk? Oh, that\'s for Eli.'],
    7: ['...'],
  },
  earl: {
    1: ['Mornin\'. Gonna rain. Knees say so.', 'You\'re the Chevy boy. Nice truck. Makes a noise.'],
    2: ['Hardware store? Closed in 1997. Became a tanning salon. Then a different hardware store. Then nothing. Then a goat.'],
    3: ['Eli\'s grandaddy was a good man. Eli\'s better. That\'s just science.'],
    4: ['Used to be the road went to Cincinnati. Now it goes to the road. Then more road.'],
    5: ['Son, I\'ve been sittin\' here since you started playin\'.'],
    6: ['I congratulated Eli on your welding award. He said thanks.'],
    7: ['...'],
  },
  recept: { 5: ['Interviews are tomorrow.'], 6: ['Please take a seat. Or don\'t. Either way, he\'ll see you now.'], 7: ['Welcome to Eli Holdings. Please wait forever.'] },
  hargrove: { 5: ['See you tomorrow, Connor.'], 6: ['Ah, Connor. Please, have a seat.'] },
  stranger: { 5: ['...'] },
  official: { 4: ['Please stand back from Mr. Eli. He is walking to his car.'] },
  announcer: { 6: ['Ceremony starts when you walk up to the stage!'] },
  eli: {
    3: ['Hey Connor! Big fan of your work. What do you do again?', 'I started a business this morning. It\'s already public.'],
    4: ['Want a protein bar? I invented it. This morning.', 'GPS? I don\'t use one. Roads just go where I\'m going.'],
    5: ['Have you ever tried just... winning? It works for me.'],
    6: ['Thanks for the milk, man. I\'ll make it work. I always do.', 'CEO? Yeah, it just kind of happened. Again.'],
    7: ['...'],
  },
};

export async function npcDefault(id) {
  const lines = NPC_LINES[id];
  const ch = G.chapter;
  let set = lines && (lines[ch] || lines[Math.max(...Object.keys(lines).map(Number).filter((k) => k <= ch))]);
  if (!set) return N(`${id[0].toUpperCase() + id.slice(1)} nods at you.`);
  const i = (inc(`talk_${id}_${ch}`) - 1) % set.length;
  const l = set[i];
  if (Array.isArray(l)) { for (const [w, t] of l) await say(w, t); } else await say(id, l);
}

export { cycle, world, loadMap };
