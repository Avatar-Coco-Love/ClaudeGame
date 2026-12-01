# 09 — Implementation Log, part 32

Continues `09-Implementation-Log-31.md` (at the 8 KB cap). Newest last.

## Session 227 — Design: M21 play-test; the Ripple fight at any beam (v1.15.168, D-275)
- Probe (scratch, `Game` headless, 8 seeds × 4 pockets, core 2.5 cells from the Ripple, hunters off). Surge, a bot
  that holds 1–1.5 cells off the surfaced Ripple and beams it: beam 0 kills 0 / 32 (3 lunges, 48 hull); beams 1 / 2 / 3
  / mid kill 32 / 32 in 2.8 / 2.2 / 1.9 / 1.7 s, one lunge. A bot that rams it (0–0.5 cells): 0 / 32 at beams 0–3,
  32 / 32 only at mid (it kills before reaching the centre). Drift, a bot steering at the Ripple with a 0.25 / 0.5 s
  lag: 32 / 32 tags at thrust 0 and 3, median 2.2–2.9 s.
- **B-134** (open, S-87c2): a surfaced Ripple whose centre is on the core is never hit: `beam.js` `rayT` keeps the
  B-123 nose hit for hunters only; the trace showed hp stuck at 0.48 with the beam on, d 0.0 cells, until it dove.
- Scratch copy with the B-134 condition + hp kept across dives: Surge 32 / 32 at every beam and stance (beam 0:
  2 surfacings, median 8.6 s, 32 hull). Reverted; S-87c2 builds it (D-275). Gel beam range at range 0: 1.8 cells.
- Screenshot pair 390×844 (bead 5 vs 6 px, `GEL_SHOT`, viewed): at 5 px the hexagon reads as a dot next to the round
  Ripple rings; 6 px reads as a hexagon. A bead under the zone toast is hidden for its 2 s (fine: toasts fade).
- Docs: `07-Build-Specs-29.md` (S-87c2, S-87d rewritten: bot stances, mid build, deaths rule); Q-057 closed no;
  `05` entries v1.14.141–150 moved word for word to `archive/changelog-v1.14.141-v1.14.150.md` (cap).

## Session 228 — Build: S-87c2 the Ripple fight at any beam (v1.15.169, D-276)
- **B-134** fixed: `rayT` gives a Ripple the on-core nose hit (as hunters, B-123). Hp kept across dives, death and mode
  switch; reset only on its return / a new game / a load. `GEL_BEAD_PX` 5 → 6.
- `ripple.cjs` +3: a core 3 px behind the surfaced centre beams it (hp 5 → 3.76 in 0.5 s at beam 1); beam 0 survives
  surfacing 1 (hp 1.03 after the dive), keeps it, dies on surfacing 2 at 8.5 s (spec probe: 8.6 s); the Echo on
  Defend shoots a wounded surfaced Ripple. The first two fail on v1.15.168 (stashed: hp stays 5; beam 0 resurfaced
  5 times at hp 5). Noted: my first on-core test put the core 3 px *past* the centre (t0 = −15 < −NOSE), outside the
  fix's window by design; the window is "centre between the core's centre and its nose".
- Screenshot 390×844 (`GEL_SHOT`, viewed): 6 px beads read as hexagons beside the rings; bead counts unchanged.

## Session 229 — Audit: B-135 a Ripple killed as the core falls, 09 archive (v1.15.170, D-277)
- No subagent tool: sweep in-session, newest code first (D-232): `ripple.js` (route / follow / lunge edge, the reset
  path, the reward, draw culling), `gel.js` S-87b beads (regrow, touch, save clamp), the frame order around
  `updateRipples`. No open debt carried twice (D-144).
- **B-135** (fixed): the Echo (after `updateRipples`) or the beam brought a Ripple to hp 0, then a Glitch / boss / Burrower
  hit killed the core (or the mode switched) before its pass: `resetRipples` dived it at hp 0 (S-87c2 keeps hp), so
  the kill never paid and it lunged again as a dead foe. Now it pays there. New `ripple.cjs` row (mode switch + death)
  fails on v1.15.169 (state under, kills 0, beads 0), passes after.
- Checked, no bug: a route from a cell under it with no gel path returns [] and re-rolls; a lunge never leaves its
  gel; D-271…D-276 numbers match `config.js`. Noted: a pocket with < 6 cells would keep a bead timer running (none seen).
- Closed audit 219's Mac-mouse wheel watch (carried once, quiet). Archived 09 sessions 219–223 word for word
  (`archive/2026-12-01-09-sessions-219-223.md`); 05 at 6 KB, kept.
