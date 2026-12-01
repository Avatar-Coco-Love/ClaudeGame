# 07 — Build Specs, part 29: M21 after the play-test (Design 227, D-275)

Continues `07-Build-Specs-28.md` (S-87a…c built). Build order: S-87c2 → S-87d (S-87d below replaces part 28's text
where they differ). One PR each (D-063), each usable end to end (D-139). Numbers in `config.js`, never inline.

## S-87c2 — The Ripple fight at any beam: on-core hits, wounds that last, a bigger bead
Play-test (`09` s. 227, 8 seeds × 4 pockets, a bot entering 2.5 cells from it): Surge kills 0 / 32 at beam 0 (1.6 dps
× 2.5 s up < 5 hp) and 0 / 32 at beams 1–3 when the core rams it (B-134); Drift tags 32 / 32 at thrust 0 with a 0.5 s
reaction lag. So the Surge face is closed to a weak or brave core while the Drift face is open to all.
- **B-134:** `beam.js` `rayT`: a Ripple whose centre is on the core (t0 in [−NOSE, 0)) is hit at the nose, as a hunter
  (B-123, D-259). One condition: `e.ripple || game.hunters.includes(e)`. Lens / Burrower gates keep t ≥ 0 (D-250).
- **Wounds last:** a surfacing keeps the Ripple's hp (only its return after `RIPPLE_BACK_S`, a new game or a load sets
  `RIPPLE_HP`). Beam 0 then kills on the 2nd surfacing (probe: 32 / 32, median 8.6 s, 32 hull); beam ≥ 1 is unchanged
  (32 / 32 in 1.7–2.8 s, one lunge). The hp bar already shows the wound between surfacings. hp is not saved (unchanged).
- **Bead** `GEL_BEAD_PX` 5 → 6 (screenshot pair viewed: at 5 px the hexagon reads as a dot beside the round rings).
- **Tests (`ripple.cjs`, `gel.cjs`):** a core on the surfaced Ripple's centre beams it (fails on v1.15.168); beam 0
  kills within 2 surfacings with hp kept across the dive; Echo Defend still hits it surfaced. Each fails on today's
  code. Browser bead row unchanged (counts). One 390×844 screenshot, viewed.

## S-87d — The Gel gate: Drift and Surge pay the same in a pocket; M21 closes → v1.16
- **Tool `tools/gelrun.mjs`** (headless, as `huntrun`; reuse `huntstat.bandInterval`): per seed and mode, a core
  with the mid build (`beam 4, range 3, thrust 3, cargo 4, magnet 2, hull 2`, as `surgebot`) starts at the Nexus and
  loops: fly the open-cell route to the nearest pocket with beads or a Ripple home, gather its beads (nearest first),
  take its Ripple, bank. Surge: hold 1–1.5 cells off the surfaced Ripple and beam it; Drift: steer at its rings with a
  0.25 s lag (the rings are what a player sees). Hunters and Glitches on, as a real run. 32 seeds × 15 min × 2 modes.
- **Prints:** ▲ / min from gel (beads + Ripple ▲) a mode, the ratio with its 90 % interval; Ripple taken / pocket
  visits; hull lost in gel; deaths; pocket crossing time vs the same route open (the drag's price); `--build=start` row.
- **Gate (smoke reads a 32-seed run on a spare core; else a cached report, as the hunter band, D-269):** ratio
  Drift / Surge in 0.8–1.25 with the interval overlapping it; Ripple taken ≥ 50 % of visits in each mode; no mode's
  deaths in gel > 2 × the other's. Run on main first; a gate main fails ships as a report and Design takes it (D-258).
- Knobs if out of band, one at a time: `RIPPLE_SHOW_S` 1.5 → 2 / 1 (Drift), `RIPPLE_DMG` 16 → 12 / 20 (Surge).
- **Close:** `04` M21 ✅, `VERSION` → 1.16.<n>, `01` scope line, Guide untouched (no new button). Next: a Design
  session picks M22 from `04`'s owner ideas or a new Q (none is queued).
- Cut (D-270): gel in the Shoal / Kiln, foes slowed by gel, a gel upgrade or research, a new currency, beads pulled by
  the Attractor, a Ripple outside its pocket, gel cells the beam can cut. Cut here (D-275): a Ripple on the Scanner.
