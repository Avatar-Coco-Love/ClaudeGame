# 06 — Decisions, part 72

Continues `06-Decisions-71.md` (part 71 at 6.8 KB after D-479). Same rules: supersede, never silently edit.

## D-480 — Design 402: a Log rule is two lines on a phone
- **≤ 90 characters, ≤ 2 lines at 390 px, ≤ 3 at 320, ≤ 4 at 320 Large** (`log.cjs`). Twelve rules shortened now; what to do, what spoils it and the
  pay are all still there. Supersedes D-478's "word for word" and its "two lines was the wish": they fitted once the row's own
  name and ring stopped being repeated in the rule. The whole Log is 12 % shorter to scroll at 390 px.
- A new row (S-118a, S-118b) meets the same limit.
- Rejected: raising the limit to three (every later rule grows into it); a row that opens on tap (hides the rule, one more thing to
  learn); the pay in its own column (no room beside ✓ n at 320).

## D-481 — Design 402: roads stay at 1.4 ×; they get clearer, cheaper and then useful
- **Measured** (`07-Build-Specs-62.md`): a road used on purpose cuts a round trip by a quarter in both modes, but only 39 % of links join when laid,
  with nothing to say why, and at 5 ▲ a post it takes about 33 trips to pay.
- **S-117d goes first:** a line from the core to what a Beacon here would join, and the cells in the way outlined. Supersedes D-479's rejected
  "marking the rock that blocks a line (the missing line already says it)": it doesn't, a grazed corner is invisible.
