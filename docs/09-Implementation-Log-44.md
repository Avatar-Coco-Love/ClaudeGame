# 09 — Implementation Log, part 44

Continues `09-Implementation-Log-43.md` (part 43 at 7.6 KB after session 341). Newest last. Sessions 342–343 archived in audit 349 (`archive/2026-12-13-09-sessions-339-343.md`).

## Session 344 — Audit: Hallmark sweep, B-165 seep wake on reload, 09 archive (v1.27.285, D-421)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `hallmark.js`, `hallNote` in main.js (after
  the event loop, before `events` clear), mapview / leanview legend head, `seep.js` `woke`, `hallmark.cjs`. Checked: a
  new Game per world (so the WeakMap never carries a status across worlds), skip-list names, tutorial (no lean → null).
- **B-165** (fixed): a woken seep whose spring a Weave sealed lost its flood (the spring is dropped first), saved [] and
  reloaded unwoken: Hallmark 1 → 0 (node probe, Welling 160). `loadSeeps` now also reads woke from an open spring with an
  opened neighbour (D-421). New `hallmark.cjs` check fails on old code (`hr.done` 0), passes now.
- D-415…420 spot-checked against the code (`drawTriad` cull, `tutorialrun` gate, Grained family, `HALL_FAMS`): match.
  No debt carried twice (audit 339: none open). `09` sessions 334–338 → `archive/2026-12-12-09-sessions-334-338.md`.
- Workflow review (D-138): too much: none seen. Too little: S-105a's reload test only covered floods that stay
  non-empty; a derived (unsaved) flag needs a check per way its evidence can vanish. No change (no D-xxx).

## Session 345 — Build: S-105b the family on the map (v1.27.286, D-422)
- `hallDim(g, fam)` in `hallmark.js`, `HALL_DIM` 0.35 in config-2; knot / chord / seep / bolide / seam `draw*Marks` draw
  the leaning family's unseen live sites at that alpha and note them for the legend. No game.js / render.js / main.js lines.
- Observed: a fresh Heavy world (390 × 844) shows all 8 bolides faint around the Nexus, legend row "Bolide" at once
  (screenshot viewed); the minimap shows the near ones faint too. Live counts marked: knot 16, chord 24, seep 12,
  bolide 8, seam 12 at 160 and 256.
- New `hallmap.cjs` (node + browser) fails on old code (stash: both FAIL), passes now. No bugs found.

## Session 346 — Build: S-105c the Ledger keeps it (v1.27.287, save 44, D-423)
- `hallMade` (hallmark.js) → `recordCycle` writes `hall: true`; `cleanCycles` keeps it only when true; `leanHalled`;
  Cycles sheet row "· ✓ Hallmark", chooser ✓ (`.lean-hall`). Save 44: a no-op step (absent = false).
- Observed at 320 × 568 Large (screenshots viewed): the sheet's row fits on its Spire line; the Knotted card reads
  "Knotted ✓ — twice the knots", 99 px tall with or without the ✓. Old saves keep their records.
- `hallmark.cjs` +3 checks (round trip, format-43 save + cleaning, sheet + chooser): all 3 FAIL on old code (stash), pass now.
  No bugs found.

## Session 347 — Design: the Hallmark play-tested; S-105d split (v1.27.288, D-424)
- Play-test (Playwright, touch, seed 5150, 256): Knotted 360 × 640 Drift, Resonant 320 × 568 Surge, Welling 390 × 844,
  Heavy 360 × 640 Surge, Grained 320 × 568. Legend heads "Leaning: X · Hallmark 0 / n" (16 / 24 / 12 / 8 / 12); the map
  shows the whole family dim (Grained's 12 seams on one 320 screen, viewed). All but one spent → "Hallmark n−1 / n";
  the last → "Hallmarked ✓", the site's pay toast then "Hallmark: every … " queued after it (KEEP), on screen. No page
  errors, no bug. (A fake event without its `last` data threw in my probe only: main.js reads it; not reachable in play.)
- Probe: the five gate routes at 40 min spend bolides 4–6 / 8, seeps 6–8 / 12, chords 10–17 / 24, knots 8–13 / 16
  (a shatter in 2 of 16 runs), seams 6–9 / 12: one ring, DETOUR-bound, never a whole family. Tour Nexus → every site
  390–630 cells (bolides ~800 there and back). Checked: nothing but the player spends a site badly (Shatter cracks
  only ROCK / DENSE; a chord goes silent only when its cells break). S-105d → d1 tour report + Guide row, d2 gate (D-424).

## Session 348 — Build: S-105d1 the Hallmark tour + Guide row (v1.27.289, D-425)
- `tools/hallrun.mjs`: per leaning (child process each, in parallel) and mode, seeds odd 160 / even 256, 60 min, a tour
  through each family gate's own step (`tour` option added to knot / chord / seep / bolide / seamrun; gate output
  unchanged, md5 of 2-seed runs old vs new). Guide: "Hallmark" row under Leanings (`HALL_CARD`), dim until cycle 1.
