# 07 — Build Specs, part 65: pace, the thief in Drift, set rock checked, the second hour said (Design 417)

Continues `07-Build-Specs-59.md` (S-113c) and `-64.md` (S-117c); where they differ, this part wins (D-501…506). One PR each.
**Build order:** S-113c (closes M42), S-117c (closes M44), S-119a, S-119b (close M46).

**Design 417 play-test** (v1.37.357; screenshots at 1280 × 800 and 390 × 844, then bots on scratch copies):
- **The Wanderer's tunnel makes a road at a glance:** Beacons 8 apart down it join in half the places, and the preview's outlines show the few cells to cut for the rest.
  The ask reads on a phone: two lines, all four rows below it.
- **Upgrade pace, first 15 min** (`pacerun`'s greedy miner, seeds 1–24): the longest gap passes 3 min on **14 of 24 Drift seeds** (median 3.1, worst 3.9) and 3 of 24 Surge
  ones. D-470's "3 of 6" was a small draw; "every seed ≤ 3 min" can't be met by prices, one unlucky seed in ten stays over whatever they are.
- **B-189, a thief in the calm mode:** in Drift a Tracer takes 34 worth a touch, more than a new hold (20 slots) carries. Without upgrades a miner is robbed of **73 %** of what it digs in
  the Deep and 40 % in the Veil (11.8 and 4.6 robberies in 10 min); a mid build 30 % and 16 %. One seed of 72 bought nothing in 15 min. The Hunters gate runs strong builds only.
- **Drift and Surge do keep the promise "same rewards":** Surge earns 1.13–1.24 × as much, and Integrity costs it the rest. Upgrades besides Integrity, Drift / Surge: 12.9 / 13.6 at
  10 min, 15.2 / 15.7 at 15, 23.2 / 25.1 at 45. Nothing to change; nothing checks it either.
- **The second hour:** from a mid build to every row at its top, income grows 31 % for ~2,500 ◆-worth. **One Relay (76 worth) grows it 34 %, three 80 %** (Drift, Deep: 38.7 → 51.7 → 69.7 worth
  a minute; Surge 44.9 → 61.3 → 84.3), and the Echo (30 ●) 25 %. A top build spends 8 % of its time cutting, 64 % flying, 28 % going home. **Nothing in play says so.**
- **Lumen ●:** a mid build that goes for it has 10 ● in 1 min and 45 ● in 3. A miner that takes the nearest ore has bought 0.3 of the six Research rows after two hours. Only the Research tab says where ● is.

## S-113c — the reward gate (first; closes M42 → v1.38; no save change)
Three small changes, one rerun of every gate:
- **Prices** (`upgradeCost`): ◆ 8 × 1.6^level (was 1.68), ▲ (level − 1) × 2 from level 2 (was × 3). A level 3 row then takes 20 ◆ + 2 ▲, or 44 ◆ refracted (was 59). A whole Matrix:
  1,960 ◆ + 164 ▲ (was 2,480 + 246). `REFRACT_RATE` and Overdrive stay.
- **The bite** (B-189, D-502): in Drift a touch takes at most `TRACER_TAKE_HOLD` 0.45 × the hold's *size* in worth, so 9 of a new hold's 20 slots. From a hold of 80 up it is today's
  34: `huntrun`'s output is the same line for line. Start build: Deep 9.5 → 16.5 worth kept a minute, Veil 18.5 → 21.2.
- **The words:** Drift's "Calm. No hostiles." isn't true past the Hearth → "**Calm. Nothing can hurt you.** Mine, explore, build at your own pace." (`config.js` MODES, `index.html`, `store/listing.md`, `01`).
- **The gate** (`pacerun.mjs`, cached): seeds 1–48 × both modes, 15 min. PASS a mode: ≥ 85 % of seeds with no gap over `PACE_GAP_MAX_S` 180, median ≤ 165, the ◆-only rows done no sooner than
  45 s. Measured with all this in: Drift 65 of 72 seeds, median 145; Surge 71 of 72, 130. Today's code fails (Drift 34 of 72).
- **And the promise:** the same runs carried to 45 min on 16 seeds, moving out as the build grows (every row at 2: the Veil; at 4: the Deep): upgrades besides Integrity, Drift ÷ Surge 0.88–1.12
  at 15 and 45 min (measured 0.97, 0.94). A miss is a pay to fix, never the bound.
- Checks: `refract.cjs`' prices; `tracer.cjs`: a new hold full of ◆ loses 9, a hold of 140 loses 34, Surge none; the gate FAILs on the old prices (once, in a scratch copy).

## S-117c ✅ — set rock (built v1.39.361, D-509; part 64 stands, with these; closes M44; save 49)
- **The check "hunters give up and new ones come" was wrong.** Prototype, 6 seeds, 90 s: hunters start 16–24 cells out *on floor joined to the core*, so behind any closed wall, natural rock
  included, none ever comes; with one cell open they come as before. Check that instead: closed set box, 0 spawned, 0 waiting; one gap, ≥ 1 reaches the core.
- **A closed den is allowed** (D-504): it is what natural rock already gives, it stands only ≤ 4 cells from a lit road, and a miner shut in earns Drift's pay without the kills.
- Names checked against the code: the list in part 64 is whole. `wander.js` needs nothing (it opens `ROCK` / `DENSE` only). `BORE` in `anti.js` and `DIG` in `burrower.js` stay without it.
- B-187 in the same PR: `weaveRefusal` asks `workCell`.

## S-119a ✅ — the long way home, said (built v1.39.362, D-510: the Nexus line's words, one fill a trip)
- **When:** the hold has filled ≥ `HAUL_FAR` 36 cells from the Nexus twice in this world's session, and no Relay is carried or placed. Then "Cargo full — follow the arrow back to the Nexus" reads
  "**Cargo full. A Relay ⊕ (Craft) would bank it out here**": the place where the walk is felt, no new line in the slot.
- **At the Nexus**, while that is so and the bank covers a Relay (40 ◆ + 12 ▲): "Tap Craft: a Relay ⊕ banks far ore" in place of "Tap Core Matrix to upgrade" (key text on desktop). Short of it: as today.
- The Craft row ends "**A miner far out earns a third more with one.**" Both stop for good in this world once a Relay is carried or placed.
- Fits: ≤ 2 lines at 320 × 568 Large (`hintwrap`). Same in both modes; not in the tutorial.
- Checks (`haul.cjs`): two far fills say it, one or a near one doesn't; crafted: gone; short of ▲ at the Nexus: today's line; reload: counts start again; the title's demo world never.

## S-119b ✅ — where new tools come from (built v1.40.364, D-513; closes M46; words checked in Design 422, D-512)
- **When:** every shown Core Matrix row is ≥ level 3 and no ● was ever held (`seen(g, 'lumen')`). The hint slot then reads "**Gold Lumen ● buys new tools, 55+ cells out (you: n)**" (`LUMEN_D`; 2 lines on a phone), before the
  goal line, after the ▲ wall; the goal line comes back with the first ●. (About minute 9 for the greedy miner; the Spires stand past 64, so it is on the way.)
- **When the bank first covers a Research row and none is owned:** "Research ready — press E at the Nexus" (touch: "Research ready — back to the Nexus"), in "Upgrade ready"'s place in `hint()`. At
  the Nexus: "**Research ready: tap Core Matrix**" ("press E"), before the Relay's line; the sheet opens on Research that once (`panelTab`).
- **The Echo's row says what it does for you:** "**Mines beside you, a quarter more ore, or defends you**" (2 lines at 390, as every Research row).
- Checks (`lumenline.cjs`; add the lines to `hintwrap`): the line shows, counts cells live, and goes with the first ● held; the goal line returns; Research ready once; a save that owns any Research never sees either.

## Not specced, on purpose
More sites, bosses or rings. Since the players' list (D-473) came in, some twenty PRs have added or changed play; the next content should come from what players say to it. **After M46: ask the
owner for a second round with his friends**, with the version history as the "what's new" (D-505).