- **A Beacon costs 2 ▲** (was 5, a price from when it was only a lamp, D-043).
- **S-117b moves up**, right after S-118a: power is the reason to build one, speed is the bonus.
- Rejected: a faster road (at 1.6 × and 5 ▲ a post it still takes more than twenty trips, and Thrusters lose their point, D-475); letting a line graze corners
  (it would light a gap the core can't fly through, D-479); links longer than 9 (the light circles would no longer meet).

## D-482 — Design 402: S-116a, S-118a and S-115b against the code
- **Home ore banks as the cell breaks; what flies is only a picture.** Rejected: a pickup in flight (a new saved state for half a second).
- **The home gate is a new `homerun`** at the mid build: `haulrun` can't measure it. The prototype reads 1.21 Drift, 1.27 Surge at level 5, inside 1.3.
- **Old works are smaller in the Veil** (18 cells) and may lie along any axis, or they don't fit beside the other sites.
- **The first meeting is silent for kinds that already speak** (Anomaly, Rift, Weather, Spire, Triad, Antipode).

## D-483 — No words where the player mines (owner's feedback; supersedes D-476's label)
- **Rule for every UI piece: no persistent text at the point of action** (the core, the beam, the cell it hits). The thing shows it by
  shape, colour or motion; words go to the screen's edge, once. Brief event toasts stay where D-235 put them. `beamnote.cjs` checks it.
- **Dense rock:** D-476's grey hatch stays; the beam now lights that hatch line by line as the cell gives, so slow reads as progress.
- **Each kind's use is one note, once ever per player, 5 s, in the hint slot.** Urgent hints go first; a note that got no turn comes back
  later. Plain rock has none; Knot, Temper and a Spire facet keep their own hints. The tutorial shows none.
- Rejected: a fainter, smaller or shifted label (still in the way); a fixed readout at the edge (always changing, says what the block shows);
  new sparks or sounds for dense (the hatch is enough); no words at all (what ● or ⬟ is for can't be seen).
- **CLAUDE.md:** a message that says go is the OK; subagents and lean context are a given (owner).

## D-484 — Audit 404: toasts stand at the bottom edge, over ⊕ and the hint (supersedes D-235's and D-483's place for them)
- **One place on desktop, tablet and portrait phones:** bottom centre, just above ⊕'s spot. A beam reaches the old places. Landscape phones keep the
  left column under the bank card (≥ 48 px clear). Where a boss's bar takes the spot (320 × 568), the toast stays 44 px under the core.
- `beamnote.cjs` measures it: ≥ 160 px to the core (60 at 320 × 568, 40 in landscape and beside a boss's bar), on no other piece.
- **An exemption in a check carries a measured number** ("brief" was 5–8 % of mining time), or it isn't one.
- Rejected: fewer toasts (one a minute is few; each says something new); the top edge (bank card, minimap and boss bar leave no room on a phone);
  moving into the hint line (a toast would hide what to do next).

## D-485 — S-117d: a road shows what it needs, without words
- **Dotted lines and outlines only** (D-483): bright = it would join, dim = something is in the way, a thin outline on each cell in the way. The rule
  in words is in the Craft tab. The dots start 22 px off the core, stand still, and there are at most 3 + the dark Beacon's one.
- **A dark Beacon points at the ring or a lit Beacon first**, only then at the nearest one outside its chain (the spec said just "nearest": with
  two dark ones 9 cells either side it could point away from the Nexus). Beacons already in one chain never point at each other.
- **Drawn over the darkness**, explored cells only; at an unexplored cell the line stops and stays dim, even over open floor.
- **`BEACON_COST` 5 → 2 ▲** (D-481). A lair's refund follows the constant.
- With 20 Beacons laid (the most) nothing can be placed, so no preview; the dark Beacon's line still shows.
- Rejected: a text line at the core or a toast per refusal (D-483); a watched cell rebuilding the whole road (the preview has its own watch list).

## D-486 — S-116a: ore broken in the Nexus's light banks itself (supersedes D-009's fixed banking reach)
- **From Radiance 1, by where the cell is**, not where the core is: any break counts (beam, Pulse, Arc, the Echo, a Wake's lane, a Geode's cell). Kills,
  caches, Knots, Seams and scattered cargo still drop. Level 0 is as before, so the first minutes and the tutorial don't move.
- **It isn't a deposit:** cargo, buffs, the Lure's Decoys and Geode pick-ups are untouched, and no toast. The bank card's "+n" says it.
- **A thin still ring over the darkness** marks the reach, in the Nexus's hue: the light itself fades out before its edge. No words (D-483).
- **The gate asks for > 1 as well as ≤ 1.3:** a level that did nothing would pass a cap alone. Measured at level 5, mid build: Drift × 1.20, Surge × 1.19.
- Rejected: a dashed ring (reads as a second deposit ring); the ring under the darkness (all but gone at the edge); a one-time note (the row that
  sells it says it).

## D-487 — Design 407: old works, ready to build (S-118a in two slices)
- **S-118a1** the halls, waking, pay, save, Log and map; **S-118a2** an awake work as a source of power, and the pay's gate. Each is usable alone (D-139).
- **The machine is two triangles that meet, ⋈, not nested hexagons** (supersedes D-475's shape): the Nexus and four map marks are hexagons already.
- **The road preview treats seen posts as ends,** so the gap explains itself with a Beacon in hand; an unseen post is never pointed at.
- **Pay stays 20 ◆ + 6 ▲ / 30 ◆ + 12 ▲**, judged against four times the way out plus the Beacons: 0.85–1.26 in the prototype.
- Rejected: judging it on one round trip (nobody carries a Beacon to a place not found yet); a toast that says what to do at the gap (S-115b's first meeting does).

## D-488 — Design 407: Radiance and home Geodes stay; a powered Geode grows × 1.5 with its own bound
- **No change to Radiance or Geodes:** level 1 pays in ~12 min, level 5 in ~42; a Geode in the light earns no more than one outside.
- **S-117b's "a miss lowers the multiplier" is dropped for the Geode's share:** at × 1.5 three powered Geodes are 23.9 % of a Drift bank, at × 1.25 still
  21.0 %, and below that nobody would notice. The 20 % cap keeps mining the main thing; what a road adds to the whole bank is × 1.05–1.08. So the powered
  line gets its own bounds (bank ≤ × 1.15, share ≤ 25 %); the unpowered gate keeps its 20 %.
- Rejected: × 1.15 (fits the cap, 40 → 35 s a cell: not worth a road); ore of a powered Geode banking itself (Radiance and the Relay do that already);
  power for one Geode only (a rule nobody can see).
