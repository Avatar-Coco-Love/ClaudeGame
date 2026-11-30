# 09 — Implementation Log, part 29

Continues `09-Implementation-Log-28.md` (near the 8 KB cap). Newest last.

## Session 209 — Owner chat: Q-054 picked (D + E), S-83 HUD card built (v1.14.150, D-255)
- Owner: "a combination of D & E; card with ring gauges, shows on change, with a setting to always show". Owner
  feedback is the task (as in 207), so Audit 209 moves to the next session (210).
- `src/hudcard.js` (new): rings via a conic gradient at `--p` %, the quiet timer, pins, "+n" badges; `main.js` calls
  it every frame (the fade is timed). Kept ids `#cargo-fill`, `#integrity-row`, `.top-left`, `.bank` for the layout tests.
  Settings → Always show HUD (`hudAlways`, settings only, no save change).
- Tried "+n" inline (E's look): 5 kinds with 4 digits made the card 369 px at 568×320, under ◎ ⟂ ◇ ❖ ♪. As chips:
  one per line in portrait (198 px tall, under ◇ ❖). Badges above the numbers take no width (D-255).
- Phones: rings + chips side by side under the bank failed smoke (791/808): the card ran into the landscape toast band
  and the portrait ◇ ❖ row (Large). Now one column, 34 px rings with labels beside them (not scaled by Large), 4 px
  gaps: B-089's worst case (5 kinds, rising, Echo + 3 buffs) ends at 145 vs the toast at 148. Tabular digits on the
  bank cost 1 px into the minimap at 320 (removed). `touch.cjs` B-035 now checks the gauge labels; B-089 prints sizes.
- `hudcard.cjs` (4 checks) proven against the old HUD: no `window.__lumen.hudCard`, no `#hud-card` → all fail.
- The tenth Settings row scrolled the sheet at 320×568 (550 > 534): rows are 46 px under 600 px tall (501 now).
- Screenshots viewed: 568×320 (five kinds, "+120" each, Hull ring, Mine chip), 1280×800 shown (D) and quiet (gone).
## Session 210 — Owner chat: Faceted rock switch (v1.14.151, D-256, S-84)
- Owner asked for an on/off option for the S-80 facets: the task again (Audit moves to 211). `settings.facets`,
  `renderer.setFacets` / `facetsOn()`; `setQuality` now clears chunks only when `facetsOn()` changes.
- The eleventh row scrolled the sheet at 320×568 (552 px content in 536); no subtitle + 44 px rows: 531 / 531.
- 568×320 touch: Settings' ninth row went below the sheet (2 columns, 5 rows); landscape rows 50 → 44 px: all fit.
- B-128: `S-80 facets ≤ 3 ms` fails in this container on v1.14.150 too (3.2–3.5 ms vs off 0.9–1.3): fills ~1.4 ms,
  strokes ~0.6 ms of the facet cost, triangle maths ~0. Not loosened (hard rule); owner: merge, recalibrate later (D-256).
- `facets.cjs`: the switch saves, survives a reload, paints facets-off pixels at High, on again paints facets (fails
  on v1.14.150: no switch).
- Screenshot viewed: Settings at 320×568, all eleven rows, no scroll.
## Session 211 — Build: S-79d1b2 read, retune held back (v1.14.152, D-257)
- Hunter-only B-123 fix (`rayT`: a hunter t ∈ [−NOSE, 0) is hit at the nose) + its `beam.cjs` check: passed on the
  fix, failed on main (all four zero). Kept out with the retune.
- 32-seed Deep Surge reads (each ~35 s): base −0.4; hp × 1.5 2.1 ± 2.7; + Tracer 12 3.4 ± 2.6; + Pincer 12 3.7 ± 2.6;
  alone Tracer 12 0.9, Pincer 12 0.2. Main 0.6 ± 2.0. None ≥ 4 %: per spec, the tool line ships alone.
- At 32 seeds the base (tier 3, Pincer 9) reach line reads 74 % of 47 (< 80, FAIL); main's 8-seed smoke reach passes.
  Not a gate here, but Design 212 should read reach at 32 seeds too.
- `huntrun` cost rows: `± se (sd a seed)` via `tools/huntstat.mjs`; `tracer.cjs` asserts it (known input + row shape).
## Session 212 — Design: Q-053 closed, S-79d1b3 specced (v1.14.153, D-258)
- Rebuilt Build 211's stack locally (fix + tier 3 + hp × 1.5 + Tracer 12 + Pincer 12; not committed). Deep 32 seeds:
  Drift 3.8 → 11.3 %, Surge 3.7 ± 2.6; Deep Surge 64 seeds 4.4 ± 1.8. Full 16-seed run: Drift ceiling FAIL (Shoal 23,
  Kiln 40), Decoy band 0.787 FAIL, Drift Feint FAIL; reach ok (93 %).
- Same with hp × 1.5 in Surge only: Drift back in bounds, but Kiln Surge 17 → 38 %, pooled Drift / Surge 0.485 FAIL.
- Main, full 16-seed run: all four gates PASS; Deep Surge 0.4 ± 3.3 %. Main Deep 32 seeds: Surge 0.6 ± 2.0, reach 79 %
  of 117 (< 80, FAIL at 32; Q-055). `--why` Deep Surge 8 seeds: 47 contacts, 614 hull, owed 7 s a run (15 s trip).
- Play-test (Playwright, 1280×800, Surge, Deep, max build, idle): a Tracer parked on the core (d 1 px), hidden under
  it, took hull 280 → 210 in 9 s; Focus can't touch it (B-123 as a player meets it). Screenshot viewed.
- Decision D-258: the Deep Surge face is ~0 by geometry; floor → "> −2 SE" + a pooled 2 SE power check; S-79d1b3.
## Session 213 — Build: S-79d1b3, B-123 fixed for hunters (v1.14.154, D-259)
- `beam.js` `rayT` (hunter-only, t0 ∈ [−NOSE, 0) → 0), `HUNTER_TIER_MAX` 3, `PINCER_DMG` 9. `beam.cjs` B-123 check: Focus
  0.027 / Pulse 2.16 at 1 and 6 px, 0 at −14 px and for a Glitch; on main all zero (FAIL). Screenshot viewed: a Tracer
  4 px under the core, Focus ends at the nose with hit sparks, `beam.enemy` set.
- huntrun floor "> −2 SE" (worst face named) + power (all three rings, per-seed pooled SE). Main, 16 seeds: power ok
  (Drift 11.5 vs 5.3, Surge 12.7 vs 3.8), so it gates. `tracer.cjs`: fixed-input floor / power check; regexes follow.
- Gates (D-253 list): full 16-seed run band 0.955, floor (worst Deep Surge 0.5 % vs −4.7 %), ceiling, power (Drift 10.1
  vs 4.9, Surge 10.5 vs 4.6), Decoy 1.054, Feint ok; Deep 8 seeds Surge −2.5 % (−2 SE −4.6 %) floor ok, reach ok;
  `eventrun --call`, `biomefoe` ×3, `echobot --orders`, Deep 16, `--why`, `--seed`, `bossrun` ×2: in smoke (below).
- Q-055 read: Deep reach at 32 seeds, this build 82 % of 110 (ok), main 79 % of 117. Deep Surge 32 seeds −0.4 ± 1.4 %.
- Smoke 811/812 twice: only B-128 (`S-80 facets ≤ 3 ms`, 3.2–3.3 ms; alone 3.4 / 3.6) is red, as on main here. D-256 made
  session 210 the only exception, so this PR waits unmerged for Audit 214's B-128 fix (or the owner's call).
