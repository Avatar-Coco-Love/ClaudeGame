# 09 — Implementation Log, part 39

Continues `09-Implementation-Log-38.md` (part 38 at 7.5 KB after session 297); session 298 archived in audit 304 (`archive/2026-12-05-09-sessions-294-298.md`), sessions 299–303 in audit 309 (`archive/2026-12-05-09-sessions-299-303.md`). Newest last.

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
