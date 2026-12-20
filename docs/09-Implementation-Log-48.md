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

## Session 377 (owner ask: a faster full test suite) — gate cache (v1.32.318, D-454)
- Measured first: a full smoke was 30+ min here, not "~500 s" (`02`); node phase 1,009 s waiting on gates. Gates alone,
  4 at a time: 2,939 CPU-s; slowest `huntrun --decoy --feint` 369 s, `echobot --orders` 355, `temperrun` 272.
- Built the gate cache (D-454) + 4 smoke checks. Cold run: 1,244 / 1,244 PASS, 1,596 s, `GATES 0 from cache, 30 ran`.
  Warm run: 1,245 / 1,245 PASS, 868 s (node phase 117 s), `GATES 29 from cache, 1 ran`. `huntrun --seed=9` is never cached (weave.cjs expects it to refuse; < 1 s).
- Observed: browser phase ~750 s, serial in one Chromium (touch 71 s, hudzone 48, quality 42); ~860 fixed
  `waitForTimeout` calls (≥ 273 s if each ran once). Both logged as debt in `04-Roadmap-9`.
- Next: Design 378 (the Design due at 377; the owner's ask took 377).