- B-128 fixed (owner: fix, then merge; D-260): the `≤ 3 ms` chunk cap became a mining-frame ratio vs facets off in the same
  run, ≤ 1.6× (reads 1.39–1.46, also under load; facets painted twice: 2.05× FAIL, reverted). Chunk ms logged only.

## Session 214 — Audit: B-129 HUD "+n" vs a spend, reach gate at 32 seeds, 09 + 05 archive (v1.14.155, D-261)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `hudcard.js`, the S-84 facets switch
  (`facetsOn`, `setFacets`, quality changes), `huntstat.mjs` `floorCheck` / `powerCheck` and huntrun's pooled line, `rayT`.
  No open debt carried twice (D-144).
- **B-129** (fixed): the "+n" base was the bank before the run's first change, so a spend inside the run (craft, Lens,
  a buy while a deposit streams or a Relay banks) cut or hid the gain. A drop now lowers the base by the drop. New
  `hudcard.cjs` step (+6, −50, +4 → "+10") reads "" on v1.14.154, passes after.
- Q-055 read: main Deep 32 seeds, reach 82 % of 110 (ok), all Tracers 80 % of 178, ghost 38 %; Deep Surge −0.4 %
  (−2 SE −2.8 %, floor ok). Closed (D-261): smoke's reach run is the 32-seed one (+40 s on the gate side).
- Checked, no bug: facets on / off repaints once (Low never facets); the floor / power helpers match D-258 / D-259.
  D-250…D-260 match the code. Archived 09 sessions 200–203 and 05 v1.13.131–v1.14.140 word for word (`archive/`).
- Workflow review: Q-055 waited 3 sessions for a 53 s run. Too little: running the cheap read when a question names
  one; too much: none seen. Noted, no rule yet (first case).

Continued in `09-Implementation-Log-30.md`.
