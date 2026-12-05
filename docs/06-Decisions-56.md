# 06 — Decisions log, part 56

Continues `06-Decisions-55.md` (part 55 near 7 KB after D-365; same rules: supersede, never edit; list rejected
alternatives). D-366 on.

## D-366 — S-99c as built: the `knotrun` gate, the pay cut to fit it, d2 a reported row (Build 301)
- `tools/knotrun.mjs`: a mid-build core (hook route, knots on, hunters / Glitches / weather on) starts on a Relay pad in
  the Veil or the Deep and mines that ring's ore. 32 seeds cover both rings × both sizes (seed k: size by bit 0, ring by
  bit 1), not 4 × 32 runs. A seen knot within 30 cells is cut as the Design 297 probe: a lane to a cell next to the
  plan's ring, then each ring cell beamed from the one before it. Knot worth = held gain over knot time (pay + moat ore,
  D-328). A run whose ring has no reachable ore left ends there (surgebot's rule; a per-frame re-search cost minutes).
- Measured at 8◆+1▲ / 10◆+2▲: d1 knot ÷ mine 1.93 Drift / 1.62 Surge (the moat's own ore alone is ~0.75×; cuts take
  ~4.6 s, the spec expected the low side). `KNOT_PAY` first (the tune order): Veil 2◆+1▲ (worth 5), Deep 3◆+2▲ (9).
  d1 now 1.23 / 1.04, Surge ÷ Drift 0.96 (0.86–1.07), shatter 2.2 %, cut median 4.6 s: PASS.
- d2 (16 cells for the same pay) reads 0.59 / 0.69 of the mine at any pay that keeps d1 in band (d2 ≈ ½ d1). The tight
  cut is the play the tie marks teach, so the worth bands gate d1; d2 is the second row: worth and Surge ÷ Drift (1.29)
  reported, shatter (0.5 %) and cut median (11.2 s) gated.
- Rejected: one pay that splits the two plans (d1 > 1.5 or d2 < 0.8 either way); raising `KNOT_HP` (the knot is never
  cut, so it moves nothing); a pay by moat size (Q-069 stays cut, D-356); 128 runs for 2 sizes × 2 rings (smoke time).

## D-367 — Q-070: the map legend may take 6 lines at 320 px with Large text; Knot gets its row (Design 302)
- Measured (Playwright, a pinned New World, `allKinds()` + a 22nd "Knot" entry, then 23 / 24 placeholders): 320×568
  normal 5 lines (72 px free below the close line), Large 6 (50 px free; the 6th line holds "Knot" alone, centred under
  the block); 360×640, 375×667 and 390×844 stay ≤ 5 in both sizes. The map side does not move (294 px at 320: the
  legend lives in `LEGEND_RESERVE`'s room and below); no scroll, every fit check holds. Column gap 4 / 3 / 2 px: still 6.
- Screenshot (320×568 Large): the 6th line reads as part of the legend block, as D-298 / D-329 found for the 5th.
- So Q-070's lean stands: portrait ≤ 5 lines, except Large text at a 320 px width: ≤ 6. Headroom: 24 kinds keep 320
  Large at 6 and every other size ≤ 5; the 25th kind re-measures first (a Design item, as D-298 / D-329).
- Rejected: a 6-line allowance at every width (360+ does not need it; a loose check hides drift); a smaller gap (no
  line saved); a shorter word or a merged row (D-298: the legend's job is glyph → word); shrinking the map to make
  room (lines are a width limit, not height); leaving Knot off the legend (a map mark with no row, D-329).

## D-368 — Audit 304: v1.22 is named for M28; a check ties each minor's name to a shipped milestone (fixes B-154)
- `historyparts.js` `MINOR_NAMES['1.22']` still said "M27 Store readiness" (written when D-108 expected M27 next);
  D-357 gives the minor to whichever ships first, and M28 the Knot shipped v1.22.244. Version history titled the
  Knot's entries as Store readiness. Now "M28 Knot".
- `history.cjs`: each minor in `05` must name a milestone whose `04-Roadmap*` heading carries ✅. Fails on v1.22.244
  (`1.22 M27 Store readiness`), passes now. M27 gets the next minor when it ships (its heading says "next minor").
- Rejected: reading the names from `02`'s scope line (a handoff note, rewritten often); deriving the name from the
  changelog text (free prose); leaving the name and noting it (the Version history is player-facing).
- Order: nothing is specced after M28 and M27 e / f / g2 wait on the owner (Q-067 / Q-068, D-355), so Build 305
  takes audit 299's debt: one shared site pass in `Game` (seep / vents / lairs drawn once, not 3×; D-364 measured
  bigworld alone at 126 ms vs its 130 ms line), measured before / after, same sites. Design 307 plans M29.
  Rejected: swapping 305 to Design (the rotation check holds the type); an unspecced gameplay build.

## D-369 — Game draws its site chain once (Build 305, audit 299 debt)
- `siteChain(world, spires, anomalies)` (`knot.js`): one `seepTaken`, then seeps → bolides → temperTaken (vents, lairs,
  now returned) → tempers → knots. Game calls it once via `framedEach` (`grow.js`: `framed` for an object of lists; a
  non-list, `tk`, is the frame's, so a grown world draws its own Kiln `tk`); `makeVents` / `makeBosses` / `makeTempers`
  take the drawn lists. Was: `seepTaken` 3×, vents / lairs 3× a new Game. Same sites: 90 games (40 seeds × 160 / 256,
  10 grown) byte-identical before / after (sites + world cells). Node, 30 seeds at 256, best of 16 rounds: 17.8 → 16.0 ms.
- Check (`knot.cjs`): game.js has no own seepTaken / bolideTaken / knotSitesOf / ventSites / lairSite, and its six
  lists equal separate draws on a fresh World (160 / 256 / grown). Fails on the old code (seepTaken …).
- Rejected: memoising per World (hidden state on a shared object; a stamped world would hand back stale draws);
  also folding `save.js`'s seen-site draws in (they need one list each, not the chain; a load-time cost only).

## D-370 — Game's world / site setup lives in `worldsetup.js` (Build 306, 600-line rule)
- `setupWorld(game, seed, save, size)` holds the constructor's World … Spire-stamp lines word for word (same order;
  returns the vault skip list). `game.js` 587 → 565 lines. `knot.cjs`'s D-369 source check and `tuning.cjs`'s bare-number
  check now read `game.js` + `worldsetup.js`, so the move weakens neither.
- Rejected: moving `load()` / `toSave()` (they touch every system, a bigger diff for the same headroom); a class mixin
  (indirection for one call).
