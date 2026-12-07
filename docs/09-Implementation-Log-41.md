# 09 — Implementation Log, part 41

Continues `09-Implementation-Log-40.md` (part 40 at 7.0 KB after session 316). Newest last.

## Session 317 — Design: the Ledger play-tested, M31 the Seam planned (v1.24.258, D-383 / D-384)
- Play-test (Playwright, real taps, 390×844 and 320×568 Large): a cycle-2 Knotted save (one Knotted 15m 00s, one
  Plain 8m 20s finish) → Continue → 1.5 s of play → every Spire lit → ending card ("Leaning Knotted", "Best Knotted
  12m 40s", "Best of 3 cycles 8m 20s", no scroll) → its New Cycle → chooser ("Best 12m 40s" / "Not finished yet" /
  Plain "Best 8m 20s") → picked Heavy / Resonant → cycle 3 world → reload → title line → Cycles sheet (rows 2, 1, 0
  right). No page errors, no bugs. Shots viewed: ending 320, chooser 390, Cycles 320.
- Observed: in the Heavy world the title line reads "Cycle 3 · Heavy · best 8m 20s", a Plain run's time read as
  Heavy's → S-101d (D-383). "Best Knotted" equal to this run's time when it is the best: kept.
- Probe (node, 16 seeds × 160 / 256, plain and Knotted): free 3×11 rock windows 14 apart after all sites: Veil ≥ 8,
  Deep ≥ 17 (160), Shoal ≥ 3 (160) / 30 (256): 3 seams a Veil / Deep ring, 6 under a leaning, fit.
- Planned M31 the Seam (D-383): S-101d + S-102a…d in new `07-…-45`, order + v1.25 at d (D-384), Q-073 (partial
  pay: leaning no). New `06-…-59`, `09-…-41` (parts 58 / 40 near the cap). Next: Build 318, S-101d.

## Session 318 — Build: S-101d, the title line names this leaning's best (v1.24.259, D-385)
- `ledger.js` `cycleLine`; `main.js` calls it (the `leanName` import there gone; 576 lines). A leaning world: its own
  best or "first <Name> run"; Plain keeps "best … to light every Spire".
- Measured (320×568 Large, text range rects): "Cycle 3 · Heavy · best 12m 40s to light every Spire" = 3 lines, so the
  leaning line drops the tail (2 lines); "first Heavy run" 2; Plain 2. Shot `ledger-title-320x568` viewed.
- New `ledger.cjs` check fails on the old code (it read "Heavy · best 8m 20s", the Plain best). No bugs found. Next: Audit 319, then S-102a.

## Session 319 — Audit: B-157 empty Cycles sheet, 09 archive (v1.24.260, D-386)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): S-101b `leanui.js`, S-101c `ledgerui.js`
  / sheet CSS / `index.html`, S-101d `cycleLine`, `ledger.cjs`. One bug: **B-157** a cycle ≥ 1 save with only junk
  finishes opened the sheet with a `<p>` in the `<ol>`; fixed (`<li>`, D-386). Check fails on the old code. Shot
  390×844 viewed: note reads the same.
- `node tests/ledger.cjs` alone skipped its browser checks: now `runStandalone` (13 PASS). 26 other files: Debt.
- D-380…385 checked against the code (`unchanged.cjs`, fastest-of-3, `fmtTime` lines, sheet, `cycleLine`): match.
  No debt carried twice (D-144). Largest files: config 589, render 587, main / smoke 576 lines.
- Archive: sessions 309–313 → `archive/2026-12-07-09-sessions-309-313.md` (word for word). Changelog 6.2 KB: no archive.
- Workflow review: a test that runs only half alone misleads a one-file iteration (CLAUDE.md "verify cheaply"); D-386.
  Next: Build 320, S-102a Seams.

## Session 320 — Build: S-102a Seams (v1.24.261, D-387)
- New `seam.js` (rule, sites, save, `clearSeams` for bots: `runBot` `seam: 'off'`), `seamview.js` (grain line, caps,
  toasts); one line each in `knot.js` siteChain, `worldsetup.js`, `game.js` (567), `render.js` (588), `main.js` (578),
  `world.js` hpAt; `T.SEAM` 20 + MATERIAL row in `config.js` (590); save 42 step. Minimap cell copper (no crash on T 20).
