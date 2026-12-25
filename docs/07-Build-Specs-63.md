# 07 — Build Specs, part 63: old works and road power, ready to build (Design 407)

Continues `07-Build-Specs-60.md` … `-62.md`; where they differ, this part wins (D-487, D-488). One PR each.
**Build order now:** S-118a1 ✅, S-118a2 ✅, S-117b ✅, S-115b, S-116b, S-118b, S-117c, then S-113c.

**Design 407 play-test** (v1.35.347; bots on real terrain, scratch prototypes; screenshots at 1280 × 800 and 390 × 844):
- **Radiance is now worth its ▲:** level 1 (6 ▲) earns itself back in about 12 minutes of mining, level 3 (38 ▲ in all) in 28, level 5
  (113 ▲) in 42, by haul alone (mid build). The first level is quick to pay; the last ones are for a long game.
- **A Geode in the light is not too good.** Three, 32 seeds × 20 min, level 5 against 0: Geode worth a minute the same (Drift 8.4 / 8.4, Surge
  7.3 / 7.0), its share of the bank lower (15 % against 18 %). What it saves is the trips; what earns more is the light round it.
- **The road preview reads at a glance** on both screens, three lines and five outlined cells at once included. The Log at 390 px: 11 rows
  a screen, no rule over two lines. The home ring stays clear of the deposit ring.

## S-118a1 — old works: four halls, one gap each ✅ built (v1.35.349, D-489 for what changed; save 47)
Sizes, posts and tries as in part 62. Prototype on today's code, 24 seeds × both sizes: **all four stand in 48 of 48 worlds** (part 62 had 23 of 24),
≤ 24 ms, 35–38 cells opened a hall, the nearest hall cell 17–26 cells from the Nexus.
- **`src/work.js`, sites as the last step of `siteChain`** (`knot.js`), after `seamSites`, so `framedEach` covers a grown world and `save.js` finds them
  with the same call (`seenWorkSites`, as `seenSeamSites`). `kt.taken` lacks the Anomaly sites (`tk.taken` has them) and seams (test every path cell): add
  both. Opened in `setupWorld` after `makeSeams`, before `stampSpires`. `growSave`: `works`, `workSkip` are `FREE` (indices).
- **The machine isn't hexagons.** The Nexus is nested hexagons, and Bolide, Geode, Spire and Crucible are hexagons on the map and in the
  Log. It is **two triangles facing each other across a gap**, grey and still; awake they meet point to point and turn. Glyph **⋈**, the
  same mark on both maps once a cell of the hall is seen. Log row, 18th: "Old work", ring Veil and Deep: "A broken light road: set a Beacon in its gap
  to wake it. Pays 20–30 ◆ and 6–12 ▲."
- **Nodes** (`road.js`): Beacons + each work's posts + its machine, each `{ i, x, y, r, work }`. `build` loops over nodes; `chain` and `powered` keep cell keys.
  - Nothing can be placed on a post's or the machine's cell (`placeRefusal` → 'blocked'): two nodes on one cell would share a key.
  - A link between two nodes of one work never sets `told`, `join` or plays the join cue; one with a Beacon at an end does.
  - `drawRoadMarks` draws a work's own links only once both ends are explored. `BEACON_MAX`, the "20 laid" rule and B's pick-up count Beacons only.
- **The preview is what teaches it** (S-117d came after part 62): its ends become nodes, a work's only if explored. So with a Beacon carried, standing
  in the gap shows two bright lines, one to each side. No Beacon carried: the two posts beside the gap stay lit, the lane between them dark. No words (D-483).
- **Awake** = the machine and the outermost post are in one chain, however joined. Checked on a road rebuild, never per frame. It pays once as kept
  pickups at the machine (as `seam.js` `spend`), plays a chime, toasts once at the bottom edge: "The old work wakes: 20 ◆ and 6 ▲".
- Save: `works: [i]` awake, `workSkip`. An awake work keeps its missing post lit by itself, so its Beacon may be taken back.
- Checks (`works.cjs`): part 61's, with other families' sites unchanged on 24 seeds, plus: a post refuses a Beacon; the first join of the first player Beacon still
  toasts; an unseen post gets no preview line; a hall in a grown world stands where its 160 world had it; page hidden or death on the waking frame pays once.
  `log.cjs`: 18 rows. New Game stays inside its time check. Fails on the old code. Screenshot asleep, in the gap, awake.

## S-118a2 — an awake work powers a road; its pay gated ✅ built (v1.35.351, D-491)
- Awake machines are sources in `roadGraph` beside the ring: their lane and any road joined to them are lit and fast. Waking marks the road dirty.
- **`tools/workrun.mjs`** from the prototype (runBot route 'hook', 12 seeds, both modes, mid build judged, start build printed): mine 4 min, bank, go to the nearest work, lay the
  Beacons, dig the rockfall. **Cost = four times the way out** (find it, home for Beacons, back, home again) × the rate mined before, + the
  Beacons at 6 worth each. Gate: pay ÷ cost 0.8–1.4 per ring, Surge ÷ Drift 0.9–1.1. All 96 prototype runs reached the gap, no deaths:

| Way out, minutes (mean) | Veil | Deep | pay ÷ cost, Veil | Deep |
| --- | --- | --- | --- | --- |
| start build | 0.15 | 0.36 | 1.13 | 0.85 |
| mid build | 0.11 | 0.24 | 1.26 | 1.03 |

  So the spec's pay stands: 20 ◆ + 6 ▲ and 30 ◆ + 12 ▲.

## S-117b — a road carries power ✅ built (v1.35.352, D-492)
Powered = within `POWER_R` 4 cells of any lit node (a Beacon, or a post of a lit work); distance only, a Geode is meant to sit in rock. The tie line is thin
and still. No words at the thing.
- **Geode:** its clock runs × 1.5 (`s.t += dt × 1.5`; `geodeWork`'s `left` ÷ 1.5), not a shorter `growS`, so losing power keeps what has grown.
- **Relay:** banks from 4 cells, and its dashed ring is drawn at the reach it has now. `relayAt` splits: `bankRelayAt` for `atDeposit`, `relayAt` (2 cells) for B and
  `liftKind`. A 60-cell haul with one at 50: 1.54 → 1.28 s.
- **Ward:** every 0.5 s: `biomefoe --biome=kiln --wards=2` 0.86 / 0.98, Shoal 0.86 / 0.89, all under 1.00. **Heat Sink:** 7 cells, ring and cooling alike.
- **Gate:** `geoderun --powered`, a second line beside the old one, which stays as it is (share ≤ 20 %). Three powered Geodes, all from
  minute 0, measured: 11.3 worth/min Drift, 9.8 Surge; pay back 9.9 min; share 23.9 / 19.5 %; the whole bank × 1.08 / × 1.05. Bounds for
  the powered line: whole bank ≤ 1.15 × unpowered on the same seeds, share ≤ 25 %, Drift ÷ Surge 0.8–1.25 (D-488).
- One slice. If it runs long, ship Geode + Relay with their tie lines first, Ward + Heat Sink next.
