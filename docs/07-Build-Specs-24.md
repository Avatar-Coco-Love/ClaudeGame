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

## S-79b — Hunters meet the Weave (revised Design 197, D-241)
- **Sealed = waits, not gone (B-120).** Today a woven cell that cuts a hunter's only path makes its field value −1 and
  it fades at once (0.6 s): 1 ◆ erases any hunter. New rule: `flow.js` keeps the field as is (woven = solid, so a real
  detour is still taken) and, while woven cells live, builds a second field with woven cells open. A hunter off the
  first field but on the second is *sealed*: it steps down the second field (presses on the wall), its stall clock does
  not run, and it goes on when the cell opens or is broken. Off both fields: the usual fade. Pincer flank: same rule.
  Glitches keep D-017's stuck fade (Q-038).
- **Aim first (B-121).** A lay waits until the core faces within `WEAVE_AIM_DEG` 15° of the aim (the lay clock holds),
  so a touch press that aims and fires together never lays on the old heading.
- Checks, no change: a Feint reads woven sides as closed (`w.solid`), so a woven channel pins it; a Decoy behind a
  woven cell is unseen (`raycast`).
- Smoke (`weave.cjs`): a Tracer sealed in a dug tunnel is still live after 10 s and touches the core within 2 s of the
  cell opening (fails today: it fades); with an open detour ≤ 6 cells it takes the detour (never sealed); a first-frame
  press 150° off the facing lays nothing until turned, then on the aim line; a Feint in a 3-wide hall walled to 1-wide
  does not dash and dies to the beam. Drift = Surge.

## S-79c — `huntrun --weave`: the measure, shipped as a report
- A bot rule, no new skill: the first time each hunter is in sight and ≤ 8 cells, the bot weaves along the line to it
  (≤ 2 ◆; "behind it" missed: dug tunnels meet caves, Design 197). Rows per ring and mode: cells laid, ◆ spent, hunter cost with / without the Weave.
- Bounds: the Weave saves hunter cost in both modes; saving Drift / Surge in 0.8–1.25 (D-158); pooled cost with the
  Weave > 0 (hunters still matter); sealed hunters that later reach the core > 0 (a delay, not a delete). Read at 16 seeds (D-236). Out of bounds: tune `WEAVE_LIFE_S` 30–60 or `WEAVE_COST`.

## S-79d1 — Kiln Surge probe: why the Weave costs there (Design 202, D-246)
- `huntrun --weave --why` (tool only): per hunter contact in the plain and the Weave runs, the kind, the seconds since it
  was last `sealed` (or never), hunters that touched in the 2 s before, hull taken, and the bot's state (mining, fighting,
  retreating; beam heat). Rows per ring and mode: hull per contact, stacked share (≥ 2 in 2 s), after-a-seal share, trips.
- Read Kiln + Shoal Surge at 16 seeds. Rule in or out first: arrivals stacked when a cell opens (a whole Pincer pair at
  once), the sealed branch resetting `e.best` / `e.stall` each frame (after release it gives up later than it would
  have), the flank's A* skipped while sealed. A bug (code against its spec): B-xxx, fixed here with a check that fails on
  the old code, then re-read the bounds. A rule: the numbers go to Q-052 for Design 207; no tuning in this slice.
- Smoke (`weave.cjs`): `--why` prints its rows (1 seed, 2 min, as S-79c's check).

## S-79d2 — Gate in smoke (M20 done → v1.15)
- S-79c's bounds join `gates.cjs` on the hunter gate's run (no second run). `VERSION` minor → 1.15, `04` M20 ✅, `02`.
- Cut (D-237): woven Glitch walls in Drift-only puzzles, an Echo that weaves, Weave upgrades, more than one woven kind.