- Workflow review: too little: S-87c2 made hp outlive a reset and tested the reset only with a wound mid-range. Too
  much: none seen. Rule (D-277): a value that survives a reset is tested through it at its edge.

## Session 230 — Build: S-87d the Gel gate, M21 closes (v1.16.171, D-278)
- `tools/gelrun.mjs` + runBot route `hook`. Mid, 32 seeds × 15 min: Drift 9.35 / Surge 9.17 ▲/min, 1.019
  [1.01–1.03]; Ripple taken 384 / 425 visits Drift, 384 / 433 Surge; hull lost in gel Surge 11386, deaths in gel 0 / 0,
  1 Surge death elsewhere; stuck 0. Crossing (8 seeds, each pocket's longest route) 152 s gel vs 58 s open (× 2.62).
- Start build (report): 6.77 / 5.66 (1.196, interval 1.11–1.29), taken 41 % / 35 %, Surge 216 deaths (105 in gel):
  the Ripple fight at beam 0 still costs Surge hull and time. Not gated (spec: mid); left for Design (`04`).
- Gate on main first: passed, no knob. Smoke: `ripple.cjs` reads the gate line (prestarted, ~3 min a core).

## Session 231 — Design: M22 picked, the Geode (v1.16.172, D-279, D-280)
- Play-test (390×844, a new 256 world, Surge, start build, dropped into a Deep pocket): the Ripple lunged after 5 s for
  16 hull and dived; beads and rings read at 1× and 2×. A faint dark row across the pocket at 1× DPR is gone at 2×
  (canvas scaling, not a bug; watch it in S-88a's shot).
- `gelrun --start` (8 seeds): 1.159 in band, taken 41 % / 37 % (both modes miss at beam 0), Surge deaths 54 (27 in
  gel): the build's gap, not the mode's (D-279). Mid re-read: 1.019, gate PASS.
- Picked M22 (D-280): the Geode (Crafting, pays), over mirrors, fault chains, a probe-only milestone. Specs S-88a…c
  in `07-Build-Specs-30.md`; Q-058 (foes drain it?) leaning no; Q-007 waits on S-88c's gate.


## Session 232 — Design: M22's S-88a…c refined (v1.16.173, D-281)
- Play-test (320×568 phone, 2× DPR, the pinned 256 world, Deep at d 56, a Decoy carried): beside the Decoy's `◈`
  button, the spec's `◇` reads as the same glyph; `⬢` is plain at a glance, in Crystal cyan and Prism magenta.
- Mid miner baseline (`surgebot mine`, 6 seeds × 20 min): Drift 42.1, Surge 45.3 worth / min, 0 deaths.
- Found in the spec (none built yet): mining a grown cell left open floor that never regrows, so a Geode paid
  16–36 worth for a 56 cost; one 60 s clock paid the Veil 2 / min and the Deep 4.5; share ≤ 20 % and pay back ≤ 15
  min had no common rate at cost 56; a `game.rng` stream would not reproduce after a reload; pale lime sat 2 ΔE from
  the Ward. Colour grid (L ≥ 70, 4 visions): nothing clears 25 ΔE from the placed items.
- Fixed in `07-Build-Specs-30.md` (D-281): re-crust to ROCK, `GEODE_RATE` 3 worth / min (Crystal 40 s, Prism 90 s),
  cost ● 2 ▲ 4 ◆ 20, pay back on grown worth, a per-growth seeded stream, ore colour + `⬢`. Q-058 settled no.


## Session 233 — Build: S-88a, the Geode (v1.16.174, D-282)
- New `geode.js` (craft, place, grow, re-crust, save, draw); wired through `craft.js`, `game.js`, `main.js` (Craft
  row, button, hint, toasts), `render.js`, `weave.js` (no lay on a Geode), `boss.js` (lair refund). Format 33.
- `tests/geode.cjs` (11 node + 1 browser, in smoke): cost / caps, 4 refusals, ROCK-only growth, 40 s / 90 s periods,
  Drift = Surge, mine → ROCK unbroken → regrow, save + load at the edge, no wall-clock catch-up, pickup, old save, junk.
- Observed: the first test assumed 3 growths in 3 × 90 s of 1/60 frames; float sums give 2 (the edge the spec asked
  for). 390×844 frame: the cyan hexagon reads in its rock pocket beside 3 grown Crystals; small but plain.
- No sound or map mark yet (S-88b).
