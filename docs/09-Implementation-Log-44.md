# 09 — Implementation Log, part 44

Continues `09-Implementation-Log-43.md` (part 43 at 7.6 KB after session 341). Newest last.

## Session 342 — Design: Grained play-test; M34 the Hallmark specced (v1.27.283, D-418 / D-419)
- Play-test (Playwright, touch): a Grained 256 world (seed 4242, cycle 1) at 390 × 844 Drift and 360 × 640 Surge.
  Title line "Cycle 1 · Grained · first Grained run"; 12 seams (6 Veil + 6 Deep), nearest two 10.8 cells apart: both on
  one phone screen, distinct and readable. A seam cut end to end in grain paid; a mid cut on another snapped; map
  legend "Leaning: Grained", copper marks only for live seen seams. No page errors either mode. No bug.
- Observed: the ring toast ("Entering the Veil") sits just under the core at 360 × 640 for its few seconds; it moves
  with nothing and hides no seam cell in these shots, so no change.
- Next milestone (D-418): M34 the Hallmark, depth for leanings + Ledger: every site of a leaning's doubled family spent
  well; one snap / shatter / silence loses it. Counts at doubled numbers: knots 16, chords 24, seams 12, seeps 12,
  bolides 8 (a Veil tow ~12 s, D-313), so "all of them" looks reachable; S-105d measures it and the fallback is the
  Plain count, not a looser bound (D-419). Specs S-105a…d in `07-…-50`. Q-073 settled (D-419), Q-078 opened.

## Session 343 — Build: S-105a the Hallmark's rule (v1.27.284, D-420)
- `hallmark.js`: counted on demand from the leaning family's site states (`HALL_FAMS` / `HALL_WORDS` in config-2);
  seeps gain a `woke` flag (first wake notifies `seep-woke`; a load sets it from the saved flood). Map legend head
  "Leaning: Grained · Hallmark 5 / 12" (screenshot 390 × 844 viewed: one line, centred). Toast once made / lost.
- `tests/hallmark.cjs` (in smoke): all 5 leanings × 160 / 256 × both modes made, lost, round trips, toasts once;
  Plain null, skip list, legend at 320 × 568 Large on one line, browser toast once. `leanview.cjs` head text updated.
- Observed: in tests a reload must pass `g.world.seed` (Game has no `seed`); with `g.seed` the sites differ (a test
  trap only, not a bug). Changelog v1.24.260…263 archived word for word (05 was at 7.8 KB).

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
