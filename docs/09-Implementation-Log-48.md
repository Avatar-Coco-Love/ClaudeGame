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
