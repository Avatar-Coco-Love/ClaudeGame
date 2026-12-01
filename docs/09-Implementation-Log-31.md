# 09 — Implementation Log, part 31

Continues `09-Implementation-Log-30.md` (near the 8 KB cap). Newest last.

## Session 221 — Build: S-86 the far rings' Surge price; the band gates at 32 seeds (v1.15.162, D-269)
- `huntstat.mjs` `bandInterval`: bootstrap over seeds (4000 draws, fixed salt) of the pooled Drift / Surge; `huntrun`
  prints it beside the ratio. Main at 32 seeds: 0.653, interval 0.47–0.88, 12.6 % of draws in band (D-265 read 0.48–0.91).
- Knobs (scratch copies, `--no-echo --seeds=32`, all rings; Drift / Surge, interval):
  take +6 / step 0.900 (0.70–1.16) PASS, but its 16-seed Decoy saving Drift / Surge 0.610 FAIL; take +12 1.064, Kiln
  Drift 21.3 % > 18 % ceiling FAIL; damage −2 0.785 (0.58–1.02) FAIL; **damage −4** 0.968 (0.71–1.30), floor (worst
  Deep Surge −0.5 %, −2 SE −2.8 %), ceiling, power (7.8 / 8.0 % vs 2.9 / 2.6 %) and reach (87 %) ok; 16 seeds: Decoy
  1.206 PASS, Feint PASS (its 16-seed band reads 1.289, no longer the gate). Kiln Surge 24.9 → 13.6 %, Shoal 11.3 → 10.0 %.
- First tries read the hunter's spawn cell's ring: Deep Drift moved (4.2 → 2.2 % with take +6), spawns past the
  Deep / Shoal line. Now the core's ring at spawn (as the tier), Deep rows unchanged.
- Smoke: the cost check reads a new 32-seed all-ring run (~3–4 min on a spare core); smoke total 932 s (938 before),
  so the 16-seed Deep run stays. New `tracer.cjs` checks: `bandInterval` on fixed inputs + the line; Shoal / Kiln −4 / −8
  for a Tracer and a Pincer lead. Both fail on v1.15.161 (no export, no `far`).
- Noted: a first smoke run had 2 browser FAILs (S-38 cache name, S-29) from bumping `VERSION` while it ran; re-run clean.

## Session 222 — Design: Surge play-test in the Shoal / Kiln; M21 the Gel specced (v1.15.163, D-270)
- Play-test (Playwright, `?dev`, max build, Surge, 20 s a ring, beam swept but not aimed at foes, a Tracer + Pincer pair
  called; screenshot viewed): Kiln hull 280 → 21. By source: Glitches 160, hunters 91 (contacts 18 / 19, as D-269's
  Kiln −8), Spitter 8. So after S-86 the Kiln's Surge price sits mostly in tier-3 Glitches, which a player answers by
  aiming (Q-029 stays leaning no). Shoal: 0 damage; the dev room was sealed, so neither hunter found a field cell to
  spawn on (expected: `spawnTracer` needs a reachable cell 16–24 steps out; not a bug).
- Q-051 closed (D-270): M21 is the Gel, S-87a…d in `07-…-28`. Probe (scratch, `vaultSites` + `chooseSpires`): 4 pockets
  at d 54–76, ≥ 12 cells from every vault / Spire centre and 10 inside the edge, fit in all 128 worlds (64 seeds × 2 sizes).
- Supply read for the header rule: beads ≤ 2 ▲/min with all 4 pockets farmed vs ~2 ▲/min from a parked kill farm
  (Q-007, D-018); S-87d's gelrun measures the real rate per mode. Q-057 (Ripple on Scanner / Chart) opened.

