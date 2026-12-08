# Connor Simulator: The Ultimate Ragebait Experience

A browser game that looks like an ordinary life simulator set in rural southeastern Indiana, and slowly turns into a universe-wide conspiracy against Connor.

Plain HTML, CSS and JavaScript modules. No build step, no dependencies, no backend.

## Run it locally

The game uses JavaScript modules, so it needs a local web server (opening `index.html` directly won't work).

```bash
# from the repo folder, either:
python3 -m http.server 8000
# or
npx serve .
```

Then open http://localhost:8000.

## Deploy so Connor can play it (Vercel)

1. Go to https://vercel.com/new and import `EgoSumMaximus/connor-simulator`.
2. Framework preset: **Other**. Leave build command and output directory empty.
3. Deploy. Send Connor the `*.vercel.app` link. That's it.

Every push to `main` redeploys automatically. (GitHub Pages also works: Settings → Pages → deploy from `main`, root folder.)

## Controls

| Input | Action |
|---|---|
| WASD / arrow keys | Move |
| E / Enter | Interact, advance dialogue |
| F | Get in the truck (when next to it) |
| Shift | Sprint |
| Space | Jump |
| Esc / P | Pause menu |
| J | Journal (quests and achievements) |
| I / Tab | Inventory |
| 1–4 | Pick a dialogue choice |

Mouse clicks work for dialogue and menus. On touch devices, on-screen controls appear automatically (toggle in Settings).

## What's in it

- **7 chapters** that escalate from a normal Tuesday to the developer headquarters: Just Another Tuesday, Minor Inconveniences, The World Has Favorites, Indiana Is No Longer Geographically Stable, The Game Knows, Reality Is a Personal Attack, Who Made This Game?
- **11 locations**: Connor's house, the yard, Haskell Ridge (town), the gas station, the factory, the break room, the ever-growing east hallway, the endless cornfield, the mall, Eli's house, and Developer HQ. The highway and the endless highway are a driving scene.
- **Driving**: hold W to drive, S to brake. Traffic lights turn red as you approach (from Chapter 2 on). Run one and you get a ticket.
- **Welding minigame**: stop the arc in the green zone. Used for workdays and the Welding Showdown against Eli.
- **Connor Rage Meter** (0–100%) with the seven bands from the spec. Every increase has a reason, shown in a popup. Each chapter stays inside its band. Visual effects (red vignette, glitches, hue shift) kick in at higher rage and can be turned off in Settings.
- **Eli Comparison Score** from Chapter 3 on.
- **Quests** (30+), **inventory** (19 items), **24 achievements** including American Excellence, Second Place, Skill Issue, Patch Notes, Natural Charisma, Meritocracy, The Templar Incident, Certified Blockhead and more.
- **Dialogue choices**, the CONFIDENTIAL CONNOR BALANCE PATCH 1.0 patch notes, the "BECAUSE IT'S FUNNY." folder, credits.
- **Post-game**: "47 NEW QUESTS" and **Connor Mode: Even Less Fair**. Every light is red, Eli counts double, rage starts higher, and the 47 new quests are all "Find Your Keys", hidden in a new spot each time.
- **Saving**: auto-saves after every interaction and area change (browser localStorage). Continue from the main menu. Restart Chapter from the pause menu. Finishing the game unlocks Connor Mode.

## Project structure

```
index.html            page shell, HUD, dialogue box, touch controls
css/style.css         all UI styling
js/main.js            boot, main loop, scenes
js/state.js           game state, settings, save/load
js/input.js           keyboard, mouse, touch
js/audio.js           synthesized sound effects (no audio files)
js/maps.js            all locations (tile grids, objects, NPCs, exits)
js/render.js          tile, object and character drawing
js/world.js           movement, collision, camera, interaction targets
js/drive.js           driving scene
js/weld.js            welding minigame
js/dialogue.js        dialogue box and choices
js/ui.js              HUD, menus, journal, inventory, chapter cards, credits
js/data.js            characters, items, quests, achievements
js/kit.js             story verbs (say, rage, quest, give, drive, goto...)
js/story.js           routes interactions to chapters, transitions, ending, Connor Mode
js/chapters/ch1–7.js  each chapter's script
js/chapters/common.js interactions and flavor text shared by all chapters
```

### Replacing the art

All art is drawn with canvas shapes in `js/render.js`, so there are no image files. To use sprites, replace the drawing function for an object kind (`OBJ.truck`, `OBJ.booth`, …) or `drawChar` for characters with `ctx.drawImage(...)`. Character colors and hair styles live in `CHARS` in `js/data.js`.

### Editing the story

Each chapter is one file with `start()`, `on: { objectOrNpcId() {} }`, `exit()`, `drive()` and `enter()` hooks. Dialogue is plain async code:

```js
await say('michael', "That's a skill issue.");
const c = await K.ask('Verdict?', ['Bet.', 'Get out of here.']);
await rage(3, 'Michael said it was a skill issue.');
```

## Known limitations

- Art is stylized shapes, not hand-drawn sprites.
- Sound is simple synthesized blips. No music.
- Fonts load from Google Fonts. Offline, the game falls back to system fonts.
- Saves live in the browser, so progress doesn't carry between devices.
- Tested start to finish in Chromium (desktop size). Firefox, Safari and phones should work but weren't tested end to end.
