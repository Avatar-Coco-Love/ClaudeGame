# 06 — Decisions log, part 59

Continues `06-Decisions-58.md` (part 58 at 6.2 KB after D-382; Design 317's entries would bring it near 8 KB; same
rules: supersede, never edit; list rejected alternatives). D-383 on.

## D-383 — Design 317: the Ledger play-tested; M31 is the Seam (pillars 2, 3, 4)
- Play-test (`07-…-45`): the Ledger reads right end to end at 390×844 and 320×568 Large, no bugs. One misread: in a
  leaning world the title line shows the overall best (often a Plain run) as if it were that leaning's. S-101d: the
  line names the leaning's own best, or "first Heavy run". Kept: "Best Knotted" equal to this run's time (the record).
- **M31 the Seam:** a 7–9-cell bent line of grain rock in Veil / Deep (3 a ring) that pays once when cut end to end
  along its grain; a break out of grain snaps it (dense rock, no pay). Serves pillar 3 (the world is the toy: the
  path you carve is the key) and pillar 2 (one rule for any carver, no enemy needed). It replaces nothing; it reuses
  the site chain, the knot's warn tick and the leaning machinery (S-102d adds "Grained", so M29's pick gains a fifth).
- Probe (16 seeds × 160 / 256, all sites placed): Veil keeps ≥ 8 free 3×11 windows 14 apart, Deep ≥ 17: 3 a ring,
  6 under a leaning, fit.
- Rejected: a seventh *hidden* family with no new rule (more of the same, pillar 4); seams that heal (Gel beads already
  regrow); a timed seam (the Chord's rule); unbreakable out-of-grain cells (pillar 3); partial pay for a half-cut seam
  (Q-073, leaning no: the snap must cost the prize, as the knot's shatter); M27 e / f / g2 first (still wait on the
  owner, Q-067 / Q-068); a quality-only milestone (no debt carried twice, `04-…-4`).

## D-384 — M31 order and version
- Order: S-101d (the M30 follow-up, small) → S-102a (rule, sites, pay, save, first look: usable alone) → b (reads,
  sounds, map, Guide, legend) → c (`seamrun` gate sets `SEAM_PAY`) → d ("Grained" leaning). M31 ✅ at d → v1.25.
- New files `seam.js` / `seamview.js` keep `main.js`, `render.js`, `config.js` and `game.js` (all 566–589 lines) under
  600: at most a call or a line in each.
- Rejected: the gate before the reads (a bot cannot judge the look, and b's warn tick changes how often a player
  snaps); the leaning in a (an untuned pay doubled); S-101d folded into S-102a (two systems in one PR, D-063).

## D-385 — S-101d built: the title line's leaning best
- `ledger.js` `cycleLine(cyc, lean, records)` makes the title's cycle line (`main.js` one call): a leaning world shows
  `leanBest` of its leaning ("Cycle 3 · Heavy · best 12m 40s"), none yet → "first Heavy run"; Plain unchanged.
- The leaning line drops "to light every Spire": measured at 320×568 Large it took 3 lines with it, 2 without (spec ≤ 2).
- Rejected: a second line for the overall best (spec: no new line); keeping the tail with a smaller font (Large text
  is the player's pick).

## D-386 — Audit 319: B-157 the empty Cycles sheet; `ledger.cjs` runs alone in full
- B-157: with no valid finish (junk times) the Cycles sheet put its note as a `<p>` inside the `<ol>`; now an `<li
  class="cy-none">` (same look). New `ledger.cjs` check fails on the old code ("P.cy-none").
- `node tests/ledger.cjs` ran its node checks only (its browser checks ran in smoke alone); now `runStandalone`, as 65
  other test files. 26 more files with `browserChecks` do not use it (most predate it): Debt, no check yet.
- Rejected: hiding the cycle line when the ledger is empty (a cycle ≥ 1 save did end a world; the note says why the
  sheet is bare); a docs.cjs rule forcing `runStandalone` everywhere (26 files in one audit PR: too big, D-063).
