# 06 — Decisions log, part 58

Continues `06-Decisions-57.md` (part 57 at 6.6 KB after D-376; Design 312's entries would pass 8 KB; same rules:
supersede, never edit; list rejected alternatives). D-377 on.

## D-377 — M30 is the Ledger: every finished cycle records its leaning, and the New Cycle card reads it back (Design 312, `07-Build-Specs-44.md`)
- Why now: M29 gave each New Cycle a pick, but nothing tells the player what a pick has meant before: the only cycle
  memory is one "best" time. A record per leaning gives the pick a reason that is not power (D-062) and closes M29's
  loop (pick → play → finish → recorded → read on the next pick) with no new site kind.
- Pillars: 2 (both modes' Spire counts on every row, neither ranked; the same Ledger in Drift and Surge), 4 (one
  small loop on records that exist; no new world system), 5 (intent: the leaning picked; realized: the finish
  recorded with its time). Replaces: the single "best" line as the only memory of past cycles.
- Play-test (Design 312, all four leanings via the chooser; node probe 16 seeds × 160 / 256): no bugs. A leaning is
  felt from ring 1 (its sites double there) but its nearest site is no closer to home than in a plain world (28–32
  vs 29–35 cells): kept, since moving one in would change ring 1's fair spacing that every gate measured. Offers are
  fair (each leaning 49–51 % of 4 000 seeds). Bolide / Seep marks wait to be seen in leaning worlds too: kept (D-305).
- Rejected: a reward for a leaning's first finish (carried power, D-062); biasing the offer toward unfinished
  leanings (the seeded offer stays plain and fair; Q-072); a doubled family's first site moved next to home (above);
  an online board (no server, Q-068); per-leaning feats (feats stay six world goals, D-180); a seventh site kind
  (the longer list M29 avoided); deleting ledger rows (a record a player edits is not a record).

## D-378 — M30 order: S-101a → b → c; v1.24 at c (Design 312)
- a records and shows on the ending card (usable alone: a finish says its leaning and best); b puts the Ledger on the
  chooser's existing small line (no new line, D-375's fit holds); c adds the Cycles sheet from the title. No gate:
  nothing pays or places differently. Save format + 1 in a (old entries Plain; the save's own ended cycle keeps its
  leaning). M27's e / f / g2 still wait on Q-067 / Q-068 and go first once answered (D-355).
- Rejected: the sheet first (an empty list until a finish records leanings); one PR for all three (D-063).

## D-379 — S-101a the Ledger as built (Build 313)
- `ledger.js` holds the rule (`cleanCycles`, `leanFinishes`, `leanBest`, `ledgerRows`); ending.js writes `lean` on
  each finish; game.js `cleanRecords` cleans entries through `cleanCycles` (time not finite ≥ 0 → dropped, junk lean
  → null); main.js +0 lines (one call in the card's row string). Save 41: `ledgerLeans` (save.js) sets every entry
  Plain, but the save's own cycle when it ended leaning. The rows sit right under the time (the leaning is the
  world's name for that time).
- Fit: the card already scrolled at 320×568 Large in cycle ≥ 1 (Best-of row, times wrapping). Under 600 px tall and
  400 px wide the card packs tighter (8 px outside, 12 / 14 px inside, 2 px row gap, label column takes the slack,
  a value never wraps); `ledger.cjs` measures it with both new rows: no scroll.
- Rejected: dropping the "Best of n cycles" row to make room (spec keeps it); hiding the lead line on tall-narrow
  phones (B-054 hides it only on landscape, where nothing else fits); a separate Ledger screen in this slice (S-101c).

## D-380 — Audit 314: smoke steadiness (B-156, edits mid-run)
- B-156: S-46b2's `new Game` at 256 under a 4× throttle now times, per seed, the fastest of 3 interleaved builds
  (as D-376), then the median of 5 seeds; same 150 ms bound. Under 8 busy loops on 4 cores: one-build median 122 ms,
  fastest-of-3 101 ms; idle both ~94. A busy moment only slows a build, so the minimum is the cost, not a loosening.
- Workflow review (D-138): a file edited while the smoke runs gave 8 false FAILs in one session (VERSION bumped).
  Broken twice, so a check, not words: `tests/unchanged.cjs` snaps size + mtime of every tracked / untracked file at
  the start; the smoke's last check names any file that moved ("rerun it"). Too little: nothing else; too much: none.
- Rejected: a higher bound (150 → 170: hides a real rise); retrying a failed timing (a pass on luck); a content hash
  for the guard (reads 500+ files twice; size + mtime catches every editor write).

## D-381 — S-101b: the chooser's small line is the Ledger's
- Each New Cycle button's small line is `leanBest(records, key)` → "Best 15m 00s", else "Not finished yet"; Plain the
  same with key null. `chooseLean` takes `records` as a 5th argument (main.js: one token, still 575 lines).
- Time reads as the ending card's `fmtTime` ("15m 00s"), not the spec's "18:42": one clock format across the game.
- Rejected: keeping "This world only" and adding a second line (D-375's 320×568 Large fit); "Not finished yet" hidden
  for Plain (old pre-41 saves read every finish Plain, so Plain shows a best anyway once cycle 0 is done).

## D-382 — S-101c: the Cycles sheet; M30 ✅ (v1.24)
- The title's `#cycle-line` is now a `<button>` (shown from cycle 1, hidden at 0: no way in before a finish), its
  text unchanged plus " ›". It opens `#cycles` (`ledgerui.js`, a `back.js` layer 'cycles'): rows from
  `ledgerList(records)` = `cleanCycles` sorted by cycle, newest first; "Cycle n", the family's map glyph + name or
  "Plain", `fmtTime`, "Drift n · Surge n" (junk counts → 0). The sheet scrolls (sticky header as History), not the page.
- main.js: one import + one setup call (577 lines). M30 ✅ takes minor 1.24 (`MINOR_NAMES` '1.24': 'M30 Ledger').
- Rejected: a separate "Cycles" title button (a new row on a crowded title; the line already names the cycle);
  showing the sheet at cycle 0 with an empty state (nothing to read); per-row best markers (ranks finishes, D-062's
  "a record to chase" is the chooser's line already); the spec's "18:42" clock (D-381: one format).
