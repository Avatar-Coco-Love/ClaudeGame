# 09 — Implementation Log, part 53

Continues `09-Implementation-Log-52.md` (part 52 at 7.9 KB after audit 414). Newest at the end.

## Session 415 — Build: S-116b the Nexus asks; M43 done (v1.36.356, D-499)
- New `src/ask.js` (families, pay, save; what the bots load) and `src/askui.js` (pick, line, hint, map ring; screen only). Save format 48: `ask`. `seepSeen` exported.
- `ask.cjs`: every family × both modes pays once; asked exactly when hud.js notes the mark, one explored cell at a time; Grow keeps every ask of a 160 world on its site;
  in play an asked Chord struck: one stored save has the site, the ▲ and no ask, and a reload adds nothing. New files, so it can't pass on v1.35.355.
- The line: two lines at 390 px with all four rows still there, one at 1280, up to four at 320 × 568 Large (the sheet scrolls there anyway).
- Screenshots viewed: the tab at 390 and 320 Large, the hint, the big map with its ring among ~50 marks: found at a glance. No bug found.
- All gates reran once: the save and `game.js` changed (no bot has an ask).
- One smoke run timed `new Game` in a Grained world at 1.24× plain (limit 1.15). Three quiet runs each: 1.08–1.09× here, 1.08× on v1.35.355: noise of a loaded machine, not this
  change. Watch it at the next audit.

## Session 416 — Build: S-118b the Wanderer; M45 done (v1.37.357, D-500)
- New `src/wander.js` (path, tunnel, company, gift; what the bots load) and `src/wanderview.js` (body, light, map mark, toasts, hum). No save change. Log row 19; `music.wander`, two cues.
- Path on the real worlds: 134 of 144 spots (24 seeds × 6 distances) have one, all pass within 6 cells, ~60 cells opened, 1.5 ms to plan (4–5 at most); the other ten are
  nearly all inside a site. No cell within 2 of any site ever opened.
