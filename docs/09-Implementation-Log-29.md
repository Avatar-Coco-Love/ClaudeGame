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
