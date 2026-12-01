# 07 — Build Specs, part 28: M21 the Gel (Design 222, D-270)

Continues `07-Build-Specs-27.md` (all built). Build order: S-87a → S-87b → S-87c → S-87d; one PR each (D-063), each
usable end to end (D-139). Logic in a new `gel.js` (`game.js` is 550 lines). Numbers start in `config.js`, never inline.

## S-87a — Gel pockets: drag, cling, a shorter beam and light (no income yet)
- **Sites:** `gelSites(seed, size, spires)` (seeded stream `'gel'`, chosen in `Game` after the Spires, as Anomalies):
  `GEL_COUNT` 4 pockets in the Deep ring on every size (one rule; the Shoal keeps the Undertow, so a push and a drag
  never share a cell), centre d `GEL_D` [54, 76], ≥ `GEL_GAP` 12 cells from every vault and Spire centre and from each
  other, centre ≥ 10 cells inside the map edge; `GEL_TRIES` 40 per pocket, fewer if none fits (a 64-seed probe fit 4 in all 128 worlds).
- **Shape:** a seeded blob, radius `GEL_R` [4, 6] cells (radius × (0.8 + 0.4 noise) per angle), carved open (no
  yield, as a vault room) before the Spire stamp; never on bedrock, a Spire core or facet. `world.gel` (Uint8Array,
  pocket id + 1 per open cell) is the overlay; the cells stay `T.EMPTY`, so collision, the beam, hunter fields, the
  Weave and saves of cells are untouched. A woven cell may be laid in gel (it is open).
- **Drag (realized only, intent untouched, pillar 5):** `gel.cling` 0..1 is 1 while the core's centre cell is gel, then
  falls to 0 over `GEL_CLING_S` 2.5 s. With c = cling: accel k × (1 − 0.7c) (`GEL_ACCEL` 0.3 at c = 1) and the step
  passed to `moveBody` × (1 − 0.5c) (`GEL_SPEED` 0.5). `p.targetVx/Vy` stay intent × thrust; tests read them.
- **Beam and light:** `game.gelMul(x)` = 1 − (1 − x)·c; beam range × `gelMul(GEL_BEAM)` 0.6 (Focus, Wide, Pulse, Arc,
  Weave: every `stat('range')` read in `beam.js`, `arc.js`, `weave.js`, `feint.js` goes through one helper
  `game.beamRange()`); core light × `gelMul(GEL_LIGHT)` 0.6 via `game.coreLight()`. Map reveal is unchanged.
