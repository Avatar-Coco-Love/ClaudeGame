# 06 — Decisions, part 71

Continues `06-Decisions-70.md` (part 70 at 7.2 KB after D-474). Same rules: supersede, never silently edit.

## D-475 — Design 397: the players' big four: name it, join it, bank it, repair it (M43, M44, M45)
- **Measured first:** in 25 min a plain miner uncovers 14–22 sites of 6 kinds and 7–9 timed events, and only the Anomaly is
  named on first sight (Chord, Seep, Bolide, Seam never are, a Knot after the first wrong hit). "More events" is mostly "I didn't know that was one". So the Log (S-115a) and the first meeting (S-115b) lead, and new
  content is two deep things: old works (S-118a) and the Wanderer (S-118b), not a list (pillar 4).
- **Drift building = light roads (S-117a…c):** Beacons in a clear line join; the road is fast, powers what stands beside it, and
  lets woven rock stay. It joins parts that exist (Beacon, Relay, Geode, Ward, Weave) and carving decides its shape (pillar 3).
  Same rules in Surge, where it is the way home and the base's edge (pillar 2). Speed on a road is a place, not a stat: Thrusters
  stay the only permanent speed (layers never unlock the same thing twice).
- **Radiance banks (S-116a):** ore broken in the Nexus's light banks itself from level 1. This supersedes D-009's "deposit radius
  stays fixed" for that ore only; heal and Glitch-repel radii stay fixed (D-002). The light ends at 25 cells, ▲ starts at 32, so
  the haul (earn → carry → bank) stands where it matters.
- **The Log lives beside the settings, not in the save:** what a player learned survives a New World.
- **Order:** the first slice of each of the four asks first, so every one of them shows soon; then the rest; then S-113c.
- They replace nothing built; they go ahead of `04-Roadmap-10.md`'s queue.
- Rejected: more site kinds; fast travel (it deletes the haul); hidden room bonuses; timed contracts; a building menu only
  Drift has; the Log as another Guide section (the Guide is already a wall of text).

## D-476 — S-114b: choose what to place, a Geode that shows its work, dense rock as stone, the beam names its target
- **Hold B / ✦ = a ring of what you carry; a tap is as before.** With two or more choices the tap answers on release (≤ 0.25 s
  later); with one kind it still answers at once. The choice places the thing (choosing and then pressing again was one step
  too many), even where a tap would pick something up. The world holds still: choosing is reading, not a reflex test, the same
  in Drift and Surge. Rejected: number keys per item; cycling with the wheel (hides what you hold); a ring always on screen.
- **A Geode keeps its 40–90 s** (its rate is balance, D-280): it shows a dial, a thread to the next cell, and "next ◆ in n s,
  by itself" ahead of the pick-up key. Rejected: hiding the pick-up; a faster first growth.
- **Dense rock is grey and hatched** (supersedes D-430's corner ticks and the Hearth / Veil / Deep violet and pink, D-022). The
  lines run on across cells, so a patch is one mass, not a row of signs. Shape still tells it from rock in all four colour
  visions (D-430's rule stands). Shoal and Kiln keep their hues, already far from ore. Rejected: hatching alone (still pink).
- **The label** is for cells only; foes and sites are the first meeting's (S-115b). It says the use 3 times, then the name.

## D-477 — Audit 399: a changed key or control is checked in `README.md` too
- `README.md` told players M mutes for three versions. A PR that changes a key or what a button does greps `README.md`, the
  Guide and the title's controls line. Rejected: a test that parses the README's prose (brittle, one line of text).
- A chosen kind that is no longer carried does nothing (D-476's "never a pick-up" holds in every case).
- Audio wakes on press, lift and click, from any state but "running" (B-181).

## D-478 — S-115a: the Log counts from the world, in its own key
- **Done is read from each kind's own state** (a Chord's, a Knot's, a cache's cell …), as a rise since the last look, so no site
  file knows the Log. Only an Anomaly (it recharges) and weather count by their event. A world is counted from what it holds
  when first looked at: a reload or a New World adds nothing twice.
- **Met = explored and in the core's own light now**, so what the Nexus's light uncovers alone is not met. A "?" row says
  the ring and nothing else, not even the name: names are what you find (S-115b says them at the meeting).
- **Weather is done when you last it out.** Aurora pays by chance, a Storm only threatens; lasting it is the same in both modes
  (pillar 2). A **Rift** is done when the whole pocket is mined (the Rift runner feat's rule). A **locked vault** counts in its
  own row, not under Vault.
- **An existing save fills the Log once**, at the first of: the Log opened, Continue, or the save about to be replaced.
- **The rules left the Guide word for word**, less their "where" (the row says it). The Spires' paragraph stays in the Guide too:
  it is the world's goal, not a find. Two lines was the wish; at 390 px the longest rules take three (cutting them would cut rules).
- Rejected: `SAVE_FORMAT` + the save (a New World would forget); a hook in every pay function (17 places to miss); names on "?"
  rows (spoils the find); building a Game on every title load to fill it early (paid by everyone, for one moment).
