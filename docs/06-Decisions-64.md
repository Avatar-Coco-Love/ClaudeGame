# 06 — Decisions log, part 64

Continues `06-Decisions-63.md` (part 63 at 7.9 KB after D-420; same rules: supersede, never edit; list rejected
alternatives). D-421 on.

## D-421 — A seep's wake read on load from its flood or its open spring + neighbour (Audit 344, B-165)
- `loadSeeps` sets `woke` when the saved flood has cells, or when the spring is open and a neighbour of it is open: the
  state in which the next update wakes it anyway. A flood emptied by a Weave on the spring (never saved) was read as
  never woken, so the Hallmark count dropped by one after a reload. Still no save change (D-420).
- Rejected: saving `woke` per seep now (S-105c's record is the planned save change, D-419); keeping the spring in the
  flood while sealed (changes how the flood drains and refills, B-140's ground).

## D-422 — The leaning family's unseen sites: the same glyph at HALL_DIM, on the map and the minimap (Build 345, S-105b)
- `hallDim(g, fam)` (hallmark.js) is HALL_DIM 0.35 when the world leans to `fam`, else 0; each family's `draw*Marks` then
  also draws its live unseen sites at that alpha and notes them (the legend row shows at once). One shared draw path, so
  the minimap shows them too. A seep's unseen dim mark is its dot only (no flood cells: those draw only when explored).
- Rejected: a separate outline glyph per family (five new glyphs for one read); big map only (`drawMinimap` is one path
  for both, a flag through it adds wiring in hud.js for no gain); a Hallmark-only layer drawn by hallmark.js (duplicates
  each family's glyph code).

## D-423 — The Ledger keeps a Hallmark as `hall: true`, written at the Ending (Build 346, S-105c)
- `recordCycle` adds `hall: true` when `hallMade(game)` (the world's Hallmark is made at the last Spire); absent = not
  hallmarked. Save 44 is a no-op step (absent reads false), so format-43 records load unchanged. `cleanCycles` keeps
  `hall` only when it is `true`; `leanHalled(records, lean)` (ledger.js; Plain never) feeds the chooser's ✓.
- Reads: the Cycles sheet row's Spire line gains "· ✓ Hallmark"; the chooser card a cyan ✓ after the name (card height
  unchanged at 320 × 568 Large: 99 px either way).
- Rejected: `hall: false` on every entry (bigger saves, a junk value to clean anyway); a separate `records.halls` list
  (a second ledger to keep in step); counting the Hallmark at the moment it is made (a world can be hallmarked and never
  finished; the Ledger records finishes).

## D-424 — S-105d splits in two; "reachable" means every site spent (Design 347)
- Probe: the five gate routes (40 min, as they are) mine one ring and spend only sites seen within DETOUR: at most
  4–6 / 8 bolides, 8–13 / 16 knots, 10–17 / 24 chords. A Hallmark needs a tour layer (nearest unspent site of the
  family, any ring; its place is fair, the map shows it dim since S-105b). d1 builds it report-only + the Guide row;
  d2 sets the smoke gate and closes M34 (D-404 slice size: one tool plus a gate in one PR was too big).
- Reachable = every site spent, well or badly; the bad share is held to the family gates' ≤ 10 %. A bot that shatters
  1 knot in 16 is a skill slip, not an unreachable Hallmark; asking 15 / 16 clean worlds would test the bot's aim.
- Rejected: one PR for d (too big, D-404); widening DETOUR in each gate tool (changes five passing gates); counting
  only clean worlds as reachable (gates the bot's aim, and a 5 % slip per knot fails 16 knots half the time).

## D-425 — the Hallmark tour is a `tour` option on each family gate tool (Build 348, S-105d1)
- `hallrun` imports knot / chord / seep / bolide / seamrun and passes `tour = { setup, over }`: no DETOUR, no "seen",
  any ring, stop when no unspent site is left; a Deep Relay pad (knotrun's `ringStart`, exported) when a site is past
  the Veil. Without `tour` every gate's output is byte-identical (checked, 2 seeds each). A seep's tour spend is its wake
  (no line, no steep: those pay, they do not count). Guide row "Hallmark" (`HALL_CARD`) under Leanings, dim to cycle 1.
- Report (4 seeds × 2 modes, 60 min): every site spent in all 40 worlds; median last spend 1.9–9.9 min (far under 40);
  bad spends: knots 1 / 124, chords 46 / 192 (Wide 31 of 48, Pulse 9, Arc 2, Focus 0, also on the gate route). For d2 the
  tour strikes chords with Focus (the beam is the player's choice; Wide's spill silencing is S-89's own rule).
- Rejected: one shared spend-step module (rewrites five passing gates); copying each step into hallrun (drifts);
  loosening the 10 % bad share for chords (the bound is skill; the bot's beam choice was the slip).

## D-426 — the Hallmark gate: hallrun's verdict in smoke, M34 ✅ v1.28 (Build 350, S-105d2)
- `hallVerdict` per leaning: every site spent on ≥ 15 / 16 worlds, bad share ≤ 10 %, median last spend ≤ `HALL_GATE_MIN`
  40, Surge ÷ Drift of the medians meets 0.9–1.1 (90 % interval, seeds resampled in pairs). Chords struck with Focus
  (D-425). 16 seeds × 2 modes, 160 / 256, ~35 s on 4 cores, prestarted in `gates.cjs`. No `need` cut was needed.
- Result: all PASS; last spend medians 2.0–7.9 min; bad: knots 4 / 508, chords 22 / 768. Watch: Grained's Surge is ~13 %
  slower on every seed (5.5 vs 4.9 min, interval 1.098–1.18, meets the band by 0.002): the Hallmark pays nothing and
  the seam gate's own pay band holds, so no change; a design session may look at Glitches during a cut.
- Rejected: a time bound per leaning (one rule); a looser 0.8–1.25 band like the pay gates (the spec's band holds).

## D-427 — after M34, launch first (owner's brief, session 350; `04-Roadmap-10.md`)
- Order: M34 → the Play Store owner steps (Q-067 + package id unblock S-96f) → M35 Launch prep (colour-blind safe reads,
  a 320 × 568 Large sweep tool, an old-phone frame budget) during the closed test → tester fixes → after launch a
  fourth boss first; cycle depth only on play data. Parked: a new ring / biome, the supporter purchase, share codes.
- Pillar served by M35: intent vs realized state must be readable by every player (a read carried by hue alone is not).
- Rejected: a new ring next (largest risk, players are not yet asking); more cycle depth next (three milestones running);
  accessibility after launch (testers are the first wide device and eyesight sample).

## D-428 — the Large-text sweep measures layout, not looks (Build 351, S-106a)
- `tests/textsweep.cjs`: 13 overlays (title, Settings, Guide, History, Feedback, Cycles, chooser, map, 4 Matrix tabs,
  Ending) at 320 × 568 touch Large, each opened the player's way. Fails on: page or sheet sideways scroll, an element past
  the screen's sides (outside an x-only scroller), text clipped by overflow hidden (no ellipsis), a tappable < 44 px tall
  whose row is too, a close control off screen. A self-test plants one of each. `KNOWN` (empty) may only shrink.
- Found and fixed (CSS, coarse pointer): B-166 Guide ✕ 40 px; B-167 Feedback's details checkbox row 18 px.
- Rejected: pixel diffs (brittle across fonts); Keys sheet (hidden on touch, covered by `keys.cjs`); toasts and the
  tutorial card (HUD layer, covered by `textsize.cjs` / `tutorial.cjs`).

## D-429 — colour-blind reads: shapes for the two gaps, no palette setting (Design 352; corrects D-427)
- D-427 missed `tests/colours.cjs` (S-40: every colour-only pair ΔE ≥ 25 under three CVD simulations, or a proved shape).
  Measured what escapes it: rock vs dense (Hearth edges ΔE 2 under protanopia; no glyph) and minimap ore pings (squares;
  Shard / Prism 18 under deuteranopia). S-106b1 gives dense a mark, S-106b2 gives pings the ore's glyph; S-106c probes
  the old-phone budget before any code.
- Rejected: a CVD palette setting (S-40's rule: a pair that fails gets a shape, not a new colour; one look for all; cached
  sprites bake colours in); recolouring Hearth dense (every ring would need it, and the Kiln / Shoal pairs fail too).
