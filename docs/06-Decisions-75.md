# 06 — Decisions, part 75

Continues `06-Decisions-74.md` (part 74 full after D-508). Same rules: supersede, never silently edit.

## D-509 — S-117c as built: set rock, what the spec left open; M44 closes as v1.39
- **A gate on your own road doesn't stop the building.** Rock on a road's line is woven, and while it stands the road beyond it is dark; by the letter of part 64 every later
  cell of a ring drawn round a Beacon would then be woven too. So while such a gate stands, `setHere` reads the road as it was before it. Rejected: setting rock on the line (it would cut the
  road for good); lighting the road through a woven cell (a gate would then not be one, S-117a).
- **The ◆ comes back to the hold, or on the floor when it is full** (kept, like a death's cargo): taking down a wall with a full hold must not cost 40 ◆. A woven cell beamed open still
  gives none (S-85): it costs a ◆ to have it gone early.
- **It looks different from the first second:** woven is a hollow lattice, set the same lattice on a filled plate, in the terrain's own drawing. No toast (D-483); Research's Weave row says
  it ("It fades, but stays by a lit road") and the beam's one-time note, once a beam runs on through a wall of it, that the ◆ comes back.
- **"Within 12 cells of a Spire or lair"** is measured from its middle: past a Spire's stamp (4) and its Wake lanes (6). An old work's missing posts get a woven cell: they stand by themselves
  when it wakes.
- **The core is saved by rounding down** (B-191), so it never rounds into a wall. Rejected: pushing it out on load (it would have to guess a side).

## D-510 — S-119a as built: the long way home, what the spec left open
- **The Nexus line says the way there:** "Tap Core Matrix, then Craft: a Relay ⊕ banks far ore" ("Press E, then Craft: …"), not "Tap Craft": Craft is a tab inside the Core Matrix sheet, no
  button of that name is on screen. Rejected: opening the sheet on Craft by itself (the player came for an upgrade; the first Research, S-119b, is a one-time case).
- **A far fill is counted once a trip**, and a trip ends in the Nexus ring. Rejected: every time the hold gets full (robbed and filled again, or a Weave cell and its ◆ back, would count two).
- **Nearer than 24 cells the line is the arrow's again:** a Relay can't stand there, so "out here" would be false, and on the last stretch the arrow is what helps.
- Counted from `main.js`, like the ask's 8 s, not in `game.update`: it is words only, and the pay gates' runs are untouched. Not saved: a load counts anew, and a saved Relay ends it again.

## D-511 — Design 422: every pay gate's bot banks its whole hold (B-190); Bolide and Seam pay more
- **The slip:** the bots went home at "room < 2" and asked again each step; the ring's edge makes 2 cells of room, so they turned round there with 78 of 80 cells still in the hold. Now
  `runBot`'s `full()` says go home until the hold is empty. All eight site gates ask it; `homerun` and `eventrun` take it with `whole: true`. A mid build mines 25–35 % more by it.
- **`BOLIDE_PAY`** Veil 6 ◆ + 1 ▲ → 8 + 2, Deep 9 + 2 → 12 + 4: bolide ÷ mining 0.76 / 0.65 → 1.20 / 1.02 (Drift / Surge; 0.8–1.5). Supersedes D-313's numbers.
- **`SEAM_PAY`** Veil 5 + 4 → 5 + 5, Deep 7 + 6 → 8 + 7: 0.98 / 0.78 → 1.15 / 0.92. Supersedes D-390's. A Seam stays the ▲ find. A pay as low as the bound would fail again at the next small change.
- **The powered Geode's miss (Drift ÷ Surge 1.252, bound 1.25) was the bot, not the Geode:** in Surge it shot at Glitches *behind the Geode's own rock*; such a shot never reaches the Glitch, it
  only breaks the slot. A player who planted one doesn't. With those shots left out (`g.spare`) slots lost fall 98 → 7 and the ratio is 1.00, off power and on; every Geode pays back. D-287
  stands (no rule spares the rock); its cost is smaller than was thought. Rejected: a wider bound; a lower `GEODE_POWER`.
- **Temper's bounds stay:** PASS at 32 seeds (Surge ÷ Drift 0.90) and at 64 (0.86, 90 % interval 0.74–0.98). Audit 419's 0.83 came from another way of holding the trip: few veins, so it swings.
- **The fights' gates keep the old trip** (`huntrun`, `biomefoe`, `echobot`): they compare a run with its twin, and beside a Relay at the top build both trips earn the same (± 3 %). With the
  whole trip `huntrun` still passes; the Kiln in Drift reads 0.834 (≥ 0.85, 8 seeds) and the Echo's Drift share at level 2 39 % (≤ 35 %). Logged as debt, not hidden: Audit 424 looks.
- **`pacerun` keeps it too:** it times waits, not a pay. On the whole trip it passes as well (41 and 48 of 48 seeds, medians 147 / 112 s), but S-113a's one-seed check doesn't (seed 2 waits 269 s
  with refract and without). Without refract the median wait is 310 / 166 s there, not 712 / 674: much of the ▲ wall D-470 took down was the bot's trip. Refract still halves it in Drift.
- Rejected: the trip forced inside the bot's loop (it overrides a brain that has better to do: a Wanderer to follow, a Bolide latched on the way).

## D-512 — Design 422: S-119b's words, checked on the screen
- **At the Nexus it needs its own line,** "Research ready: tap Core Matrix" ("press E"): part 65 sent you home and then said only "Tap Core Matrix to upgrade". It stands before the Relay's
  line, and the sheet opens on Research that once.
- **The Echo's row takes two lines,** like all its neighbours: the text beside the price is ~220 px wide on a 390 px phone, so "≤ 1 line" could not be met by any useful sentence. The
  room goes to what it is worth: "Mines beside you, a quarter more ore, or defends you".
- "55+ cells" is true: in 48 worlds (160 and 256) the nearest ● lies 55–61 cells out and none nearer. The code reads `LUMEN_D`. The goal line for ● is two lines on every phone, as the Spire's is.

## D-513 — S-119b as built: what "once" means
- **"Research ready" lasts until the Research tab was seen with a row covered,** then it is gone, bought or not: a player saving 25 ● for Wide Beam must not lose the hint slot to a line he
  has read. It is not saved, so a load says it once more. Rejected: until the first buy (it would hide the goal, the ▲ wall and every other line for many minutes); a save key for one line.
- **It stands before "Upgrade ready"** and before the Relay's line at the Nexus, after the full hold and the Spire you stand in. After that one opening the sheet remembers your own tab again.
- **Neither line shows in a world that owns any Research,** nor in the tutorial. A New Cycle starts without either, so both lines come again there, as the Spire's does. "Every shown row at 3" counts Hull where the Core tab lists it: one list,
  `shownRows`, for the tab, the ▲ wall and this.

## D-514 — Audit 424: the Burrower bites 3 in Drift; the fights' gates still wait for the whole trip
- **`BURROW_BITE` 4 → 3** (supersedes D-147's number). Over 32 seeds the Kiln's creature cost a Drift miner 14 % and a Surge one 9 %: at the gate's edge (gap 0.049, ≤ 0.05), hidden by its 8 seeds. Now 9 %
  and 9 % (gap 0.004), and 10 % on the whole trip (was 16 %). Drift and Surge are equals.
- **The whole trip isn't taken half:** with it Surge pays only 2 % in the Kiln, the Echo's level 2 share is 39 % in Drift, and `pacerun` reads 40 of 48. Three numbers to tune, each with its own rerun of every
  gate: Build 425. Rejected: moving a bound; more seeds until one draw passes.

## D-515 — Audit 424, workflow review: `02` is a handoff again
- Its scope paragraph had grown to 4 KB of ticked milestones that every session read and none used. It is in the archive word for word; `02` says where the lists are. A closed milestone is
  ticked in `04`, not in `02`.
