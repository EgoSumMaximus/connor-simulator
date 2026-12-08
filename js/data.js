// Characters, items, quests and achievements.

// ---------- Characters ----------
// look: skin, hair, hairStyle, shirt, pants, hat, extra
export const CHARS = {
  connor:   { name: 'Connor', color: '#f3d36b', look: { skin: '#f1c7a5', hair: '#f3d36b', style: 'fluff', shirt: '#7d8c99', pants: '#3d5a8a', scale: 1.08 } },
  eli:      { name: 'Eli', color: '#ffd54a', look: { skin: '#e9bf9a', hair: '#3d2a1e', style: 'slick', shirt: '#1d2a44', pants: '#1d2a44', tie: '#c9302c', aura: true, scale: 1.05 } },
  michael:  { name: 'Michael', color: '#c0583c', look: { skin: '#eab896', hair: '#6b4a2b', style: 'cap', hat: '#5d6b3a', shirt: '#b23a2e', plaid: true, pants: '#405f8c', scale: 1.04 } },
  mom:      { name: 'Mom', color: '#e38aa8', look: { skin: '#f0c6a6', hair: '#8a5a3c', style: 'long', shirt: '#d47b9a', pants: '#5a6170' } },
  dad:      { name: 'Dad', color: '#7fa36b', look: { skin: '#e8b892', hair: '#7a6a5a', style: 'cap', hat: '#2e5a3a', shirt: '#6b4f3a', pants: '#3e4a5c', beard: '#7a6a5a', scale: 1.06 } },
  levi:     { name: 'Levi', color: '#5ab4e6', look: { skin: '#f1c7a5', hair: '#e8c76a', style: 'kid', shirt: '#3aa0d8', pants: '#4a4f5a', scale: 0.86 } },
  dale:     { name: 'Dale (Foreman)', color: '#f2b705', look: { skin: '#e0ae8a', hair: '#555', style: 'hardhat', hat: '#f2b705', shirt: '#ff7a1a', vest: true, pants: '#3a3f4a', beard: '#666' } },
  rick:     { name: 'Rick', color: '#9fb4c8', look: { skin: '#d9a27e', hair: '#333', style: 'hardhat', hat: '#eeeeee', shirt: '#2f4a6b', pants: '#3a3f4a', beard: '#3b2b20' } },
  brenda:   { name: 'Brenda (Clerk)', color: '#e0705a', look: { skin: '#f0c6a6', hair: '#b8442c', style: 'long', shirt: '#2f8a4f', pants: '#333' } },
  earl:     { name: 'Earl', color: '#b8a98a', look: { skin: '#e3b796', hair: '#dddddd', style: 'bald', shirt: '#4a6f9a', overalls: '#3d5a8a', pants: '#3d5a8a' } },
  stranger: { name: 'Stranger', color: '#a18ad6', look: { skin: '#c98e6b', hair: '#222', style: 'hood', hat: '#7a5cc4', shirt: '#7a5cc4', pants: '#2c2c34' } },
  hargrove: { name: 'Ms. Hargrove', color: '#c46a7a', look: { skin: '#f0c6a6', hair: '#3a2a22', style: 'bun', shirt: '#7a2a3a', pants: '#2c2c34' } },
  recept:   { name: 'Receptionist', color: '#7ab7a6', look: { skin: '#d9a27e', hair: '#1f1a17', style: 'long', shirt: '#3c8c7a', pants: '#2c2c34' } },
  official: { name: 'Federal Official', color: '#9aa7b8', look: { skin: '#e8b892', hair: '#222', style: 'slick', shirt: '#111', pants: '#111', shades: true, tie: '#111' } },
  announcer:{ name: 'Announcer', color: '#e6b84a', look: { skin: '#e0ae8a', hair: '#888', style: 'slick', shirt: '#151515', pants: '#151515', tie: '#c9302c' } },
  lizard:   { name: 'Your Lizard', color: '#7cc46b' },
  gps:      { name: 'GPS', color: '#7fd3ff' },
  sys:      { name: 'SYSTEM', color: '#ff5a5a' },
  narrator: { name: '', color: '#cccccc' },
  dev:      { name: 'Developer (offscreen)', color: '#ff5a5a' },
};

