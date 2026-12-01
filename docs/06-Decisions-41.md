# 06 — Decisions log, part 41

Continues `06-Decisions-40.md` (part 40 neared the 8 KB cap at D-267; same rules: supersede, never edit; list rejected
alternatives). D-268 on.

## D-268 — The Weave refund as built; M20 closes at v1.15 (Build 220, S-85, D-264)
- `openWoven(game, c, expired)` in `weave.js`: only `updateWeave`'s age ≥ `WEAVE_LIFE_S` path passes `expired`; it adds
  `WEAVE_COST` ◆ to cargo when `cargoRoom() ≥ WEAVE_COST`, a 6-dot burst in the Shard colour and `audio.pickup('shard')`,
  no toast. Beam breaks (`wovenBroken`) and the cap retire (`layWoven`) never refund. Same in Drift and Surge.
- A death does not clear woven cells (today's code, since S-79a), so a cell laid before a death still refunds into the
  fresh cargo when it opens. Kept: the ◆ was paid, and S-85's "cleared by a death" names no clearing that exists.
  A New Cycle / a load builds a new Game, so their cells never refund.
- Rejected: a refund floating to the core as a real pickup (a pickup on the cell could block a re-lay there, and the
  Attractor makes it a second system), a refund toast (the HUD card's "+n" already says it), clearing cells on death
  (a new rule nothing asked for).

## D-269 — S-86 as built: Surge hunters hit 4 less a ring past the Deep; the band gates at 32 seeds (Build 221)
- `HUNTER_FAR_DMG` 4: a hunter's Surge contact loses 4 per ring step of the **core's** cell past the Deep
  (`HUNTER_DEEP_RING` 2) when it is made (Shoal −4, Kiln −8; Tracer 26 → 18 in the Kiln). `HUNTER_FAR_TAKE` (Drift take
  per step) stays 0. The core's ring, not the spawn cell's: a spawn across the Deep / Shoal line moved Deep rows.
- Knobs in the spec's order, 32 seeds all rings (`09`): take +6 passed at 32 (0.900) but its 16-seed Decoy line failed
  (saving Drift / Surge 0.61); take +12 failed the Kiln ceiling (21.3 %); damage −2 missed the band (0.785); damage −4
  passed: 0.968, interval 0.71–1.30, floor / ceiling / power / reach ok, 16-seed Decoy 1.206 and Feint PASS.
- `huntrun` prints the pooled band's bootstrap 90 % interval (`bandInterval`, 4000 draws, salt 0x5086; report).
  Smoke's band / floor / ceiling / power read a 32-seed all-ring `--no-echo` run; Decoy / Feint stay on 16 seeds.
- Rejected: take +6 (breaks the Decoy band), stacking two knobs (the spec stops at the first), a wider band.

## D-270 — Q-051 closed: M21 is the Gel, four Deep pockets with a drag, beads and the Ripple (Design 222)
- Pillars served: Drift and Surge equals (beads are the first renewable ▲ that is not a kill, Q-007's open part: a late
  Drift world no longer runs dry while Surge farms) and the world is the toy (a medium you move through, not cut).
  It replaces nothing built; it takes the slot Q-029's Glitch tiers past 3 never got (leaning no stays).
- Where: `GEL_COUNT` 4 pockets in the **Deep on every size**, carved open, an overlay on `T.EMPTY` (`world.gel`), so
  collision, beam, hunter fields and the Weave read no new cell type. Not the Shoal (its Undertow is a push; a drag on
  the same cell blurs both), not the Kiln (heat already prices the beam there; three rules in one ring).
- Drag is realized only: accel and step scaled by cling, intent and target velocity untouched (pillar 5). Foes are not
  slowed: the gel prices the core, and the Ripple is the gel's own threat. Beam range and core light × 0.6 inside.
- Income: 6 beads a pocket, 1 ▲ each, gathered by touch (no Attractor: moving through is the price), regrow one per
  120 s of play. Ripple: Surge ambush (tell, lunge, surfaced and beamable) and Drift tracking (flee, surface, tag),
  same reward (pocket refilled + 3 ▲), back after 300 s. Specs S-87a…d (`07-…-28`); S-87d's gelrun band gates M21.
- Probe: 4 pockets ≥ 12 cells from every vault / Spire centre fit in all 128 worlds (64 seeds × 160 / 256).
- Rejected: a new cell type (every solid / raycast / BFS read changes), gel in the Shoal or Kiln, foes slowed by gel (a
  Surge refuge), a new currency (▲ already has recurring sinks: Lens, Lure, Overdrive), beads the beam mines (that is
  ore again), a Ripple drawn as a body (seen only by its ripples is the owner's idea), a Drift face that harms.
