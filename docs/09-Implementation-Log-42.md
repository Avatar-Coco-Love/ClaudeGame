# 09 — Implementation Log, part 42

Continues `09-Implementation-Log-41.md` (part 41 at 7.8 KB after session 326). Newest last.

## Session 327 — Build (owner-directed, D-399): S-103b the Triad's Surge form (v1.24.268, D-398)
- Play-test first (Design 327's, done here): Drift form at 390 × 844 in a 1-cell tunnel, one shot viewed. The Heart
  fled east to the screen's edge within 9 s (7 steps), three dashed tethers and hollow Nodes over the rock: the fight
  leaves a portrait view fast, so the boss banner (S-103c1) matters most on phones. Pieces read over the dark. No bugs.
- Built: `triad.js` Surge form (chase one cell short, tether hurt + re-arm flash, Node embers), TRIAD_SURGE_STEP /
  TETHER_DMG / TETHER_TELL_S / EMBER_S / EMBER_STAGGER in `config-2.js`, `bossrun` cause. `triad.cjs` + 3 checks
  (11), each failing on the old code. Surge shot viewed: the Heart stops beside the core, open Nodes hollow over rock.
- Probe (scratch bot, Surge, 8 seeds, Glitches / Hunters off, 16-cell lane): top build 5 / 8 down, median 101 s,
  0 deaths with a tether dodge (a still bot took 16–23 tether hits and died once on 2 seeds); mid 4 / 8, 0 deaths.
  Misses are the bot (no herding out of a side cave). Seen: in a 1-cell lane no Node ever fires (they sit in rock);
  embers come in rooms where a pillar cuts a tether. For S-103d's `triad` route. Next: Build 328 S-103c1.
