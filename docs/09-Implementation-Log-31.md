# 09 — Implementation Log, part 31

Continues `09-Implementation-Log-30.md` (near the 8 KB cap); sessions 221–223 archived in audit 229 (`archive/2026-12-01-09-sessions-219-223.md`). Newest last.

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
