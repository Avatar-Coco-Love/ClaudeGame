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
