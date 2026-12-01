# 07 — Build Specs, part 30: M22 the Geode (Design 231, D-280; refined Design 232, D-281)

Continues `07-Build-Specs-29.md` (M21 built). Build order: S-88a → S-88b → S-88c. One PR each (D-063), each usable end
to end (D-139). Numbers in `config.js`, never inline. Logic in a new `geode.js` (`game.js` 563 / `render.js` 573 lines:
no growth there beyond a call and a draw hook; a file past 600 splits in that PR).

**Why (D-280):** ore is finite in Drift and near home in both modes; the only renewable income is Glitch kills
(Surge), Gel beads (Deep) and Lens rifts (a ▲ sink). Q-007's open part ("late game, when ore near the Nexus runs
out") is the gap. The Geode lets a player grow ore in rock they choose: one rule in both modes (D-152), a loop that
closes (craft → place → wait → mine → bank), and the world is the toy (you carve the alcove it grows into).

## S-88a — The Geode: craft, place, grow, mine, save
- **Craft** (Nexus → Craft tab, a row after the Decoy): `GEODE_COST = { lumen: 2, prism: 4, shard: 20 }` (worth 40;
  ● keeps it past the first Deep trip; D-281 why), `GEODE_STOCK` 2 carried, `GEODE_MAX` 3 placed. `canCraft` rule as
  the others: no stock that has nowhere to go. Glyph `⬢` in `PLACE_GLYPH` (not `◇`: beside the Decoy's `◈` it misreads
  at 320 px, D-281). No `GEODE_RGB`: a Geode is drawn in the edge colour of the ore it grows (`MATERIAL[kind].edge`,
  Crystal cyan / Prism magenta), told from the Relay / Decoy by shape (a filled hexagon; `colours.cjs` lists the pair
  as shape-distinct, D-281: no bright colour clears 25 ΔE from every placed item).