## Session 223 — Build: S-87a Gel pockets (v1.15.164, D-271)
- `gel.js`: `gelSites(seed, size, spires)` (stream 'gel', 11 draws a try), blobs clipped to the Deep, carved in `Game`
  after the Anomalies, before the Spire stamp; `world.gel` overlay. Cling → `gelMul`; `beamRange()` replaces every
  `stat('range')` read (beam, weave, feint, the Pulse aim line), `coreLight()` the core's light hole. Save format 30,
  `gelSkip` (step: sites touching explored / broken cells, the save's own Spires). Minimap jade, legend row "Gel".
- B-132 (caught before merge): the gel fill was painted in pass 1, then `paintFacets` cleared every open cell, so no
  gel showed with Faceted rock on; the screenshot showed it, now painted after the facets.
- Observed: seed 4242's first pocket sits wholly in open cave (0 rock cells carved), so the save test picks the site
  with most rock. Crossing 6 gel cells: 2.37 s vs 1.10 s open (2.15×); the move-kill check divides out the gel's step
  share (else a 0.5 step read as a wall). `gel.cjs` (5 node + 1 browser checks), colours +1 group (8 pairs).
- First smoke 833/841: tests pinning "nothing else changes" (format-17 hash, Spire, lair) now skip gel cells (the
  pocket is new ground; the hash reads a gel cell as generated, so the pins hold); feint.cjs's old save found the
  format by `STEPS.length` (B-114 again: now the step that adds `feintSeen`); legend 15 kinds; two bot gates → D-271.
- Read once: `perf.cjs VP=phone ONLY=base,gel` (new `gel` run, first pocket): mean 45.0 vs 44.2 ms, p95 66.7 vs 66.6.

## Session 224 — Audit: B-133 the gel legend row, 09 archive (v1.15.165, D-272)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `gel.js` (sites, carve order vs vaults /
  Spires / Anomalies, `clearGel`, glints), the S-87a hooks (`beamRange` / `coreLight` readers, the move-kill divide,
  chunk rims vs dirty neighbours, the 29 → 30 step's Spire choice = Game's), S-86 `HUNTER_FAR_DMG` (contact stays > 0),
  which gate tools build a Game without `runBot`. No open debt carried twice (D-144).
- **B-133** (fixed): the legend noted only a pocket's first seen cell, so a zoomed / panned map over its lower part had
  jade cells and no Gel row. New `gel.cjs` row fails on v1.15.164 (noted 0), passes after.
- Checked, no bug: blob reach 6.6 + vault half 3 < `GEL_GAP` 12 (no vault wall opened); a Weave cell in gel keeps the
  overlay; Anomaly / aurora reads keep `LIGHT_RADIUS` as D-271 says; `featrun` builds its own Game with pockets (passes).
- Archived 09 sessions 214–218 word for word (`archive/2026-12-01-09-sessions-214-218.md`); 05 is 7 KB, kept.
- Workflow review: S-87a's legend check stood the core at the pocket centre only. Too little: a map mark tested at one
  window position (kin to audit 219's one-device wheel, a different slip: placement, not input). Too much: none seen.
  Rule (D-272): a map / legend check also places the window off-centre on what it marks.

## Session 225 — Build: S-87b Gel beads (v1.15.166, D-273)
- `gel.js`: `beadSpots` (6 seeded cells a pocket), `updateBeads` (touch → 1 ▲ into cargo, regrow on play time capped
  0.1 s a frame), `loadBeads` / `saveBeads`, `drawBeads` (5 px hexagon, slow bob, still under reduced motion). Save 31.
- `gel.cjs`: new S-87b row (touch, Drift = Surge, full cargo, 120 s regrow, a 600 s gap grows none, save keeps counts and
  timers, an old save loads full); the browser row counts beads at High and Low (12 / 12 in view). Fails on v1.15.165
  (`beadCount` missing). Screenshot 390×844 viewed: beads read as small jade hexagons in the lit pocket; dim but clear.
- Observed: beads at 5 px are small on a phone; watch in S-87d's play-test whether 6 px reads better (no change now).

## Session 226 — Build: S-87c the Ripple (v1.15.167, D-274)
- New `ripple.js` (BFS cell-to-cell wander, Surge tell → lunge → surfaced, Drift flee → surface → tag, reward, back
  timer, rings + lens drawn over the dark); hooks in `game.js`, `spitter.js` (`beamFoes`), `ward.js`, `render.js`,
  `audio.js` (`rippleTell`), `gel.js` (save `[count, timer, rippleBack]`), `save.js` (format 32).
- `ripple.cjs` (in smoke): Surge tell 0.6 s → lunge hits 16 → surfaced, beam foe (not a Ward's) → beam kill; Drift
  flee > 3 cells → surface → tag, never hurt; reward equal (6 beads + 3 ▲); back after 300 s, a 600 s gap counts 0.1 s;
  save keeps the timer, an old save loads it home; 8 seeds × 600 s never off gel; a death mid-lunge. Browser: rings
  under, the lens surfaced (390×844 screenshot viewed: a small jade lens by the core; small but readable).
  `audio.cjs`: rippleTell peak -35.4 dBFS (vent tell -33.7). Each row fails on v1.15.166 (no `ripple.js`).
- Observed (32 pockets, 8 seeds): a Drift core that waits and then chases the surface point tags 0 / 32 in 1.5 s; one that
  follows the ring trail from the start tags 32 / 32 at thrust 0, 3 and 6. The tracking face works as a chase; S-87d's
  gate measures it (knob `RIPPLE_SHOW_S`). At beam 0 (1.6 hp/s) a surfaced Ripple (hp 5, 2.5 s) cannot be killed; at
  beam 3 it dies in ~1.2 s. Deep players have upgrades by then; S-87d measures it.