// ---------- Items ----------
export const ITEMS = {
  keys:      { name: 'Truck Keys', icon: '🔑', desc: 'Keys to the Chevy 1500. Usually on the hook. Usually.' },
  coldkeys:  { name: 'Cold Truck Keys', icon: '🧊', desc: 'Found in the refrigerator. Nobody knows how.' },
  ticket:    { name: 'Traffic Ticket', icon: '🧾', desc: '"Ran a red light that was green when you started."' },
  plug:      { name: 'Spark Plug', icon: '🔩', desc: 'Dad needs it. Took 47 minutes to acquire.' },
  nothing:   { name: 'Nothing', icon: '◻️', desc: 'Your reward for working hard all day. It weighs nothing.' },
  card:      { name: "Eli's Business Card", icon: '💳', desc: 'ELI — Founder, CEO, Visionary, Guy. Glossy. Smells expensive.' },
  complaint: { name: 'Complaint Card', icon: '📝', desc: '"Welds too consistent. Made everyone else look bad." — Anonymous' },
  phone:     { name: "Levi's Old Phone (GPS)", icon: '📱', desc: 'Has a GPS app. The GPS app has opinions.' },
  toolbox:   { name: 'THE Toolbox', icon: '🧰', desc: 'The most important object in Indiana. The governor has been briefed.' },
  chair:     { name: 'Leaf-Blower Office Chair', icon: '🪑', desc: 'Redneck Engineering by Michael. Absolutely not OSHA compliant.' },
  tie:       { name: 'Clip-On Tie', icon: '👔', desc: 'Says "ELI" on the back in Sharpie. Was 50 cents.' },
  cologne:   { name: 'Eau de Pump 9', icon: '🧴', desc: 'Gas station cologne. Notes of sandalwood and unleaded.' },
  boots:     { name: 'Spray-Painted Boots', icon: '🥾', desc: 'Your work boots, but black. Michael says they count as dress shoes.' },
  milk:      { name: 'Gallon of Milk', icon: '🥛', desc: 'For your mom. Allegedly.' },
  photo:     { name: "Signed Photo of Eli", icon: '🖼️', desc: '"To Connor — keep grinding! — Eli". He tipped you with this.' },
  helmet:    { name: "Eli's Templar Helmet", icon: '⛑️', desc: 'A great helm. Deus vult. Found in the mall lost & found.' },
  wood:      { name: 'Wood', icon: '🪵', desc: 'You punched a tree. It worked. That should not have worked.' },
  exit:      { name: 'EXIT (1)', icon: '🚪', desc: 'Vending machine item B4. A door, folded up. Use near a wall.' },
  cricket:   { name: 'Cricket', icon: '🦗', desc: 'Lizard food. It is staring at you.' },
};