- **Pickups** in gel move at × `GEL_PICKUP` 0.5 (as the Undertow's). Foes are not slowed (D-270).
- **Same in Drift and Surge.** No Kiln heat change. Respawn clears cling; mode switch keeps it.
- **Look:** gel cells drawn in the chunk cache: a translucent fill `GEL_RGB` start '184, 255, 90' (lime) at 0.18 alpha,
  a 1 px rim on cells next to rock; a slow shimmer (≤ 12 moving glints on screen, none under reduced motion or Low).
  Minimap: gel cells in the gel colour, a legend row "Gel" (`maplegend.js`) once one is seen. `colours.cjs`: gel ΔE ≥ 25
  against the Deep edges, every ore and Anomaly amber under the 3 sims; change the colour if it fails.
- **Save:** `SAVE_FORMAT` + 1, `gelSkip` (site indices not stamped). Upgrade step: sites whose blob touches an explored
  or broken cell are skipped (D-023's way, `seenVaults`). A new world saves `gelSkip: []`. Old 160 saves too.
- **Tests (`gel.cjs`, in smoke):** sites seed-only, ≥ GEL_GAP apart and from vaults / Spires, inside the Deep; blob
  cells 40–120 each; same intent crosses 6 gel cells in ≥ 1.6× the open time; target velocity unchanged in gel; cling
  0 after 2.5 s; beam range × 0.6 inside and back after; Drift = Surge; an old-format save with an explored site loads
  with that site skipped and none of its cells changed. Each fails on today's code. One 390×844 screenshot, viewed.
- **Read once (`09`):** `tools/perf.cjs VP=phone` in a pocket (budget unchanged); `bigworld.cjs` generation time.

## S-87b — Beads: the first income not mined (Q-007)
- Each pocket holds `GEL_BEADS` 6 beads at seeded spots on its cells (lime hexagon outline, 5 px, a slow bob). The core
  touching one (≤ 10 px) takes it as 1 ▲ into cargo (needs room; else it stays). No beam, no Attractor pull: you move
  through the gel to gather, so the drag is the price.
- **Regrow:** a pocket regrows one bead every `GEL_REGROW_S` 120 s of play while it holds fewer than 6 (play time, not
  wall time, so a closed tab grows nothing). Saved: `gel: [[count, timer], …]` per stamped pocket (`SAVE_FORMAT` + 1,
  upgrade step: full pockets). Bead spots come from the seed, so they need no saving.
- **Supply (header rule):** 4 pockets × 0.5 ▲/min = ≤ 2 ▲/min with every pocket farmed, against ~2 ▲/min from a parked
  Surge kill farm (Q-007, D-018) and a finite ~1470 ▲ in rock. The sinks it feeds: Lens (▲ 30 a call), Lure, Overdrive.
- Same in both modes. Glitches and hunters ignore beads. Feedback: the pickup glint + `audio.pickup('prism')`.
- **Tests (`gel.cjs`):** a touch gives 1 ▲; full cargo leaves the bead; 120 s of play regrows one, a hidden page does
  not (dt clamp); a save / load keeps counts and timers; an old save loads full. Each fails on S-87a's code.

## S-87c — The Ripple: one creature per pocket, seen only by its ripples (two faces, one reward)
- Lives under the gel, never drawn as a body while under: rings spread from it every 0.8 s on gel cells (≤ 3 at once,
  0.6 s life; under reduced motion a still ring). Wanders its pocket at `RIPPLE_SPEED` 40 px/s; never leaves gel.
- **Surge (ambush):** the core within `RIPPLE_NEAR` 3 cells in its pocket → a 0.6 s tell (rings tighten, a low cue),
  then a lunge at 260 px/s for ≤ 0.5 s; contact `RIPPLE_DMG` 16 (no ring step, D-269's far rule does not apply: it lives
  in the Deep). Then it stays surfaced 2.5 s, beamable, hp `RIPPLE_HP` 5; else it dives and may lunge again after 4 s.
- **Drift (tracking):** never touches. The core within 3 cells → it flees through the gel leaving a ripple trail (one
  ring a 0.4 s), then surfaces for `RIPPLE_SHOW_S` 1.5 s at the far side of its pocket; the core touching it then tags it.
- **Reward, both faces:** kill or tag → its pocket refills to 6 beads at once + `RIPPLE_PRISMS` 3 ▲ as pickups. It
  is gone for `RIPPLE_BACK_S` 300 s of play (saved with the pocket: `[count, timer, rippleTimer]`, format + 1).
- Not a hunter (no flow field, not in `game.hunters`), no Prism drop roll, Echo Defend may shoot it in Surge only
  while surfaced. A Ward ignores it (it is under the gel). Audio: tell cue ≤ the hunter cue's RMS (`audio.cjs`).
- **Tests (`ripple.cjs`):** Surge tell then lunge then beamable; Drift flee, surface, tag; reward equal across modes;
  back after 300 s; never leaves gel cells over 600 s seeded wander (8 seeds); a death mid-lunge; save / load.

## S-87d — The Gel gate: Drift and Surge pay the same in a pocket; M21 closes → v1.16
- **Tool `tools/gelrun.mjs`** (headless, as `huntrun`): a bot that flies Nexus → each pocket → gathers beads, takes
  its Ripple (Surge: beam on surface; Drift: steers for the surface point), banks; 32 seeds, 15 min, both modes.
- **Gate (smoke, from a 32-seed run on a spare core):** ▲ per minute from gel (beads + Ripple) Drift / Surge in
  0.8–1.25 with the bootstrap 90 % interval overlapping it (`huntstat.bandInterval`); Ripple taken in ≥ 50 % of pocket
  visits each mode; drag cost report (pocket crossing time vs open). Run on main first; a gate main fails ships as a
  report and Design takes it (D-258).
- Knobs if out of band, one at a time: `RIPPLE_SHOW_S` 1.5 → 2 / 1 (Drift), `RIPPLE_DMG` 16 → 12 / 20 (Surge).
- **Close:** `04` M21 ✅, `VERSION` → 1.16.<n>, `01` scope line, Guide untouched (no new button).
- Cut (D-270): gel in the Shoal / Kiln, foes slowed by gel, a gel upgrade or research, a new currency, beads pulled by
  the Attractor, a Ripple outside its pocket, gel cells the beam can cut.
