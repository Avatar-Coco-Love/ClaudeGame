# 09 — Implementation Log, part 52

Continues `09-Implementation-Log-51.md` (part 51 at 6.8 KB after session 406). Newest at the end.

Sessions 407–408 → `archive/2026-12-26-09-sessions-404-408.md` (audit 414).

## Audit 409 — old works, home ore, road preview sweep; B-185, B-186; beamnote waits on state (v1.35.350, D-490)
- No subagent tool: sweep in-session (D-232), newest first: `work`, `road`, `home`, `log`, `craft`, `save`, `grow`, `worldsetup`, `render`, their tests. `road.js`, `home.js`,
  `log.js` (count bases, one fill, events) and format 47's step: no bug found. Weave, the Antipode's rock and Rifts all tell the road's listeners.
- **B-185** (fixed): a waking machine's turn was the page's running time × its closing (0.8 s): after an hour open, about 300 turns in that moment, ~6 a frame.
  Every test and screenshot ran on a page seconds old. It now turns from the moment its halves meet, 0.5 rad/s. Test starts the page at 3,600 s; fails on v1.35.349.
- **B-186** (fixed): in the Tutorial an old work just outside the bedrock ring could be seen over it (post, glow, ⋈ on the map): 14 of 64 seeds from the ring's
  edge. The arena now switches works off. Fails on v1.35.349.
- Perf (`tools/perf.cjs`, phone, against v1.35.345): home 60 / 57 ms, loot 74 / 73, 20 Beacons 83 / 93: the same within noise.
- Debt (378), slice 6: `beamnote.cjs` waits on state, 58 → 28 s, the same 15 checks, three runs clean.
- D-484…D-489 match the code (`BEACON_COST` 2, Radiance 0 banks nothing, 4 halls, pay, save 47). Screenshot viewed: an awake machine 2.5 s after waking on an hour-old page.
- Workflow review (D-138): the specs measure pay, sites and speed well; what moves was looked at in stills only. Too little: state that depends on how long the page has
  been open, and content seen from the Tutorial. Too much: nothing new.

## Session 410 — Build: S-118a2 an awake old work powers a road (v1.35.351, D-491)
- `road.js` `build`: awake (or about to wake) machines seed `powered` beside the ring; a lit link's (x1, y1) is the end nearer its source. No save change.
- Two Beacons past the outer post of a Deep hall: dark asleep, lit awake, × 1.40 there and in the lane, the same in Surge; a rock on the line cuts only what lies past it.
- `tools/workrun.mjs` (30 s, both builds): 96 of 96 runs woke their work, no deaths. Mid: way out 0.11 / 0.18 min, pay ÷ cost 1.25 / 1.28. Start (info): 1.00 / 0.98.
  The Deep's way out is shorter than the prototype's (0.24): the run starts where it last banked, and takes the nearest of the two.
- New checks fail on v1.35.350 (stash of `road.js`). Screenshots viewed at 1280 × 800: the lit lane past its post, sparks outward. No bug found.
- `05` at its cap: v1.35.334–337 moved to `archive/`.

## Session 411 — Build: S-117b a road carries power (v1.35.352, D-492)
- New `src/power.js`; Geode, Relay, Ward and Heat Sink ask it, `road.js` keeps its lit nodes in `R.lit`. No save change.
- `geoderun --powered` (32 seeds × 20 min × 2 modes, off and on, 200 s alone): as Design 407 measured (bank × 1.08 / × 1.05, share 23.9 / 19.1 %); the unpowered lines passed as before.
- Observed: a powered 40 s Geode grew its first cell in 24.0 s on the rest of its clock; a rock on the road and it ran at 1 × the same frame, nothing lost. In 10 s a Ward
  fired 20 bolts lit, 13 dark. Ties and the wider Relay cost under 0.01 ms a frame.
- Every check in `power.cjs` compares lit with dark, so none can pass on v1.35.351 (it has no power). Screenshot viewed at 1280 × 720: four ties, thinner than the road and with a bead
  at the thing's end, read apart from it. No bug found.
- For Design 412 to look at: the Relay's wider dashed ring crosses other rings when things stand close; ties on a phone screen.

