# 09 — Implementation Log, part 48

Continues `09-Implementation-Log-47.md` (part 47 at 6.9 KB after session 375). Newest last.

## Design 376 — M38 played on phones; M39 the world link specced (v1.32.317, D-453)
- Pulled forward (nothing specced after M38; Q-067 still open, so no Play steps). Scratch Playwright run at 360 × 640,
  740 × 360 and 320 × 568 Large: an ended save, six cycles, one code (`008F-1SPB`) played three times. Cycles sheet
  markers right; "Play again" on cycle 3 → New Cycle filled "Cycle 6 from 008F-1SPB: Welling"; Begin → seed 555123,
  Welling, Drift kept, cycle 6 on all three sizes. No page errors. Screenshots viewed (portrait sheet, landscape card).
- Observed: five "Play again" buttons for three worlds (three start the same world; sheet content 733 px in a 606 px
  view at 360 × 640); a code travels only as typed characters (the copy is the bare code, no `?w=` address read).
- Decided: M39 the world link (D-453): S-110a, S-110b in `07-Build-Specs-56.md`; Q-081 still no; Q-082 opened (share
  sheet / time in the link). No bug found; no gameplay code changed.
- Next: Design 377 is due by the rotation (377 % 5 = 2): a fresh New World's first 10 minutes on a phone, both modes.

## Design 377 — a fresh world's first 10 minutes, both modes; the ▲ wall (v1.32.318, D-454)
- Scratch Playwright run, 360 × 640 touch, clean profile, Drift then Surge: title → New World → Skip → world, first hint
  "Left thumb: move · Right thumb: aim + mine"; at a planted wall (rows at 2, 40 ◆, 0 ▲) the Core tab shows six greyed
  "◆23 ▲3" rows and no word on ▲; the hint slot reads only "Tap Core Matrix". No page errors. Screenshots viewed.
- Node bot (surgebot `mine`, start build, all sites on, buys the cheapest row at the Nexus), 12 seeds × 2 modes, 10 min:
  first bank median ~55 s (two Drift seeds 208 / 283 s), 0 Drift deaths, 1 Surge death; all 12 rows bought by ~245 s
  median, then nothing to buy; a ▲ banked on 2 / 12 Drift and 7 / 12 Surge seeds. A prism-seeking bot: 3 ▲ in ~155 s.
- Bugs: B-173 the Guide's ▲ line names Research (it costs ● Lumen). Decided S-110c (D-454) ahead of S-110a.
- Next: Build 378 = S-110c (`07-Build-Specs-56.md`).

## Build 378 — S-110c the ▲ wall says where Prisms grow (v1.32.319, D-455)
- `prismwall.js` (main.js at 592 lines), `PRISM_D` + `prismHint` in `config.js` (world.js reads it; the pinned seed's
  cells hash the same before and after), Guide ▲ line "Rarer, past 32 cells: Core levels 3+, Nexus, crafting." (B-173 fixed).
- New `prismwall.cjs` (node + browser, in smoke; fails on v1.32.318: no module); `textsweep.cjs` gains a "matrix prism
  wall" overlay (17 at 320 × 568 Large, clean). Screenshot viewed: the gold line under Integrity, above Mode, Surge wording.
- Observed: Drift's Integrity row, hidden at 0, costs no ▲; counted, the line would never show in Drift (D-455).
- Next: Audit 379 is due by the rotation (379 % 5 = 4); then Build 380 = S-110a (`07-Build-Specs-56.md`).
