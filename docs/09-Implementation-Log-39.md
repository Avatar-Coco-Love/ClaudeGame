# 09 — Implementation Log, part 39

Continues `09-Implementation-Log-38.md` (part 38 at 7.5 KB after session 297). Newest last.

## Session 298 — Build: S-99b2 tie marks and a quiet graze (v1.21.239, D-363; fixes B-152 / B-153)
- `knotview.js`: `knotTies` (the still-solid cells of the more-cut d1 / d2 ring once ≥ `KNOT_TIE_SHARE` 0.5 of it is
  open; woven counts open; cached on the site as `s.ties`, cleared by `knotBreak` within `KNOT_NEAR`) draws inset
  ivory squares; the S-99b1 islet outline and `KNOT_LINE_MAX` are gone. `knotHit` takes dt: the tick and hint need
  ≥ `KNOT_WARN_S` 0.08 s of straight hits (a frame without one resets; arcs hitting twice a frame count once).
- `knotview.cjs`: ties (d1 3 / 4 of 8, woven, d2 8 of 16, unseen, freed), graze vs hold, and a real-beam d1 probe on
  8 seeds (Drift + Surge, 2 frames past each break): 0 ticks, no hint, all freed. All three fail on v1.21.238 (the
  probe ticked once on every seed); b1's tick / hint checks now hold the beam. Browser: a d2 moat cut to one tie
  draws 1 tie mark.
- Observed (1280×720 screenshot): the tie square reads on the Veil rock beside the knot's loop, distinct from the
  cell edges. No new bugs.

## Session 299 — Audit: knot sweep, `knotTaken` dedupe, 09 + changelog archives (v1.21.240, D-364)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `knot.js`, `knotview.js`, the beam /
  render / save hooks, `knot.cjs`, `knotview.cjs`. Every cell writer checked against the knot's break listener: Rift
  (ROCK / DENSE pockets only), Geode grow / recrust (retype fires it), Weave lay / fade (fires it), Burrower (cannot
  dig T.KNOT), Echo (ore only, clear ray), shatter (ROCK / DENSE). Tie cache stays true. No B-xxx this audit.
- Debt first (D-144): audit 264's new-Game watch (110 ms line passed in Design 297, 110 / 118 alone). Profile: knot
  sites 4.4 of 29 ms per new Game (node), `temperTaken` run twice inside `knotTaken`: fixed (D-364), 3.4 → 2.3 ms;
  bigworld alone median 129 → 126 ms (noisy). New `knot.cjs` check pins the reused draw = a fresh one.
- D-359…363 match the code (render.js's "islet outline" comment was stale: fixed). Archives: 09 sessions 289–293 →
  `archive/2026-12-05-09-sessions-289-293.md`; changelog v1.21.212–215 → `archive/changelog-v1.21.212-v1.21.215.md`
  (05 was 7.7 KB; `HISTORY_PARTS` updated).
- Workflow review (D-138): a watch with a number (264's 110 ms) was passed in a docs session and only noted; the next
  audit acted. Fine as is. Too little: profiling of site draws as systems were added (each new site re-runs the earlier
  ones' taken lists). Too much: none seen.

## Session 300 — Build: S-99b3 knot on the map + Guide row (v1.21.241, D-365)
- `knotview.js` `drawKnotMarks` / `knotMapMark` (hud.js one call); minimap `T.KNOT` → `KNOT_EDGE`; Guide ✸ Knot row.
  New `knotmap.cjs` (node: seen only, at its cell, none once freed / shattered, minimap colour; browser: the open map
  draws it, none once shattered): fails on v1.21.240. `guide.cjs` gains the row check.
- Measured the legend first: 22 kinds take Large text to 6 lines at 320×568 (normal 5; 360+ Large 5); tighter gaps do
  not help. The ≤ 5 check stays; the "Knot" row is split off to Q-070 (Design 302) and S-99b3b.
- Observed (390×844 big map screenshot): the ivory loop reads beside the Nexus, distinct from the ore pixels. No bugs.

## Session 301 — Build: S-99c `knotrun` gate, knot pay cut (v1.21.242, D-366)
- New `tools/knotrun.mjs` (Veil / Deep pad × 160 / 256 by seed; d1 and d2 plans), in smoke via `gates.cjs`; checks in
  `knot.cjs` (verdict, ring walk, both gate lines). `runBot` takes `size`. Guide / toast tests follow the new pay.
- Observed: at the old pay d1 knots ran 1.6–1.9× the ring's mine (cuts ~4.6 s, the moat ore alone ~0.75×). Pay cut to
  2◆+1▲ / 3◆+2▲: d1 1.23 / 1.04, Surge ÷ Drift 0.96, shatter 2.2 %. d2 0.59 / 0.69 (reported, D-366).
- Bot bugs found and fixed in the tool, not the game: a pick / bank swing at the 30-cell edge (bank to empty, leave
  only past 1.5 × DETOUR), and a full-map ore search every frame once a ring's ore ran out (250 s a seed; now the run ends).

## Session 302 — Design: Q-070 answered, S-99b3b specced, knots play-tested at the new pay (v1.21.243, D-367)
- Legend measured (Playwright, pinned New World, 21–24 kinds × 320 / 360 / 375 / 390 portrait × both text sizes): 22
  kinds take 6 lines only at 320 Large (50 px free, map side 294 unchanged); every other size ≤ 5 up to 24 kinds.
  Gaps of 4 / 3 / 2 px save no line. Screenshot: the lone "Knot" 6th line reads as part of the block. Q-070 → D-367.
- Knot play-test (1280×720 Veil, 390×844 Deep, v1.21.242): a moat cut to one tie draws one tie mark beside the loop;
  the last cut frees it, pays 2◆+1▲ / 3◆+2▲ (`knots.last`), pickups burst at the cell. `knotview.cjs` 7 / 7. No bugs.
- S-99b3b specced (`07-…-42`): the row, the fit rule ≤ (Large ∧ 320 ? 6 : 5) plus a 360×640 size, a knotmap row check.


## Session 303 — Build: S-99b3b the "Knot" legend row; M28 ✅ (v1.22.244, D-367)
- `maplegend.js`: `GLYPH.knot` = `knotMapMark` (ivory loop), `LEGEND` gains Knot after Temper (22 kinds); the row follows
  `mapView.kinds` (a seen live knot), gone once it shatters.
- `mapview.cjs` fit: portrait ≤ (Large ∧ width ≤ 320 ? 6 : 5), 360×640 added (both sizes ≤ 5), every other rule as is.
  `knotmap.cjs` browser check reads the "Knot" row live, none shattered; fails on v1.21.243 (no row; proved by revert).
- Observed (320×568 Large, screenshot): 22 kinds, 6 lines, "Old edge" alone on the 6th, clear of the close line. No bugs.
- M28 ✅: VERSION minor + 1 (D-357). Next: Audit 304 (counter % 5 == 4).