## Session 412 — Design: road power seen, the last four specs checked (v1.35.353, D-493…496)
- Outpost on an awake Veil work (Relay, Ward, Heat Sink, two Geodes) at 1280 × 800 and 390 × 844, court, lane and map viewed: ties read, reach rings don't (D-493).
- Probe `meet` (scratch): `runBot` mine, start build that buys, every family on, `scanLog` read twice a second, seeds 1–12 × both modes, 25 min or until stuck (10 of 24 runs
  end early): meetings, holds and asks as in `07-…-64`. Mined 46–54 worth/min.
- Probe `wander` (scratch): 24 seeds × 6 distances: 144 of 144 paths clean; join rate with ore standing 0.63–0.75, with ore cut 0.88–1.
- Hail and Log toasts in the real toast box at five sizes: 1 line at 390, ≤ 2 at Large. The ask line mocked in the Nexus tab at 390 × 844: two lines, all rows still there.
- **B-187** (open, fixed with S-117c): a cell can be woven over an old work's post or machine; found by reading `weaveRefusal`. Harmless: it opens after 45 s, the lane dark meanwhile.
- Found on paper: part 61's set rock would have ended the hunt (a woven wall holds hunters without a clock); part 60's ask would have hidden the goal line.

## Session 413 — Build: S-115b the first meeting (v1.35.354, D-497)
- New `src/hail.js` (`Hail`, `held`, `inLight`, `drawHail`), `hail` texts in `log.js`, ring rules in `craft.js` / `heatsink.js` / `ward.js`. No save change.
- `hail.cjs` drives the real LogBook and Hail; in play a planted-beside Chord speaks, struck it pays first and the Log line follows. New file, so it can't pass on v1.35.353; the
  ring and beam-note checks read functions and nulls that weren't there.
- Cue: loudest 50 ms -47.0 dBFS against a pickup's -40.6, peak -39.4 against -27.6. Every text 1 line at 390 px, ≤ 2 at Large.
- Screenshots viewed: the Chord's toast and ring at 390 × 844; an outpost with cargo there: one ring, the Relay's, easy to follow (three before).
- Observed on paper: held "at a boss", the Gyre's words could never be said; its own kind is excepted. No bug found.
- Two older checks met the new rules: the Heat Sink ring check now heats the beam (and wants none cold), the Feat toast check waits its turn behind the Log's line.

## Audit 414 — first meeting, road power, awake works sweep; B-188; a boss toast further off; gate keys (v1.35.355, D-498)
- No subagent tool: sweep in-session (D-232), newest first: `hail`, `log`, `power`, `road`, `work`, their callers (`geode`, `ward`, `heatsink`, `craft`, `bolide`), `toast`, `bossbar`,
  tests, `workrun`, `geoderun --powered`, `gates.cjs`. `power.js`, `road.js`, `work.js`: no bug found (wake, taking Beacons back, reload before the wake's frame, a Ward's clock).
- **B-188** (fixed): a Bolide's first words, held back by a foe near it, were judged by its pocket: said while it was already in tow, or with the ring at the empty pocket
  once it had been towed off. Now it counts where it lies, never in tow. The check fails on v1.35.354.
- **The boss toast on 320 × 568** (debt of audits 404 / 409): 44 px from the core at the middle of the screen; it now stands on the boss's bar, 123 px (Large 90). The check had an
  exemption for that phone; it is gone.
- **Gate cache** (same debt): `config-2.js` counts in a gate's key by the values its files read. Tried on the real file: a new number changes 0 of 32 keys, a changed `POWER_R` all 32.
  The cached outputs were renamed to their new keys (no file a gate reads changed); `featrun` rerun fresh matches.
- Debt (378), slice 7: touch's text, Matrix-tab and sheet loops in one world each: 31 → 21 s, the same 39 checks, three runs clean. That was the last of touch's loops.
- Perf (`tools/perf.cjs`, phone, against v1.35.350): home 68 / 68 ms, loot 99 / 102, 20 Beacons 124 / 125: the same within noise.
- D-490…D-497 match the code (B-187 stays open for S-117c). Screenshot viewed: the Gyre's words over its bar at 320 × 568 with every button and chip up.
- Workflow review (D-138): new rules were tried on things that stand still; the one site that moves was the bug. Too little: "what if it has moved since?" for state kept
  over time. Too much: nothing new.