- `wanderrun`: the first try paid 1.38 × the mining; the gift cut (D-500), now 1.13, Surge ÷ Drift 0.95, 138 of 144 visits ended in a gift (the rest: the bot's own beam).
- Bot lesson: a brain that asks "room < 2?" each frame leaves the Nexus half unloaded, since the first item banked makes room. `wanderrun` holds the trip until empty;
  `workrun` has the same slip (its rate is a little low), left as it is: for the next audit.
- Screenshots viewed (1280, 390): seen coming in the dark, bright when near, the arc fills, the gift's toast then the Log's. Every gate reran (`game.js`, `surgebot.mjs`).
- First full smoke 1,439 / 1,442: `facet.cjs` × 2 and `relay.cjs` spell out how many lights each of the Renderer's light sets holds; there is a fifth set now (the
  Wanderer's, empty there), so their expected lists got one more 0. The Grained world build read 1.09× plain (limit 1.15).

## Session 417 — Design: pace, the thief in Drift, the second hour (v1.37.358, D-501…506)
- No gameplay code. Played: a road down a Wanderer's tunnel, the ask (screenshots at 1280 and 390 viewed; both read well). Everything else by bots on scratch copies.
- S-113c could not have passed as specced; now prices, bite and gate are prototyped together: Drift 65 of 72 seeds, Surge 71 of 72, `huntrun` unchanged.
- **B-189** (open, S-113c): in Drift a Tracer's bite (34 worth) empties a new player's whole hold. Found by asking why one pace seed bought nothing.
- **S-117c** checked against the code: names whole; one check asked for hunters that can't come (D-504).
- Nearly a mistake: `parity.mjs` alone says Surge pays double; the journey (upgrades by minute, less Integrity) says equal. Measure what the player gets, not one rate.
- The largest number found: three Relays add 80 % income, the whole second half of the Matrix 31 %. Specced as S-119a.

## Session 418 — Build: S-113c the reward gate; M42 done (v1.38.359, D-507)
- `upgradeCost` eased, `TRACER_TAKE_HOLD` in `hunter.js` `touch`, Drift's words in four places, `pacerun.mjs` rewritten as a gate (first in `SMOKE`), its bounds in `config-2.js`.
- **B-189 fixed.** New check in `tracer.cjs` fails on v1.37.358 (a new hold loses 20 of 20). `tracer.cjs` / `pincer.cjs` checks of the full bite now run on a hold of 80.
- `huntrun --no-echo --seeds=32` printed the cached output byte for byte: strong builds see no change, as D-502 promised.
- Old saves: a price is only read at the next buy, so nothing to upgrade. Every gate reran once (`config.js`).
- First full smoke 1,442 / 1,445: the new minor had no name in `historyparts.js` (two checks), and the longer Drift words made the mode switch's toast three lines, under ◈ on 568 × 320.
  The toast now leaves out the last sentence, in both modes; `touch.cjs` measures the words the switch really says.
- Screenshot viewed (title, 320 × 568): the Drift card holds its new words in four lines, level with Surge's.

## Audit 419 — asks, Wanderer, prices sweep; the smoke in two lanes; B-190 (v1.38.360, D-508)
- No subagent tool: sweep in-session (D-232): `ask`, `askui`, `wander`, `wanderview`, the bite, their wiring in `game` / `main` / `hud` / `music` / `log`, `workrun`, `wanderrun`, `pacerun`.
  No bug in play. Tried on paper: an ask across Grow, a reload mid-visit, a Bolide moved since, a Rift, Wake or death mid-visit, sheets and pauses. D-499…D-507 match the code.
- **Browser files in two lanes** (debt of six audits): the whole smoke, gates cached, 1,091 → 703 s here; the browser files 870 → 522 s. The same 1,445 check names, serial and in lanes,
  plus 3 new ones. One check broke in the first try: `ending.cjs` slept 3 s and missed the 5 s sequence; it now reads it by the sequence's own clock.
- `workrun` empties its hold on every trip: mined before 56.1 → 58.9 worth a minute, pay ÷ cost Veil 1.25 → 1.21, Deep 1.28 → 1.21, Surge ÷ Drift 0.97 → 0.94: PASS.
- **B-190** (open, Design 422): the same slip sits in the other site gates. With the trip held in `surgebot`'s hook (tried, not kept), new against old, "mined a minute" and verdict:
  - `bolidrun` 37 → 58 Drift, 42 → 68 Surge: a Bolide pays 0.76 / 0.65 of mining, not 1.27 / 1.08. FAIL (≥ 0.8): the largest miss, its pay is too small.
  - `seamrun` 57 → 71, 62 → 84: a Seam 0.98 / 0.78. FAIL by a hair in Surge. `temperrun` Surge ÷ Drift 0.91 → 0.83, FAIL (few veins: 17 / 15).
  - `geoderun --powered` Drift ÷ Surge 1.17 → 1.25, FAIL at the bound; shares fall to 20 % / 14 %. Chord, Gel, Seep, Knot (both plans), Works still PASS.
- Workflow review (D-138): every gate compares a site to "mining", and nobody had checked that the bot mines well; a yardstick needs its own check. Too much: nothing new.

## Session 420 — Build: S-117c set rock, B-187; M44 done (v1.39.361, D-509)
- `T.SET` beside `T.WOVEN` in every place the spec listed; that list was whole. `weaveRefusal` split: `groundRefusal` (what never holds laid rock) also cleans a save's `set`.
- **B-187 fixed:** `weaveRefusal` asks `workCell`. New check fails on v1.38.360.
- **Found by the browser check, not the spec:** a ring round a Beacon crosses its own road; the gate there darkened it and every cell after it was woven (9 of 20 set). Now 19 of 20.
- **B-191 found and fixed:** a core pressed against a wall on its right or below was saved half a pixel inside it (`Math.round`), and a load then put it back at the Nexus. Measured in the Nexus's
  own room: thrown 184 and 143 px. Out in the Deep it was the whole way home. Old as saving itself; every auto-save while hugging a wall had it.
- Den checks, Surge, 90 s: closed, 0 hunters spawned; one cell open, they come and reach the core. One already out when the last cell shuts gives up after its 6 s; behind a woven wall it waits.
- Screenshots viewed at 1280 × 800 and 390 × 844: set and woven told apart at once, side by side.
