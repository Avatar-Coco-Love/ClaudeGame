# 07 — Build Specs, part 64: the last four of the players' list, ready to build (Design 412)

Continues `07-Build-Specs-60.md` … `-63.md`; where they differ, this part wins (D-493…496). One PR each.
**Build order:** S-115b ✅, S-116b ✅, S-118b ✅, S-117c, then S-113c (`07-Build-Specs-59.md`).

**Design 412 play-test** (v1.35.352; an outpost of five things on an awake old work, 1280 × 800 and 390 × 844; scratch probes):
- **The tie lines read at once** on both screens: thinner than the road, the bead shows which end is fed. The map too.
- **The reach rings don't.** Relay, Heat Sink and Ward rings are all thin pale dashes (alpha 0.14–0.22); three cross in one court and on a phone none
  can be followed. The Relay's wider reach, the thing power gives it, is the one you can't see. Fixed in S-115b.
- **First meetings:** a miner that buys (12 seeds × both modes, ≤ 25 min) meets 5–6 of the 12 silent kinds, the first after 2.5 min (Drift) / 4.4 (Surge), then
  one per 1.8 min. A third are out of the light again by the time a hold ends, and all but 4 of 132 were met again: part 62's rule is needed and works.
- **Asks:** by minute 5 it has seen 3–4 undone sites, by 10 six, by 20 eleven to thirteen, of 5–6 kinds; the nearest stays ~28 cells out.

## S-115b ✅ — the first meeting (D-497)
Parts 60 and 62 stand (12 texts, first met only, 12 s apart, holds, "said later"), with these changes:
- **`scanLog` returns the ids newly met** (`[]` when only `done` rose, and a second value for "changed"); `LogBook.tick` hands them to a new `src/hail.js` with a
  queue, a clock and the in-memory "still to say" set. `near` records the last cell it said yes to: that is where the ring pulse goes.
- **It goes through `toast(…, 3200, KEEP)`,** never the hint slot. Every text measured: ≤ 46 characters, one line at 390 px, ≤ 2 lines at Large on 320 × 568, 390 and
  568 × 320. The Old work's text: "⋈ Old work: set a Beacon in the gap".
- **First done:** "Log: Knot done (4 / 18)", the Feat toast's own shape, after the site's pay toast. The count is `logCounts().of`, never a number in the text.
- **`BEAM_NOTE` rows set null:** Chord, Seam, Vault wall, **Vault cache** and Boss plate. Boss core, Spire shell and the Knot's and Temper's own hints stay (they
  answer a wrong cut, later).
- **Rings speak only when they matter** (with this PR, one small function each; D-493): **Relay**: alpha 0.5 while the core carries cargo and is ≤ 3 cells
  outside or anywhere inside it, else none. **Heat Sink**: 0.35 while the core is inside and its heat is above 0. **Ward**: 0.35 while a Ward is what B would place.
 
- Checks (`hail.cjs`): part 60's, plus: met while a Glitch is near and then left: not said, said at the next meeting; nothing said in the tutorial, at the one
  fill or for a world already met; done twice: one toast. `power.cjs`: the Relay's ring at 4 cells with cargo, none without. `beamnote.cjs`: no null row speaks.

## S-116b ✅ (D-499) — the Nexus asks (save format 48: `ask`)
- Line and button as in part 60: "**The Nexus asks:** ✸ free a Knot, 41 cells NE. Pays 2 ▲ more." It takes two lines at 390 px and pushes no row off the sheet.
- **Families:** Chord, Seep, Bolide, Knot, Seam, Vault (plain), Temper and **Old work** (built since). "Seen" is the map mark's own test, so an asked site always
  has a mark. Order: kinds the Log has not done, then nearest to the Nexus. "Another" steps through that order.
- **Pay 2 ▲ in the Veil, 4 ▲ beyond** (was 4 / 8, D-494): the trip there and back costs 6–11 ◆-worth of mining (measured, minutes 5–20), and the site already
  pays for itself; 4 ▲ (12 worth) on top would beat mining outright. All 20 Veil sites: 40 ▲ in a world.
- **Paid at once into the bank,** with S-116a's streak home and "The Nexus is pleased: 2 ▲": no "at the next bank", so nothing pending is saved.
- **It picks only when the Nexus tab opens** (`askNext(game)`), so a bot never has an ask and no older gate moves.
- **The hint slot says it for 8 s after leaving the ring with a new ask, then gives way** (D-494): there is always an ask after minute 5, and it would
  hide "Relight five dormant Spires" for good.
