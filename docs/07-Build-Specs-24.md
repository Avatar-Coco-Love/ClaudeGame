# 07 — Build Specs, part 24: M20 the Weave, the beam lays rock (D-237)

Picked in Design 193. M17–M19 taught hunters to follow, flank and read the beam; the counters they point at (a 1-wide
tunnel pins a Feint, a cut route starves a field) are shapes in the rock, and the only verb that shapes rock removes
it. The Weave is the reverse verb: a beam mode that lays short-lived rock. Same rules in Drift and Surge (D-152's one
face): Drift seals a thief's route to its cargo, Surge builds a kill-choke. It spends carried Shards, a late sink.
One slice per PR (D-063), each usable end to end (D-139). M20 → v1.15 on the last slice.

## S-79a — Weave: Research, the beam mode, the woven cell (both modes)
- **Research** `weave` ● 45: "Lay short-lived rock: seal a route, pin a hunter". Adds 'weave' to the beam-mode cycle
  (⟂ / key) after the others the player owns. Nothing else in any layer lays rock (D-237's layer check).
- **The lay (intent vs realized):** while firing in Weave, the intent cell is the open cell just before the ray's first
  hit (or the ray's end cell at full range). Every `WEAVE_LAY_S` 0.25 s it is realized as `T.WOVEN` only if: open floor,
  no body overlaps it (core, Echo, hunter, Glitch, creature, pickup), outside `NEXUS_RADIUS` + 1 cell, not a vault / Spire /
  lock / boss cell, and the cargo holds `WEAVE_COST` 1 ◆ (paid from carried Shards, never the bank). Refused: no cell, a
  soft tick, the reason as a hint once per hold (D-235 HUD rules: no new button).
- **The woven cell:** solid to bodies, the beam and light (like rock); 1 beam hit breaks it; yields nothing (no farm);
  lives `WEAVE_LIFE_S` 45 s, blinks the last 5 s (kept with reduced motion: slower, not off, D-227's rule), then opens.
  At most `WEAVE_MAX` 24 live; a 25th retires the oldest. **Unsaved:** a save stores the world without them (they read
  as open), so no format bump. Placing and opening both bump `world.breaks` and repaint the chunk, so the flow field,
  the Echo and the minimap see it at once.
- **Look:** a cyan lattice outline (two diagonals in a square edge) in a hue that passes `colours.cjs`; no fill.
- Smoke (`weave.cjs`, node + one browser check): lays only on open floor, never on a body or in the Nexus ring; pays
  1 ◆ from cargo, none from the bank, refuses at 0 ◆ carried; 1 hit breaks it, 0 loot; opens at 45 s; the 25th retires
  the oldest; a save + load has no woven cell; `world.breaks` moves on lay and open; Drift = Surge. Browser: one
  screenshot of a woven wall, viewed. Tests must fail on the old code.
- Rejected: permanent rock (a sealed fortress makes both modes trivial), a Crafting item (one cell per craft is a
  chore; a beam mode is aim, the skill M19 asks for), paying from the bank (no risk while carrying), a Nexus fill.

## S-79b — Hunters meet the Weave
- The Feint's read (S-78a) already treats a woven side as closed: a woven channel pins it. Check, do not change.
- A hunter or Pincer whose field path is cut re-routes on the next build (`world.breaks`); one walled in gives up by
  its usual rule (D-017's stuck fade covers Glitches). A woven cell blocks a Decoy's sight like rock (the existing
  "no rock between" rule): a hunter walled off from a Decoy is not lured by it.
- Smoke (`weave.cjs`): a Feint in a 3-wide hall walled to 1-wide by two woven cells does not dash and dies to the beam;
  a Tracer's next step changes after a woven cell lands on its path; a Glitch walled in fades on its stuck timer.

## S-79c — `huntrun --weave`: the measure, shipped as a report
- A bot rule, no new skill: the first time each hunter is ≤ 8 cells and the bot stands in a tunnel, it weaves the
  cell behind it once (2 ◆). Rows per ring and mode: cells laid, ◆ spent, hunter cost with / without the Weave.
- Bounds: the Weave saves hunter cost in both modes; saving Drift / Surge in 0.8–1.25 (D-158); pooled cost with the
  Weave > 0 (hunters still matter). Read at 16 seeds (D-236). Out of bounds: tune `WEAVE_LIFE_S` 30–60 or `WEAVE_COST`.

## S-79d — Gate in smoke (M20 done → v1.15)
- S-79c's bounds join `gates.cjs` on the hunter gate's run (no second run). `VERSION` minor → 1.15, `04` M20 ✅, `02`.
- Cut (D-237): woven Glitch walls in Drift-only puzzles, an Echo that weaves, Weave upgrades, more than one woven kind.
