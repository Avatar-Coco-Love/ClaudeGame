# 06 — Decisions log, part 57

Continues `06-Decisions-56.md` (part 56 at 6 KB after D-370; two Design 307 entries would pass 7.5 KB; same rules:
supersede, never edit; list rejected alternatives). D-371 on.

## D-371 — M29 is Leanings: a New Cycle's world leans one way, picked on the card (Design 307, `07-Build-Specs-43.md`)
- Why now: M22…M28 each added a site kind (Geode, Chord, Seep, Bolide, Temper, Knot); a seventh kind lengthens the
  list (pillar 4). Meanwhile every cycle is the same game on a new seed (D-062 left "a harder world per cycle" for
  after 1.0). A leaning makes the next cycle differ using kinds that already close their loops: no new system kind.
- Pillars: 2 (one table, both modes; Drift = Surge sites), 3 (the world is the toy: a cycle's world plays another way),
  4 (one rule, ×2 of one family; nothing to learn twice), 5 (intent: the leaning picked; realized: the counts placed,
  checked ≥ 15 / 16). Replaces: the identical fresh run of D-062 (it keeps "identity, not power": nothing carries).
- Numbers start at: 4 leanings (Knotted, Resonant, Welling, Heavy: knots / chords / seeps / bolides × 2), two offered a
  cycle from the next seed's `'lean'` stream, plus Plain. Probe (Design 307): one family × 2 fits (≥ 15.9 / 16);
  all four at once does not (knots 14 / 16), so one family a world.
- Rejected: a harder world per cycle (compounds; balance would chase it, D-062); one random leaning (no pick, so no
  intent); stacking leanings across cycles (all four do not fit, and it compounds); Temper × 2 (Kiln and 256 only);
  halving a family (fewer of a kind a player learned to like); new kinds per leaning (a longer list, the thing this
  avoids); a leaning in cycle 0 (the Hearth teaches the base game); carried power of any kind (D-062).

## D-372 — Order after Design 307; B-155 goes to Audit 309
- Order: S-100a (Build 308) → S-100b → S-100c (M29 ✅, next minor by ship order, D-357). M27 e / f / g2 still wait on
  Q-067 / Q-068 (D-355) and go next after M29's open slice when answered.
- **B-155** (play-test, 1280×720 Drift, cargo full after ~40 s): the cargo-full toast "Cargo full — return to the Nexus"
  and the bottom hint "Cargo full — follow the arrow back to the Nexus" show at once, saying one thing twice
  (`main.js` 153 / 223). Audit 309 (counter % 5 == 4) fixes it with a check: one of the two, not both.
- Rejected: a separate patch PR now (a design PR carries no gameplay code); folding it into S-100a (unrelated diff).

## D-373 — S-100a: the lean is an argument, the chooser replaces confirm (Build 308)
- `lean.js` `siteCount(base, family, lean)` is applied inside each site draw (`chordSites`, `seepTaken` / `seepSites`,
  `bolideTaken` / `bolideSites`, `siteChain` / `knotSites`), the lean an optional last argument (null = plain); Game
  keeps `game.lean`, `makeChords` reads it. Plain worlds are byte-identical (`lean.cjs` pins a sha1 of 20 worlds).
- Per-game maxima: `valid*Skip(v, max)` (default the plain max) and `game.knots.max` / `chords` / `seeps` / `bolides`.
- New Cycle (title and ending card) opens `#lean` (`leanui.js`, a `back.js` layer above the ending, z 6): the old
  confirm text, the two offers of the next seed (drawn first, `carry.seed`) and Plain; Esc / back / ✕ / outside cancel.
  Save format 40: `lean` (old saves null); `grow.js` carries it (FREE). Title cycle line: "Cycle n · Knotted · best …".
- Rejected: `world.lean` (hidden state on a shared World, D-369); keeping `confirm()` then a second card (two steps
  for one choice); doubling by a second pass after the plain draw (moves later families' streams the same way, more code).

## D-374 — B-155: cargo full is said by the hint alone (Audit 309)
- The 'cargo-full' event keeps its sound (`audio.full()`) but no toast; the bottom hint "Cargo full — follow the arrow
  back to the Nexus" says it and stays while the hold is full. `hud.cjs` checks: full hold out of the Nexus → hint
  starts "Cargo full", no toast with "cargo" in 3 s (fails on the old code); C3's third toast is now "Deposited".
- Rejected: dropping the hint line (the toast fades after ~2 s while the hold stays full); hiding the hint while a toast
  shows (two systems coupled to say one thing).
- Workflow review (D-138): audits stay in-session sweeps (no subagent tool, D-232); the sweep of the newest code found
  nothing new beyond the logged bug, so audit time went to the fix + its check. Too little: none seen. No change.

## D-375 — S-100b: a leaning is read where the player looks for what is left (Build 310)
- `leanview.js` holds the text (from `LEANINGS` / `LEAN_BLURB`): the start toast "Cycle n · Knotted: twice the knots"
  now shows on every New Cycle (title and ending card alike; plain: "Cycle n"), never saved, so Continue never repeats
  it; the legend's head line `.lg-head` (a full-width line before the kinds, not a kind row: D-367's 6 lines at 320
  Large still hold, measured 6 with the head on screen); the Nexus tab's first row. The chooser reuses the legend's own
  glyph canvas (`maplegend.js` `glyph`, now exported). Guide: a "Leanings" card (⇋), dim until `cycle ≥ 1`.
- Rejected: the head as a 23rd legend kind (would count toward D-367's line cap and sort among marks); the leaning in
  the map's "Tap to close" line (read as a control, not a fact); drawing new glyphs for the chooser (two marks for one site).

## D-376 — S-100c: the leanrun gate; every leaning keeps x 2 (Build 311)
- `tools/leanrun.mjs` replays each doubled family's own gate with `--lean=<key>` at 32 seeds (spec 16: welling's 16-seed
  point was 0.815, 0.912 at 32, plain 0.927: noise at the gate's own band edge), 160 / 256 (knotrun by seed bit 0; chord,
  seep, bolide by a new `--mix`: odd seeds 160, even 256). Pass = that gate's PASS + its Surge ÷ Drift 90 % interval
  meets D-002's 0.9…1.1 (a point bound would fail plain chord too: 0.899 at 16 seeds). `runBot` takes `lean`.
- `new Game` ≤ 1.15× plain: per seed the fastest of 5 interleaved builds, 12 seeds, timed in `lean.cjs` after the
  prestarted gates exit (D-320); a median of pairs read 1.16× under load on a 1.07× cost. Measured ≤ 1.10×.
- Result: knotted 1.00, resonant 0.94, welling 0.91, heavy 1.01; every gate passes, so x stays 2 (no 1.5). M29 ✅ → v1.23.
  Resonant's chord share of banked worth is 16.6 % (plain ~10 %): twice the chords, an expected share, not a gate.
- Rejected: a point Surge ÷ Drift bound at 16 seeds (fails plain worlds); timing inside the gate process (beside 28
  bots); a lean-only copy of each gate (four tools to drift from their originals).