// ---------- Quests ----------
// desc5: the sarcastic version once the game knows (chapter 5+)
export const QUESTS = {
  // Chapter 1
  c1_wake:  { title: 'Wake Up', desc: "Your alarm is going off. It's 5:12 AM.", done: 'You are awake. Allegedly.' },
  c1_dress: { title: 'Get Dressed', desc: 'Jeans and a T-shirt from the dresser.', done: 'Dressed. Looking decent, if you say so yourself.' },
  c1_lizard:{ title: 'Feed the Lizard (optional)', desc: 'He gets crickets on weekdays. Tank is in your room.', done: 'The lizard acknowledges you.' },
  c1_keys:  { title: 'Find Your Keys', desc: "They're on the hook by the front door. They're always on the hook.", done: 'Keys acquired. Exactly where they should be.' },
  c1_leave: { title: 'Leave the House', desc: 'Front door is at the bottom of the living room.', done: 'Outside. Fresh Indiana air. Smells like corn.' },
  c1_drive: { title: 'Drive to Work', desc: 'Get in the Chevy (F) and drive to the factory in Cincinnati.', done: 'Made it to work. Not even late.' },
  c1_talk:  { title: 'Talk to Someone at the Factory', desc: 'Say hi to Rick or check in with Dale, the foreman.', done: 'Small talk: completed.' },
  c1_work:  { title: 'Complete a Normal Workday', desc: 'Weld 3 brackets at Booth 3, then punch out at the time clock.', done: 'A normal workday. Remember this feeling.' },
  // Chapter 2
  c2_dress: { title: 'Get Dressed (Again)', desc: 'Same dresser. Same jeans. Same Connor.', done: 'Dressed. The jeans were warm from the dryer. Nice.' },
  c2_keys:  { title: 'Find Your Keys (Again)', desc: 'They are not on the hook. Check around the house.', done: 'The keys were in the fridge. The keys were cold.' },
  c2_errand:{ title: 'Simple Errand', desc: 'Grab a spark plug for Dad at the gas station in town. Five minutes, tops.', done: 'Simple errand completed in 47 minutes.' },
  c2_work:  { title: 'Go to Work', desc: 'Drive to the factory and weld 3 brackets at Booth 3.', done: 'Shift complete. Blamed for one (1) grinder.' },
  // Chapter 3
  c3_work:  { title: 'Show Up to Work', desc: 'Drive to the factory. Dale is holding a morning meeting.', done: 'Attended the meeting. Learned a lot about Eli.' },
  parking:  { title: 'Perfect Parking Spot (optional)', desc: 'Find a parking spot in the lot before Eli takes it. Check the spot signs.', done: '', fail: 'FAILED: Eli parked in all three spots. He has one car.' },
  merit:    { title: 'Meritocracy', desc: 'Work hard for an entire day: weld 5 brackets at Booth 3, then clock out.', done: 'Reward: Nothing. (It has been added to your inventory.)' },
  showdown: { title: 'The Welding Showdown', desc: 'Michael entered you in the Annual Welding Showdown without asking. Talk to Dale.', done: 'You placed second. Out of two.' },
  // Chapter 4
  c4_work:  { title: 'Get to Work', desc: 'Drive to the factory. Use the GPS. What could go wrong?', desc5: '', done: 'You got to work. Indiana tried to stop you.' },
  corn:     { title: 'Through the Corn', desc: "Out of gas. The factory is \"just past the cornfield.\" Find the way out.", done: 'Escaped the corn. The corn remembers.' },
  hallway:  { title: 'The East Hallway', desc: 'Booth 3 got moved to the east wing. Walk down the hallway on the east wall.', done: 'Reached the end of the hallway. Eventually.' },
  toolbox:  { title: 'Missing Toolbox', desc: 'Find the toolbox. It is now the most important object in Indiana.', done: 'Toolbox recovered. The state of Indiana thanks Eli.' },
  c4_shift: { title: 'Finish the Shift', desc: 'Weld 3 brackets at Booth 3, then clock out.', done: 'Shift complete. Geography: unstable.' },
  // Chapter 5
  c5_morning:{ title: 'Morning Routine', desc: 'Get dressed. Find keys. You know the drill.', desc5: 'Get dressed. Find keys. You know the drill. We know you know.', done: 'Routine completed. The routine is aware of you.' },
  hello:    { title: 'Operation: Say Hello', desc: 'Have one normal conversation with a stranger in town.', desc5: 'Have one normal conversation with a stranger in town. Lol.', done: 'Conversation had. "Normal" is a strong word.' },
  normal:   { title: 'One Normal Conversation', desc: 'Talk to Earl on the bench without the game making it awkward.', desc5: 'Talk to Earl without the game making it awkward. (The game will make it awkward.)', done: '', fail: 'FAILED: The game made it awkward. As promised.' },
  formal:   { title: 'Formal Business', desc: 'Job interview tomorrow. Find a tie, cologne, and dress shoes, then check the mirror at home.', desc5: 'Look sophisticated. You have 0 days of experience with this.', done: 'You look like a substitute teacher at a funeral. Bet.' },
  c5_sleep: { title: 'Go to Bed', desc: 'Big day tomorrow. Sleep in your own bed.', desc5: 'Go to bed. We need to prepare some things.', done: 'Slept. Something was rendered overnight.' },
  // Chapter 6
  c6_normal:{ title: 'Have One Normal Day', desc: 'Just one. No weird stuff.', done: '', fail: 'FAILED: Michael was in the refrigerator.' },
  milk:     { title: 'Get Milk', desc: 'Mom needs a gallon of milk from the gas station in town.', desc5: 'Get milk. For your mom. Definitely for your mom.', done: 'Bought milk. Delivered it to Eli. Reward: his gratitude (non-transferable).' },
  interview:{ title: 'The Job Interview', desc: 'Go to the mall. The corporate offices are on the north side.', desc5: 'Go to the interview. Pick a door. Any door.', done: 'Interview complete. Eli is now CEO.' },
  ceremony: { title: 'Eli Appreciation Ceremony', desc: 'Attend the ceremony at the mall stage (west side).', desc5: 'Attend the ceremony. Attendance is mandatory. Enthusiasm is mandatory.', done: 'You clapped. Eli thanked "the little people."' },
  templar:  { title: 'The Templar Incident (optional)', desc: "Something of Eli's is in the mall lost & found.", done: 'The helmet has been dealt with. History will judge you.' },
  // Chapter 7
  c7_out:   { title: 'Get Out', desc: 'Something is very wrong. Keep moving.', done: 'You found the people responsible.' },
  c7_eli:   { title: 'Who Made This Game?', desc: 'Confront whoever is behind the desk.', done: 'BECAUSE IT\'S FUNNY.' },
  // Post-game
  keys47:   { title: 'Post-Game: 47 New Quests', desc: 'Find your keys. 47 times. They are hidden somewhere in the world every time.', done: 'All 47 new quests complete. They were all the same quest.' },
};

