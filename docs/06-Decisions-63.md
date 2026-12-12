# 06 — Decisions log, part 63

Continues `06-Decisions-62.md` (part 62 at 7.3 KB after D-412; same rules: supersede, never edit; list rejected
alternatives). D-413 on.

## D-413 — The tutorial play-tested; S-104d split into d1 (the Surge switch in reach) and d2 (the gate) (Design 337)
- Play-test (clean profile, touch sticks, 390 × 844 × 3 and 320 × 568): offer → lessons 1–6 → finish card works end to
  end, no page errors, 10.6–20.0 s game time for a bot. One defect, **B-163**: lesson 6's Surge toggle sits below the
  Matrix sheet's fold at 320 × 568 and 360 × 640, and the open sheet covers the hint line at every size.
- S-104d1 (Build 338): while lesson 6 waits in Drift, the open Matrix scrolls its mode row into view and pulses the Surge
  button (`tutcard.js`, ≤ 1 `main.js` line). S-104d2 (Build 340, after Audit 339): the `tutorialrun` gate, Guide row,
  M33 ✅ v1.26. The gate's bound becomes median ≤ 45 s game time, no lesson > 30 s (supersedes D-407's "median ≤ 4 min,
  no lesson > 90 s" for the bot: measured 11–20 s, so 4 min could never fail). Q-077 stays **no** (nothing lost after it).
- Rejected: moving the mode row above the upgrade list for everyone (a normal player opens the Matrix to buy, far more
  often than to switch; it changes the sheet for one lesson); a second hint inside the sheet (a new read where one
  pulse does); closing the Matrix after the buy in lesson 5 (it fights a player still reading the list); folding d1
  into d2 (two new reads in one slice, D-404); a bot bound in wall-clock time (smoke load makes it flaky, B-161).

## D-414 — S-104d1: lesson 6 scrolls the Surge button itself in, a frame after the Matrix renders (Build 338)
- `tutorialMatrix(g)` (`tutcard.js`, one `renderPanel` line) toggles `.tut-pulse` on the Surge button (cyan border + the
  `glow` keyframes; reduced motion stills it) while `g.tutorial.step === 6` in Drift, and scrolls that button
  (`block: 'nearest'`) on the next frame: `renderPanel` runs while the sheet is still hidden, so a scroll then measures
  nothing. The button, not `.mode-row`: at 320 Large the toggle wraps, and the row's top in view can leave Surge below.
  Any other render clears the pulse, so a tap on Surge, a normal world or the tutorial's end needs no extra hook. B-163 fixed.