- Observed: the spec's gap 8 / inset 3 left Veil seams short in many seeds (256 Veil is mostly cave); relaxed (D-387).
  First smoke: 3 FAIL (a Wake lane cleared a seam; `new Game` leaning ratio 1.61×; a pinned format 41 in `seam.cjs`): fixed.
- `seam.cjs` (7 node + 1 browser checks; fail on the old code: no module); `colours.cjs` seam pairs; stamped-cell
  sets in `spire` / `worldsize` / `boss`; `lean.cjs` plain pin clears seams first. Shot 1280×720 viewed: the copper
  bar, its grain line and two caps read at a glance. No bugs found. Next: Build 321, S-102b.

## Session 321 — Build: S-102b Seams read (v1.24.262, D-388)
- `seamview.js`: front caps pulse, `seamHit` (warn tick out of grain, from `beam.js`), `seamMapMark` / `drawSeamMarks`
  (`hud.js`); `seam.js` plays `seamClick` / `seamChime` / `seamCrack`; `maplegend.js` "Seam" row; `guide.js` Seam row.
- New `seamview.cjs` (5 node + 1 browser checks; fail on v1.24.261: no `seamHit`); `audio.cjs` seam sounds (peaks −35…−41
  dBFS, chord note −33.6); `guide.cjs` Seam row; `mapview.cjs` legend fit adds 390×844 (23 kinds fit everywhere).
- Observed: shots 390×844 viewed: the copper bar, grain line and caps read beside the Veil cave; the map draws a short
  copper L with the legend "Seam". B-158: first full smoke failed only the `lean.cjs` build-ratio gate (Knotted
  1.161× > 1.15 under load; alone 1.12–1.13, main 1.08; no generation code changed): near its ceiling, flaky → Audit 324. Next: Design 322 (seams play-test), then S-102c.

## Session 322 — Design: Seams play-tested, S-102c / d refined (v1.24.263, D-389)
- Play-test (real touch sticks via CDP touch events, pinned New World, pocket at a seam end, foes off): 390×844 Drift
  Veil, 320×568 Large Surge Veil (far end first), 390×844 Surge Deep: all cut clean round the bend, one pay at the last
  cell, toast right; a tunnel met at the 2nd cell's side snapped it on the first hit (no pay). Map L + legend row,
  Guide row at 320 Large: fit. No page errors, no bugs. A starter beam needs seconds a Deep cell (mid-build prize).
- Probe (16 seeds × 160 / 256): plain 3 seams a ring always; × 2: 6 / 6 at 160, 256 Veil 5–6; build 1.099× (Knotted
  1.117×, B-158 still open → Audit 324). Spec drift found: S-102d said family `'seams'`, the code reads `'seam'`.
- Specs: new part `07-Build-Specs-46.md` (S-102c on knotrun's bands, S-102d); part 45 points there. Next: Build 323.

## Session 323 — Build: S-102c the `seamrun` gate, SEAM_PAY set (v1.24.264, D-390)
- `tools/seamrun.mjs` (as knotrun): lane one past the nearer end, in line, then cell by cell round the bend; snaps
  counted for every seam in the run, by cause (Wide side ray / Pulse / Arc / other). 32 seeds × 20 min ≈ 3 min.
- Start pay read 0.64 / 0.67× the mine on held gain, 0.38–0.43× on pay alone. Held gain put Surge ÷ Drift at 1.19
  (Surge's lane ore), so the spec's pay-only worth kept; pay → 5◆+4▲ / 7◆+6▲: 1.17 / 1.01, S ÷ D 0.934, snap 0 %, cut 11.3 s.
- Old pay fails the new gate line (seen: "worth the trip … FAIL"). Guide check now reads SEAM_PAY. No bugs found.
- The bot never snapped a seam (its paths keep off live seams): Q-073 stays shut; real players will snap more (Design 322).
