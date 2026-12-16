# 09 — Implementation Log, part 46

Continues `09-Implementation-Log-45.md` (part 45 at 7.4 KB after session 360). Newest last.

## Build 361 — S-107c1 the Antipode's banner + look (v1.29.302, D-439)
- S-107c split (D-439): c1 here, c2 = sounds, map, Guide, ending. `bossbar.js` names "The Antipode" from its rise
  within BOSS_WAKE_R of its body, bar by `held`. `antiview.js` takes the draw from `anti.js` (now 174 lines): rise ring,
  parted plates when open, pulsing ghost while pinned, bored-cell rims (`a.marks`, ANTI_MARK_S 2 s). New
  `tests/antiview.cjs` (node + browser, in smoke); fails on the old code (no `antiview.js`). `anti.cjs` still green.
- Looked (`ANTIVIEW_SHOT`, 390 × 844): free, a filled gold rhombus in the round room; pinned against the bedrock, two
  hollow plates with the white seam, clearly different from shut; Surge, the solid gold return line onto the core.
  The banner sits under the bank card, clear of the HUD. No bug.

## Design 362 — the Antipode played: one bore per pin, a pin stalemate → D-440 (v1.29.303)
- Probe (scratch, `updateAnti` + the real beam: 5.4 / s, reach 7.5 cells; 8 seeds × Drift / Surge): the re-formed room
  is identical on every seed. A bot stepping to the nearest spot whose mirror is ≥ 1 cell deep in rock downs it in
  49.5 s (24 pins of exactly 1.2 s = one bore each, 30 bores), Drift = Surge; Surge hurt 4 hp (1 return hit). Standing
  still holding the beam: Drift 0 hurt, never downs it; Surge ~7.7 hp / s.
- **B-169** (design, fixed in c2 by D-440): a mirror point < ANTI_PIN 0.75 cell inside rock = stopped, shut, no bore,
  ghost half in the wall; a "mirror is rock" bot stalls for good after 9 pins. ANTI_PIN 0.4 or 0.35: down in 46.7 s.
- Looked (`ANTIVIEW_SHOT`, 390 × 844, pinned): banner clear under the bank card, plates read, ghost in the bedrock faint
  but visible; no minimap mark yet (c2). Specs: S-107c2 / d refined in `07-Build-Specs-53.md`. Next: Build 363 c2.
