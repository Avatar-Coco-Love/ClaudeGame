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
