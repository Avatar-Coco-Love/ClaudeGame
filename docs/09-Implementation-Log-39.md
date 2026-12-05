# 09 — Implementation Log, part 39

Continues `09-Implementation-Log-38.md` (part 38 at 7.5 KB after session 297); session 298 archived in audit 304 (`archive/2026-12-05-09-sessions-294-298.md`). Newest last.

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

## Session 304 — Audit: B-154 v1.22's milestone name, 09 + changelog archives (v1.22.245, D-368)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): S-99b3 `knotview.js` map mark / minimap
  ivory, `guide.js` Knot row, `maplegend.js` Knot row, `knotrun.mjs` / `surgebot.mjs` `size`, `gates.cjs`, `mapview.cjs`
  fit rule, `historyparts.js`. Debt carried twice (D-144): none (audit 299's items carried once).
- **B-154**: Version history titled v1.22 "M27 Store readiness"; M28 the Knot shipped it (D-357). Fixed (D-368) with a
  `history.cjs` check (each minor names a ✅ roadmap milestone): fails on v1.22.244, passes now.
- Watches: new Game at 256 in node 22.5 ms median / 64 ms max (9 seeds, unthrottled; no site draw added since 299);
  two knots in one frame sharing a toast: not seen (close at 309). `knotrun` `ringStart` assumes one of 16 axes hits the
  ring (true at 160 / 256; noted, not hit).
- D-364…367 match the code (`knotTaken` tk, `KNOT_PAY`, ivory map mark, the 6-line fit). Archive: sessions 294–298 →
  `archive/2026-12-05-09-sessions-294-298.md`; changelog v1.21.216–225 → `archive/changelog-v1.21.216-v1.21.225.md`
  (the archive is the changelog's next part: Version history reads `HISTORY_PARTS`, not a `05-…-2`).
- Workflow review (D-138): a decision that changes a plan (D-357: ship order) must grep the code that encoded the old
  plan; a label that guesses the future gets a check against the record (D-368). Too much: none seen.


## Session 305 — Build: one site pass in Game (v1.22.246, D-369)
- `siteChain` (`knot.js`) + `framedEach` (`grow.js`); `temperTaken` returns `lairs`; `makeVents` / `makeBosses` /
  `makeTempers` take Game's lists. `seepTaken` once (was 3×), vents / lairs once (was 3×) for a new Game.
- Observed: before / after dumps of 90 games (160, 256, grown) byte-identical, world cells included (the tempers, now drawn
  before the gel / chord / seep / bolide stamps, match the old after-stamp draw in all 90; the check keeps it so).
  Time (node, 30 seeds at 256): best round 17.8 → 16.0 ms; noisy (16–28 ms rounds), so modest.
- New check D-369 in `knot.cjs` fails on the old code. No bugs found.

## Session 306 — Build: world / site setup out of game.js (v1.22.247, D-370)
- New `src/worldsetup.js` `setupWorld`: the constructor's World, Spires, Anomaly, gel / chords / Seeps / Bolides, Kiln
  vents / locks / lairs / tempers, knots, Spire stamp, moved word for word; 26 imports left `game.js` (587 → 565 lines).
- Observed: first run threw `skip is not defined` (Game keeps `vaultSkip` from the moved local), now returned. Source checks
  (`knot.cjs` D-369, `tuning.cjs`) widened to both files. No behaviour change; no bugs found.
