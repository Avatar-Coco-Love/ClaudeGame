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

## Session 378 (owner ask: a faster full test suite) — gate cache (v1.32.319, D-455)
- Measured first: a full smoke was 30+ min here, not "~500 s" (`02`); node phase 1,009 s waiting on gates. Gates alone,
  4 at a time: 2,939 CPU-s; slowest `huntrun --decoy --feint` 369 s, `echobot --orders` 355, `temperrun` 272.
- Built the gate cache (D-455) + 4 smoke checks. Cold run: 1,244 / 1,244 PASS, 1,596 s, `GATES 0 from cache, 30 ran`.
  Warm run: 1,245 / 1,245 PASS, 868 s (node phase 117 s), `GATES 29 from cache, 1 ran`. `huntrun --seed=9` is never cached (weave.cjs expects it to refuse; < 1 s).
- Observed: browser phase ~750 s, serial in one Chromium (touch 71 s, hudzone 48, quality 42); ~860 fixed
  `waitForTimeout` calls (≥ 273 s if each ran once). Both logged as debt in `04-Roadmap-9`.
- Next: Build 379 = S-110c (the Build due at 378, deferred by this owner ask; D-235).

## Build 379 — S-110c the ▲ wall says where Prisms grow (v1.32.320, D-456)
- `prismwall.js` (main.js at 592 lines), `PRISM_D` + `prismHint` in `config.js` (world.js reads it; the pinned seed's
  cells hash the same before and after), Guide ▲ line "Rarer, past 32 cells: Core levels 3+, Nexus, crafting." (B-173 fixed).
- New `prismwall.cjs` (node + browser, in smoke; fails on v1.32.319: no module); `textsweep.cjs` gains a "matrix prism
  wall" overlay (17 at 320 × 568 Large, clean). Screenshot viewed: the gold line under Integrity, above Mode, Surge wording.
- Observed: Drift's Integrity row, hidden at 0, costs no ▲; counted, the line would never show in Drift (D-456).
- Next: Build 380 = S-110a (`07-Build-Specs-56.md`).

## Build 380 — S-110a a `?w=` link opens that world (v1.32.321, D-457)
- `worldcode.js` `linkCode` / `dropLink`, new `worldlink.js` (title line + Forget, New Cycle fill, Begin clears),
  settings `linkCode` (no save change), `#link-line` under the cycle line (Forget 44 px on touch).
- New `worldlink.cjs` (node + browser, in smoke; fails on v1.32.320: no `linkCode`): ended save → card filled, Begin =
  that seed / lean (cells equal), `?x=1` kept, `w` dropped; mid-cycle → line, kept across reload, later New Cycle filled,
  Begin clears; Forget; bad → note, nothing kept. `textsweep.cjs` gains "title link" (17 overlays at 320 × 568 Large, clean).
- Observed (screenshot viewed, 320 × 568 Large): the line wraps to two lines under the cycle button, Forget beside it.
  URLSearchParams would rewrite `?dev` as `?dev=` (hence `dropLink`). No bug found.
- Next: Build 381 = S-110b (M39 → v1.33).

## Build 381 — S-110b the copied code carries its link; one "Play again" per world; M39 ✅ (v1.33.322, D-458)
- `shareText` + `copyCode` (`worldcode.js`), `ledgerui.js` Play again only on the best run, Guide World code row adds
  "Share it as a link: the game opens it.", `historyparts.js` 1.33 "M39 the world link".
- Checks: `worldlink.cjs` node shareText ↔ linkCode; `worldcode.cjs` the clipboard holds the share text, opening its
  address lands as S-110a (title "World … waits"), 3 runs of one code + 1 other → 2 buttons, on cycle 1 and the "· best"
  row (fails on v1.32.321: 3 buttons). Screenshot viewed (320 × 568 Large): the sheet is one 44 px row shorter.
- Records: `02`'s health history moved word for word to `archive/2026-12-20-02-health-history.md`; changelog
  v1.29.300–v1.30.311 archived. No bug found.
- Next: Design 382.

## Design 382 — M39 played end to end; M40 the goal said specced (v1.33.323, D-459)
- Scratch Playwright, touch: a sender at 360 × 640 ends cycle 2 and taps the Ending's code (clipboard "Lumen Core world
  000F-9MQT <address>?w=000F-9MQT"); the link on a fresh profile, a mid-cycle save (320 × 568) and an ended save gives
  the three S-110a states; `w` always dropped; no page errors. Screenshots viewed (Ending card, fresh title).
- Found: no screen names the goal before a Spire is met (title, tutorial, finish card, Guide: no Spire row; hint slot
  silent, also inside an unfed Spire). Surgebot `mine`, start build, 15 min, 12 seeds × 2 modes: a Spire seen on
  4 / 24 runs (34–552 s), range 25–94 cells (Spires at 64–74).
- Decided M40 (D-459): S-111a the goal line, S-111b the 80 ▲ need (`07-Build-Specs-57.md`). No bug found.
- Next: Build 383 = S-111a.

## Build 383 — S-111a the goal line (v1.33.324, D-460)
- New `spirehint.js` `goalHint`; `config.js` `SPIRE_WORD` + `goalLine()`; `main.js` hint slot (after the ▲ wall) and HUD key;
  Guide "Spires" paragraph; tutorial finish card lead. New `spirehint.cjs` (node + browser, in smoke); `textsweep.cjs` adds the
  tutorial finish card (18 overlays, 0 open). Fails on v1.33.323 (no `spirehint.js`).
- Observed (320 × 568 Large, screenshot viewed): the line takes 2 lines in the hint slot, clear of the HUD. Found while
  building: `g.spireCount` is unset after a load (only the sighting in `game.js` sets it); harmless today (the toast reads it after
  setting) but not a seen-test, so the hint reads `spiresSeen` (D-460). No bug ID: nothing player-visible was wrong.
- Next: Audit 384, then Build 385 = S-111b.