- **Place** (B / ✦, `placeKind` / `placeRefusal` as the Ward): open floor, outside the Nexus disc, ≥ `GEODE_GAP` 4
  cells from another Geode, Hearth / Veil / Deep only. Refusals with hints: 'nexus', 'gap', 'ring' ("Geodes grow in
  the Hearth, Veil and Deep" — Shoal / Kiln ore stays finite, Q-028), 'gel' (a gel cell: the pocket is the Ripple's).
  B within `GEODE_PICK_R` 1.5 cells picks it up (full refund to stock); its grown cells stay.
- **Grow:** each placed Geode keeps `t` (s of play, not wall time; paused while the page is hidden as every timer).
  Every `growS(kind)` s it turns one of its 8 neighbour cells that is solid `T.ROCK` (not DENSE, ore, shell,
  woven, gel, bedrock) into its ring's ore: `T.CRYSTAL` in the Hearth / Veil, `T.PRISM` in the Deep. `growS(kind)` =
  the cell's mean worth (`MATERIAL` yield mean × `ORE_WORTH`) / `GEODE_RATE` 3 worth / min: Crystal 40 s, Prism 90 s,
  so every ring pays the same. The pick is a fresh `seededStream(seed, 'geode:' + cell + ':' + n)` per growth (not a
  `game.rng` stream: its state is unsaved, D-025), so a reload grows the same cells. A Geode with
  no ROCK neighbour holds its clock at 0 (nothing banks up). At most `GEODE_HOLD` 8 grown cells standing per Geode,
  i.e. every neighbour. **Mining a grown cell re-crusts it**: it yields as its ore, then turns back into the `T.ROCK`
  it was (its `broken` bit stays clear, no new rock, D-281), which frees the slot to grow again; beaming that ROCK
  breaks it as usual (a slot lost, the player's choice). Else a Geode grows ≤ 8 cells ever (< its cost). A grown cell is ordinary ore (beam, Arc, Scanner, Echo Mine all
  treat it as the generated kind). Drift = Surge: no foe targets or drains a Geode (Q-058 settled no, D-281).
- **Look:** the Geode glyph pulses once per growth; a growth puts a short `PLACE_BURST` ring on the new cell. No
  sound in this slice (S-88b).
- **Save:** `SAVE_FORMAT` + 1, `craft.geode` stock and `geodes: [{ i, t, n, grown: [cell] }]` (`grown` = standing
  grown cells, `n` growth count for the seed). Load: generate → `broken` bits → set each `grown` cell to its ore (it is
  ROCK, never broken: a malformed one that is not ROCK is dropped, B-037). Upgrade step: `geodes: []`,
  `craft.geode: 0`. Old save smoke check by `SAVE_FORMAT`, never a number (D-221).
- **Tests (`geode.cjs`, in smoke):** craft cost and caps; each refusal; growth only into ROCK, ring kind right,
  same cells after save + load at the edge (a Geode at `GEODE_HOLD`, one at t = `growS` − 1 frame, D-277);
  Crystal / Prism periods from `GEODE_RATE`; a mined grown cell yields, is ROCK again, unbroken, and regrows; no growth while hidden; pickup refunds; old save loads with none.
  Browser: one 390×844 frame of a Geode with 3 grown cells, viewed. Each fails on today's code.

## S-88b — Readable from afar: map, legend, Guide, the growth cue
- Minimap and map view: a Geode mark (a filled hexagon r 3 in its ore's colour; the Spire's is outlined), brighter when it holds ≥ 1 grown cell; `maplegend.js`
  row "Geode" only when one is placed (as the other kinds drawn).
- Guide (`guide.js`): a Geode card in the Craft group, dim until the first ● is banked.
- HUD toast on the first growth of each Geode after a deposit ("Geode grew ◆" / "▲"), at most one a minute.
- Growth chime: a soft two-note tone; `tests/audio.cjs` row with peak / RMS under the pickup ceiling (D-037: the
  owner only picks between options). Not continuous, so no level-over-time check.
- Tests: legend row present iff a Geode is placed; map mark colour; Guide card dim / lit; toast rate limit; audio row.

## S-88c — The Geode gate: it pays, but never replaces mining; M22 closes → v1.17
- **Tool `tools/geoderun.mjs`** (runBot route `hook`, as `gelrun`): mid build, 3 Geodes placed in the first 3 dead-end
  ROCK alcoves ≥ 20 cells from the Nexus in the Veil and Deep; the bot mines as `surgebot mine` and detours to a
  Geode holding ≥ 4 grown cells; it mines a grown cell only (never the re-crusted ROCK). 32 seeds × 20 min × both modes. Prints Geode worth / min (`ORE_WORTH`), share of
  all banked worth, minutes until a Geode's grown worth (not banked: the detour rule must not set it) reaches
  `GEODE_COST` (● at `ORE_WORTH.lumen`), deaths on Geode detours.
- **Gate:** Drift / Surge Geode worth ratio 0.8–1.25 with its 90 % interval meeting it (`bandInterval`); Geode share
  ≤ 20 % of banked worth (a supplement, not a farm); pay back ≤ 15 min in both modes. Expected (D-281): mid miner 42 / 45 worth / min, 3 Geodes 9 → share 17–18 %,
  pay back 13.3 min (stalls on full Geodes add to it). Knob: `GEODE_RATE` (2.7–3.4: below, pay back > 15; above, share > 20 %);
  a gate no knob meets ships as a report and Design takes it (D-258). Smoke reads it on a spare core (`gates.cjs`).
- Records: Q-007 settles (renewable near-home income in both modes) or stays open with the numbers. M22 ✅ → v1.17.

## Cut (D-280)
Geodes in the Shoal / Kiln (biome ore stays finite, Q-028), Geode upgrades, growth into DENSE or open floor
(D-237: no new rock), a Geode that grows ●, foes that drain it, more than `GEODE_MAX`, a growth that needs light.