- Rejected: reordering `openPanel` (unhide before render) for one lesson (a change to every open); a scroll on each
  frame while open (fights the player's own scroll); scrolling `.mode-row` as specced (above).

## D-415 — The Triad is drawn only when its padded box meets the view (Audit 339)
- `drawTriad(r, ctx, left, top, vw, vh)` (`triadview.js`) skips everything, setting `r.triadCulled`, when the box round
  its Heart and three Nodes, padded by 1.6 cells (the bare Heart's widest pulse ring, 0.42 × 2.6 cells, plus its 10 px
  glow), misses the view. Carried by audits 330 and 334, fixed first (D-144). A `triadview.cjs` check calls it with a view
  just past the pad (nothing drawn) and one just inside (drawn); it fails on the old code.
- Rejected: culling each tether / Node on its own (more tests per frame than it saves for three bodies); leaving it to
  the canvas clip (every path and shadow was still built off screen); a cull by the Heart's cell alone (Nodes orbit out
  of it, so a Node at the screen's edge would vanish).

## D-416 — S-104d2: the tutorialrun gate (32 seeds, median ≤ 45 s, no lesson > 30 s); M33 ✅ v1.26 (Build 340)
- `tools/tutorialrun.mjs` plays lessons 1–6 through `g.update` on 32 seeds (`TUT_GATE_S` 45, `TUT_LESSON_MAX_S` 30 in
  `config-2.js`), prestarted in `gates.cjs`, read by `tutorial.cjs`. Measured: 32 / 32, median 8.8 s, range 6.8–12.2 s,
  worst lesson 6.0 s (lesson 3). Fails with lesson 6's Glitch never sent (proved). Guide row `.g-tut` under Modes;
  `MINOR_NAMES` 1.26 = M33. B-164 (Guide rows Seep…Triad unstyled, 16 px) fixed in `style.css` + a check.
- The bot mines the nearest crystal left, not the vein's far end as specced: a one-tunnel walk to the far end left a
  column standing on 11 of 32 seeds (7 ◆ at low yields). In lesson 6 it lines up on the lane's axis inside the chamber
  first: chasing straight from off-axis pinned it on the chamber wall with the Glitch held in the lane (3 of 32).
  A player sees both (cyan cells left; the lane's mouth), so neither is a game change.
- Rejected: bounds from the bot's own times (≈ 2× median), which a slow lesson could still pass only with luck; a
  browser walk (touch-timed, flaky under load, B-161); the far-end walk with a longer cap (stuck, never slow).

## D-417 — S-102d: the "Grained" leaning (seams × 2); M31 ✅ v1.27 (Build 341)
- `LEANINGS.grained = { family: 'seam', x: 2 }`, blurb "twice the seams"; `leanrun` `GATE.seam` = `seamrun.mjs`, no
  `--mix` (it covers 160 / 256 by seed bit 0, as knotrun). Guide's Leanings line names Seams; `MINOR_NAMES` 1.27 = M31.
- Measured: `seamrun --lean=grained` PASS (seam ÷ mine 1.15 / 0.94, Surge ÷ Drift 0.942 [0.92–0.97], snap 0.3 %, cut
  med 10.9 s); `new Game` 256 1.090× plain; offer over 4 000 seeds 39.2–41.7 % each; seams a doubled ring: mean 5.95,
  but 4 of 256 rings (Veil, 160 and 256) hold 3–5 → the check is ≥ 5 in ≥ 95 % of rings and mean ≥ 5.5, not "≥ 5 every
  ring" (sites are a ceiling, D-389; 8 chosen seeds would pass or fail by luck).
- Rejected: more `SEAM_TRIES` for leaning worlds (a crowded Veil has no room, more tries only cost build time); x 1.5
  (the gate passes at 2); a new save format (the leaning key is a string a format-40+ save already holds).

## D-418 — M34 the Hallmark is the next milestone (Design 342)
- With M31 done no milestone was specced past M27 (owner-parked). Picked: depth for the leanings (M29) and the Ledger
  (M30), not a new site kind. A leaning world's doubled family becomes a goal with stakes; the snap / shatter /
  silence rules (intent vs realized) now cost more than one site's pay. Pays nothing, unlocks nothing (layers stay
  distinct); the same in Drift and Surge. Spec `07-…-50` (S-105a…d), roadmap `04-Roadmap-8`.
- Rejected: a daily seed (one save slot, and a run to the Ending is long); cross-cycle carry-overs (a new layer that
  would unlock what the Matrix / Research already do); a seventh feat (six, one per Nexus vertex, D-180); another
  site kind (ten exist; D-181 depth over breadth).

## D-419 — The Hallmark's rule and its four slices (Design 342; settles Q-073)
- Every site of the leaning's family spent well (freed / resolved / cut clean / woken / banked); one knot shattered,
  chord silenced or seam snapped loses it for that world. Counted from saved site states, so only the Ledger's
  record (S-105c, save 44) changes the save. Unseen family sites show dim on the map (S-105b): a route, not a hunt.
- `hallrun` (S-105d) measures it; a leaning too slow gets the Plain count as its target, never a looser bound.
- Q-073 (a snapped seam paying a share) settled **no**: a snap now also costs the Hallmark, the point of the rule.
- Rejected: "most sites" thresholds (a number to tune, and a lost site would not matter); a Hallmark that pays (the
  family already pays, D-390); losing it on seeps / bolides left unspent (they have no wrong way to spend).

## D-420 — The Hallmark counted on demand, toasted from a per-world look (Build 343, S-105a)
- `hallmark.js` counts the family from site states each time (≤ 24 sites); a seep's "state" is a new `woke` flag,
  set on its first wake (notify `seep-woke`) and on load from its saved flood, so no save change. main.js looks once
  a frame (counting only on frames with events); the first look notes the world's status, so a reload toasts nothing.
- Rejected: a saved "made / lost" flag (S-105c's record is the only save change); deriving "was" from event counts
  alone (events are deduplicated per frame, so two knots shattered in one frame would hide the first loss).
