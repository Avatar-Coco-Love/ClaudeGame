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

## Session 328 — Build (owner-directed, D-399): S-103c1 every boss reads as one (v1.24.269, D-400)
- Built: `bossbar.js` (`bossRead` engaged rule + one health bar; `place` finds the banner's band), `#boss-bar` in the HUD,
  `music.js` boss layer (MUSIC_BOSS), `boss.js` `drawBossOutlines` over the darkness, BOSS_OUTLINE in `config-2.js`.
- Checks (each fails on the old code): `bossbar.cjs` (read per boss × mode, bar falls, gone once down; place; 390 × 844
  browser: shown in Drift / Surge, hidden under the map / far / down, outline drawn), `hudzone.cjs` + the banner in 15
  viewports, `audio.cjs` boss layer, `colours.cjs` outlines vs their ring (8 pairs).
- Measured: boss layer held -46.2 dBFS per 50 ms (trough -56.8, a beat), peak -41.4 vs the sting's -31.4, 0 % > 2 kHz,
  silent 2 s after, Drift = Surge. Shots viewed (390 × 844 Crucible / Gyre / Triad, 1280 × 800 Crucible): banner beside
  the map at 390 (152–171 px wide), top centre at desktop; outline reads as a frame, not rock.
- B-159 (fixed before merge): a drone built mid-render in an OfflineAudioContext sounded at gain 1 until its first ramp
  (setValueAtTime at a faked clock); the layer now starts at value 0. No other bugs. Next: Build 329 S-103c2.