- Done / spoiled is read once a frame at most in `game.update` from the site's state, before the save of that event, so pay and state are saved together.
  Loaded with its site already done: cleared, unpaid. `growSave`: `ask` is `FREE` (an index); a World code or New Cycle starts with none.
- Checks (`ask.cjs`): part 60's, plus: an asked site has a mark; the goal line is back after 8 s; save 47 loads with none; reload on the paying frame pays once.

## S-118b — the Wanderer ✅ built (v1.37.357, D-500 for what changed)
Part 61's rule, with a path prototype (24 seeds × 6 distances, 12–110 cells out, all families on):
- **The whole path is worked out as it enters** (45 s at 1.5 cells/s = 67 cells; ≤ 24 headings, 1–3 needed, a few ms), so it can't go wrong halfway: it aims to pass 4 cells
  from the core, then curves; a fan of headings looks 9 cells ahead. Kept clear by 2 cells: every site's cells, vaults, Spires, lairs, the Nexus ring + 3,
  bedrock, a Geode and its slots, set rock. **144 of 144 paths touch none of them.** No clean path: this visit is skipped.
- **It comes to you:** a heading counts only if it passes within 6 cells (best of 24). A core that stands still is in its company after 5.9 s, for 4–8 s; the other
  ~14 s mean following it down the tunnel, which is open, so the start build can.
- **The tunnel:** ~150 cells, half of them open already, 60–86 cut. Ore stays standing (6–13 %): Beacons 8 apart down it join in 5–6 of 8 places, and
  what stops the others is ore, which the road preview (S-117d) outlines and pays to mine. So ore stays; no special rule.
- Cells go through `world.destroy` without `onCellBroken`: no yield, not mined, no Rift or Seep count. It is drawn over the darkness with a light of its own (2.5 cells).
- **Pay, first try:** Hearth 24 ◆ · Veil 18 ◆ + 4 ▲ · Deep 15 ◆ + 6 ▲ · Shoal and Kiln the Deep's + 1 of the ring's ore. About 35 s of attention at the ~50 worth/min measured
  here = 30; part 61's "a minute of mining" would overpay. **Gate** `tools/wanderrun.mjs` (follow against mine on, same seeds): visit's worth ÷ mined
  worth 0.9–1.2, Surge ÷ Drift 0.9–1.1.
- Checks: part 61's, plus: a path planned through a Beacon leaves it standing; no visit in the tutorial; it waits while a Nexus sheet is open.

## S-117c — set rock (closes M44; save format 49: `set`)
- **A cell type of its own, `T.SET`,** not a woven cell without a clock (D-496): hunters wait, with no stall clock, behind *woven* cells because those will open
  (`flow.js` `f.w`, `hunter.js` `sealed`). Behind a wall that never opens they would wait for ever: no more hunters in Surge. Against
  `T.SET` they path round or give up.
- **Set where allowed, else woven as today,** with no new refusal: ≤ 4 cells from a lit road node (`road.js` `R.lit`, an old work's posts and machine too), more than
  12 from a Spire or lair, on no link's line, below `SET_MAX` 160. The steady lattice says which it became. On a link's line it is an ordinary 45 s Weave: a gate in your road.
- **B-187, fixed with it:** `weaveRefusal` doesn't know an old work's posts or machine (`workCell`), so rock can be woven over them today.
- Places that name `T.WOVEN` and need `T.SET` beside it: `beamnote`, `config` MATERIAL, `facets`, `game` `onCellBroken`, `hud` (map colour), `knot` `solid`, `knotview` `open`,
  `terrain` × 2, `world` `destroy` (`broken` stays 0). **Not** `flow.js`, and not `anti.js` (lairs are out of range). The Burrower's `DIG` lacks it, so a set wall stops one.
- Drawn into the terrain chunk, not per frame: 160 lattices cost nothing. Weave needs 45 ●, so this is the long game's building; roads and Geodes are the early one's.
- Save: `set: [cells]` after the broken cells; `growSave` `SHIFTED`. Checks: part 61's, plus: a set box round the core for 90 s in Surge: hunters give up and new ones
  come (fails with a woven wall); a woven cell on a post is refused; a full 160 lays a woven one.
