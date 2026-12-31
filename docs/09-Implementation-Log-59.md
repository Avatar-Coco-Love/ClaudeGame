# 09 — Implementation Log, part 59

Continues `09-Implementation-Log-58.md` (part 58 at 7 KB after session 446). Newest at the end.

## Session 447 — Design: Thieves and Defend read again, Long night and ≡ specced (v1.40.388, D-544)
- No gameplay code. `07-Build-Specs-73.md`: corrections to S-128 and S-129, S-131 (Long night), S-132 (≡).
- **Played at 390 × 844:** Arc's two rows and the Scanner's marks in the Deep. The rows read well. Dim ore 5 cells off is hardly there without a ping, as meant; the marks are the clearest thing on the screen.
- **B-214 (open, goes first in Build 448):** `light.js` keeps a canvas for every light radius. Leaving gel eases the radius for 2.5 s: three exits left 437 sprites, 100 MB at 1280 × 800. In the game since S-87a. A likely cause of a phone's page reloading by itself after a long time in the Deep; not reproduced on a phone.
- **Read against the code:** S-128 said the title's Drift line would be true; it says creatures may take cargo. Its row promised ▲ and ◆ everywhere and all cargo back; neither holds. S-129 left its wait unsaved (a reload would farm it) and took "spawns wait as in a Wake" for free (seven files read `game.wake`).
- **Long night, measured** with a new bot that knows only ore it has had in its light (16 seeds × 10 min a cell, two sets of seeds in Drift): the tables are in S-131. The surprise: at a quarter of the light mining falls only 3–15 %. What the bot can't tell: how it feels, and that a person loses the way more easily. The build asks for screenshots, the owner for a try.
- The pause menu fits at three phone sizes without a scroll.

## Session 448 — Build: Thieves are a switch, off (v1.40.389, S-128, D-545); B-214 fixed
- **B-214 fixed:** `light.js` rounds a hole's radius to 2 px steps and keeps ≤ 64. 20 walks out of gel at 1280 × 800: 31 sprites, 7 MB (old code 3,002, 672 MB).
- New: `mods.js`, `modsui.js`, `tools/thiefrun.mjs` (a smoke gate, 2 threads), `tests/thieves.cjs`; format 52. `game.setThieves`.
- **The probe found what the spec's table could not show:** standing still on a Relay in the Kiln paid 0.80 of mining, and the bite of 1 broke `biomefoe`. Six variants read; the one kept is in D-545.
- Haul, Deep, relay, feat and parity bots build their own `Game`: they set `mods` too, or their Drift would have gone calm unseen.
- Seen at 390 × 844 and 320 × 568 Large: the row reads well; On takes five lines at 320 Large.
- Not checked by a person: whether the pay for a thief feels like enough.

## Audit 449 — the newest code; settings in two tabs; the store said what Drift no longer does; B-215, B-216 (v1.40.390, D-546)
- No subagent tool: sweep in-session (D-232), newest first: `mods`, `modsui`, `light`, `oredim`, `arclevels`, then every line builds 445–448 changed in `arc`, `beam`, `hunter`, `mote`, `burrower`, `rift`, `world`, `terrain`, `facets`, `hud`, `game`, `save`, `grow`.
- **No bug found in how the new code plays.**
  - The map's colours after 5 min of digging in five rings, both modes, an open Rift with it: each explored cell as a full repaint gives it (0 of 4,883 differ).
  - 50 min of play (top build, both modes): no list in the game grows; 3 light sprites, ≤ 28 glow sprites, ≤ 12 chunks kept.
  - `perf.cjs` (1280 × 800, ×4): draw 4.3–7.4 ms a frame in play (8.3 with 300 pickups, 14.4 with 20 Beacons too); the pack 1.25 × the Deep's mean, with other jobs running beside it.
  - The Nexus, Research and Craft tabs at 390 × 844 and 320 × 568 Large: nothing spills, no button under 44 px; at 390 the scroll stays where it was after a buy.
- **B-215 fixed** (open since 439, passed over by 444: D-144): each tab wrote its settings whole. Turn screen shake off in one, turn the HUD card on in the other: shake was back on.
- **B-216 fixed:** S-128 took "creatures far out may take some of your cargo" from the title; the store listing and the title's picture (the app's install window, the first store picture) still said it.
- **Found, for Design 452:** the mining bot in a world with bolides. It brushes one, tows it unasked, and hangs on its line in its own one-wide tunnels: 244 times in 32 runs of 15 min, 6 runs never got home. Q-062 (letting go) asked for just this evidence. `runBot` ends such a run early and says nothing; no gate mines with bolides on (`bolidrun` tows on purpose), so none is touched.
- **Proof:** with the old `main.js` and listing the two new checks fail.
- D-540 … D-545 against the code: all match. No file over 600 lines.
- Viewed: the title picture taken anew, the Research tab at 390 × 844.
- **Workflow review** (D-138). Too little: a public sentence was changed where the game shows it, and its copies outside `src/` were not looked for; a check holds that pair together now. Too much: `docs/02` told every session since 430 again, in the one file each session reads; it keeps the last five now.

## Build 450 — S-129, Defend the Nexus; Arc Beam's row (v1.40.391, D-547)
- **New:** `defend.js` (state, waves, raiders, the wait), `defendui.js` (row, hint, toast), `defendview.js` (pips, raiders, ways in, the ranks' segments), `tests/defend.cjs`, gate `tools/defendrun.mjs`. `flow.js` `ringField` (steps from a disc, woven and set rock open). `mods.js` `held(game)` = a Wake or a defence, asked by `glitch`, `hunter`, `mote`, `burrower`, `weather`, `rift`, `wander`, `hail`, the music. `bossRead` gives the wave as a banner with `ring: null`.
- **Measured,** 24 worlds dug 5 min, raiders that did not get away with 0 / 2 / 4 Wards, a defender 0.25 s late with an unsteady aim:

| Rank | start build | mid | max |
|---|---|---|---|
| 1 | 96 / 100 % | | |
| 2 | 28 / 97 / 100 | | |
| 3 | 0 / 91 / 98 | 98 / 100 | |
| 4 | | 70 / 97 | |
| 5 | | 26 / 86 / 94 | 99 / – / 100 |

- Surge at rank 1: nine touches a defence, no death. All 24 worlds had a tunnel long enough.
- Seen at 390 × 844 and 320 × 568 Large: row, ways in, a raider with its piece, the pot at 8 of 12, the segment. The row's ranks and button went under its text: beside it the rank buttons were 29 px wide at 320. The row was made two lines shorter after `ask.cjs` found it pushing an upgrade off the sheet at 390 × 844.
- Not checked by a person: whether 4 min is the right wait, and whether the raiders read well against a bright Nexus.

## Build 451 — S-132, ≡ opens the pause menu (v1.40.392, D-548)
- `#menu-btn` presses `escape` (`main.js`); `pausemenu.js` saves as it opens. New words: the button's title, the Guide's ≡ row, `TUT_DONE_LINE`, the README.
- `quitToTitle(page)` in `pinworld.cjs` takes the place of the ≡ click in 11 test files.
- **Found by the new check:** a double tap on ≡ at 568 × 320 opened the menu and pressed Resume. Fixed in the same PR, before it shipped.
- **Proof:** with the old `src/` the ≡ checks in `menus.cjs` fail. They run at 390 × 844 Surge, 320 × 568, 568 × 320 and 1280 × 800 Drift, and in the tutorial.
- Viewed: the menu at 390 × 844; the tutorial's last line at 320 × 568 Large.
