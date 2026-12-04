# 06 — Decisions log, part 53

Continues `06-Decisions-52.md` (part 52 at 7.4 KB in build 280; same rules: supersede, never edit; list rejected
alternatives). D-344 on.

## D-344 — Store pictures: a seeded, staged Playwright run; 2 small portrait shots ship with the site (Build 280, S-96g1)
- `tools/storeshots.cjs` (dev tool, not in smoke) pins New World to pinworld's seed, no `?dev`, a small bank so the
  HUD's bank card shows (it hides at 0). Phone 360×640 at DSF 3 = 1080×1920, tablet 960×600 at DSF 2 = 1920×1200, both
  touch. The beam is driven by setting the touch sticks in the page, never the mouse: one mouse move flips the HUD to
  its desktop hints ("WASD to move"), wrong on a phone shot. Aim = the nearest ore cell, so a shot follows the seed.
- Surge fight: Glitches path through open cells only and stalled ~400 px out in rock, so the run opens a 7×7 pocket
  (no yield, `dev.teleport`'s way) and brings the 2 nearest Glitches into it. Staged, but every sprite is the game's.
- The manifest's 2 shots are phone-1 / phone-2 scaled in the page until each PNG is ≤ 300 KB (468×832: 292 / 272 KB);
  the full-size pictures stay in `store/` (committed, not deployed: the owner uploads them). The feature graphic's
  "Lumen Core" is 66 px in the title's font stack, 392 px = 38 % of 1024, ending left of the core at the centre.
- `store/listing.md` holds the Play text; `store.cjs` checks Play's limits (30 / 80 / 4000 / 500) and that the full
  text says no ads, no account, offline, Drift and Surge.
- Rejected: JPEG shots for the manifest (blurs the thin neon edges; PNG at a smaller size reads better); a mouse-driven
  run (desktop hints, above); waiting for Glitches to arrive (they never did in 10 s); pictures in `icons/` at full
  size (1.4 MB each in every deploy).