- Report (4 seeds): all 40 worlds fully spent. Last spend median: knots 4.2 / 4.5 min, chords 8.2 / 9.9, seeps 1.9 / 1.9,
  bolides 3.2 / 3.3, seams 4.7 / 5.5 (Drift / Surge); Surge ÷ Drift 1.02–1.20 (4 seeds, a wide point). Design 347's
  ~40 min guess was far off: the tour never mines between sites. Bad: knots 1 shatter; chords 24 % silenced, all from
  the beam rotation (Wide 31 / 48, Pulse 9 / 48, Arc 2, Focus 0; the gate route alike, 8 seeds) → d2 strikes with Focus.
- Checks: leanview (the row dim on a plain world, lit at cycle 1; both FAIL on the old guide.js), hallmark (a short
  tour spends a Heavy and a Welling world through bolidrun / seeprun). No bugs.

## Session 349 — Audit: Hallmark map / Ledger / tour sweep clean, 09 + changelog archives (v1.27.290)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): S-105b `hallDim` (knot / chord / seep /
  seam / bolide marks: dim only in the family's leaning, alpha reset after each mark, noted for the legend like a seen
  one), S-105c (`hallMade` at the Ending, `cleanCycles` keeps `hall` only when `true`, `leanHalled` Plain never, save
  44 an identity step), S-105d1 (`hallTour`, `tour` in knot / chord / seep / bolide / seamrun: every no-tour branch
  as before). No bug found.
- D-421…425 checked against the code (seep wake on load, `HALL_DIM` on map and minimap, `hall: true`, tour option):
  match. No debt carried twice. `09` sessions 339–343 → `archive/2026-12-13-09-sessions-339-343.md`; `05` v1.24.264–
  v1.24.271 → `archive/changelog-v1.24.264-v1.24.271.md` (05 was 7.99 KB of 8; HISTORY_PARTS updated).
- Workflow review (D-138): too much: none seen. Too little: Design 347 guessed ~40 min a tour, measured 2–10 (build
  348): a tour bot was cheap and would have priced the gate before the spec. Already the rule ("measure before
  deciding", CLAUDE.md); no change (no D-xxx). Smoke 1182 / 1182 (1941 s); a first run lost its Chromium mid-way
  ("Target closed", 15 browser groups unrun, a tool time limit at 1800 s), rerun clean: environment, not code.

## Session 350 — Build: S-105d2 the `hallrun` gate, M34 ✅ v1.28; owner's brief → launch-first plan (v1.28.291)
- `hallVerdict` + `ratioInterval` in `hallrun.mjs` (16 seeds default), chords toured with Focus, `HALL_GATE_MIN` 40
  (config-2), prestarted in `gates.cjs`; `hallmark.cjs` checks the verdict (fails on d1: no `hallVerdict`) and the gate.
- Observed (16 × 2, 60 min cap, ~35 s): all five PASS, every world spent; last spend medians knots 4.2 / 4.5, chords
  7.2 / 7.9, seeps 2.0 / 2.0, bolides 3.3 / 3.3, seams 4.9 / 5.5 min (Drift / Surge). With the old beam rule (Wide /
  Pulse / Arc) chords were 181 bad of 766 (24 %): Focus 22 / 768. Grained: Surge slower on all 16 seeds, interval
  1.098–1.18 (watch, D-426). No bugs.
- Owner asked for a view on an outside expansion brief, then to fold it into the docs: `04-Roadmap-10.md`, Q-067 note,
  D-427; S-106a specced (`07-…-51`) so Build 351 has a slice.
