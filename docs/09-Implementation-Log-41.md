# 09 — Implementation Log, part 41

Continues `09-Implementation-Log-40.md` (part 40 at 7.0 KB after session 316); sessions 317–318 archived in audit 324 (`archive/2026-12-07-09-sessions-314-318.md`). Newest last.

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

## Session 324 — Audit: B-158 lean build ratio, 09 + changelog archives (v1.24.265, D-391)
- **B-158** fixed: the old code read Knotted 1.151× alone (cap 1.15). Profile: every site draw copied
  `[...taken, ...out]` a try; knot tries scanned all sites. Now no copy, knots test a near-grid (D-391): ≤ 1.09×
  (Knotted 1.02–1.05). Site hash over plain + 4 leanings × 160 / 256 × 16 seeds equal before / after.
- No subagent tool: sweep in-session, newest code first (D-232): `seam.js`, `seamview.js` (load / snap / pay paths,
  caps at the bend, map marks): clean. D-387…390 checked against the code: match.
- Archive: sessions 314–318 → `archive/2026-12-07-09-sessions-314-318.md`; changelog v1.21.238–v1.22.251 →
  `archive/changelog-v1.21.238-v1.22.251.md` (`HISTORY_PARTS`). Debt continues in `04-Roadmap-9.md`.
- Workflow review: a flaky gate near its cap waited three sessions for a five-line fix → D-391. Next: Build 325.

## Session 325 — Design (owner-directed, D-392): M32 the Triad specced (v1.24.266, D-393, D-394)
- Play-test: `bossrun.mjs` top build 8 seeds: Crucible Drift med 0.67 / Surge 0.69 min (1.055, 0 deaths, 77 burns);
  Gyre 0.69 / 0.66 (0.954); mid Crucible 1.13 / 1.56 (1.39, Surge deaths med 1). `BOSS_SHOT` viewed: a small lit room.
  Seen: both bosses stand still; the fight is ~40 s of stand-and-beam once the rule is known.
- Specs `07-Build-Specs-47/48`: S-103a (Drift form end to end, save 43), b (Surge), c (reads), d (gate: 1.5–2× the
  Crucible's time). D-393 lifts M14's "roaming boss" cut for this boss; D-394: M32 → v1.25, M31 → v1.26 (D-357).
- Observed: the beam stops at rock, so a Node over rock is shielded twice; S-103a's probe must show a tunnel fight
  still opens Nodes along the open line (TRIAD_R / TRIAD_SPIN are the knobs). Map mark kept apart from the chord's
  three dots (hexagon). Q-074 / Q-075 opened. No code changed; no bugs. Next: Build 326 S-103a.

## Session 326 — Build: S-103a the Triad's Drift form (v1.24.267, D-395…397)
- `triad.js` (rise, Heart steps, Nodes, tethers, rules 1–3, reset, shove, loot, basic draw over the dark), hooks in
  game / render / spitter (`beamFoes`) / main (toast), TRIAD_* in `config-2.js`, save 43 `triad`. `tests/triad.cjs`
  (8 checks, smoke), `colours.cjs` Triad pairs (Calx by shape: ΔE 13 under tritanopia).
- Probe (scratch bot, Drift, 8 seeds): lair 33 s top / 75 s mid (one stall); 1-cell tunnel 74 s top / 144 s mid, Nodes
  open 85 %: the beam reaches them along the tunnel's line, so TRIAD_R / TRIAD_SPIN stay. Shot viewed: in a tunnel
  three dashed tethers and hollow Nodes; drawn under the light it read as a faint shape (moved over the dark).
- Owner feedback recorded: bosses read as terrain → S-103c1 (all three, D-396); tutorial → candidate, Q-076 (D-397).
  No bugs. Next: Design 327.