// ---------- Achievements ----------
export const ACH = {
  looks:     { title: 'Looksmaxxing', desc: 'Fluffed the front of your hair in the mirror.' },
  natural:   { title: 'Natural Charisma', desc: 'You have successfully communicated that words exist.' },
  second:    { title: 'Second Place', desc: 'You woke up. Eli woke up better.' },
  skill:     { title: 'Skill Issue', desc: 'Michael has informed you that this is a skill issue.' },
  patch:     { title: 'Patch Notes', desc: 'The developers have confirmed that you are the problem.' },
  merit:     { title: 'Meritocracy', desc: 'Worked hard for an entire day. Reward: Nothing.' },
  american:  { title: 'American Excellence', desc: 'Eli received a Medal of Freedom for successfully walking to his car.' },
  templar:   { title: 'The Templar Incident', desc: 'Deus vult, my guy.' },
  blockhead: { title: 'Certified Blockhead', desc: 'Punched a tree. Got wood. Wrong game.' },
  parking:   { title: 'Perfect Parking Spot', desc: 'Every spot. ELI. Every spot.' },
  redlight:  { title: 'Every. Single. Light.', desc: 'Hit 6 red lights in one game. They saw you coming.' },
  bet:       { title: 'Bet.', desc: 'Said "bet" 10 times.' },
  corn:      { title: 'Children of the Corn', desc: 'Walked in a circle through the same cornfield 3 times.' },
  hallway:   { title: 'Long Way Down', desc: 'Walked a hallway that got longer every time.' },
  toolbox:   { title: 'State Treasure', desc: 'Recovered the most important object in Indiana.' },
  lizard:    { title: 'Lizard Whisperer', desc: 'The lizard spoke. You listened.' },
  formal:    { title: 'Formal Business', desc: 'Achieved peak sophistication (clip-on tie edition).' },
  milkman:   { title: 'Milk Man', desc: 'Bought milk. Delivered it to Eli. Did not ask questions.' },
  doors:     { title: 'Choose Wisely', desc: 'All three doors lead to the same place.' },
  ceo:       { title: 'Hostile Takeover', desc: 'Went to a job interview. Eli became CEO.' },
  ticket:    { title: 'Law Abiding Citizen', desc: 'Got a ticket for a light that turned red at you.' },
  credits:   { title: 'Because It\'s Funny', desc: 'Finished Connor Simulator.' },
  connormode:{ title: 'Even Less Fair', desc: 'Started Connor Mode. Why.' },
  keys47:    { title: 'Completionist?', desc: 'Found your keys 47 times.' },
};

export const CHAPTERS = {
  1: { title: 'Just Another Tuesday', sub: 'Chapter 1' },
  2: { title: 'Minor Inconveniences', sub: 'Chapter 2' },
  3: { title: 'The World Has Favorites', sub: 'Chapter 3' },
  4: { title: 'Indiana Is No Longer Geographically Stable', sub: 'Chapter 4' },
  5: { title: 'The Game Knows', sub: 'Chapter 5' },
  6: { title: 'Reality Is a Personal Attack', sub: 'Chapter 6' },
  7: { title: 'Who Made This Game?', sub: 'Chapter 7' },
};
