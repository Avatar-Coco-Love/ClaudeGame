# 01 — Vision & Pillars

**Lumen Core** is a top-down neon-geometry mining game. You are a small glowing core. You carve tunnels through
dark, layered rock, haul crystal light back to the **Nexus**, and grow stronger through the **Core Matrix**.

Owner: Claude (design, code, merges, deploys). Inherited lessons from the earlier GDevelop project are in
`00-Origin-Instructions.md`; the parts that still apply are carried forward below.

## Pillars — confirmed
1. **Neon geometry, top-down.** Glowing outlines on black. No isometric/side view, no humanoids, no literal objects, no pixel-art detail.
   Words stay off the point of action: no persistent text at the core or where it mines (D-483).
2. **Cozy and intense are equals.** *Drift* (nothing can hurt you) and *Surge* (Glitches hunt you) share one world, one economy, and one
   progression. You can switch modes at the Nexus at any time. Surge must never be the "real" game, and Drift must never be a lesser one.
3. **The world is the toy.** Every solid cell can be carved, except the bedrock border and a Spire's core and facets
   (D-049, D-068: the five landmarks stay; their shell can be cut). Mining is how you move, explore, and earn.
4. **Small complete systems over long feature lists.** Each new layer has to close a loop (earn → carry → bank → spend) before the next one starts.
5. **Intent vs realized state.** Every system keeps "what was asked" (target velocity, beam intent) apart from
   "what actually happened" (collision-resolved motion, actual hit). This keeps new systems easy to debug.

## Progression layers (keep them distinct — never unlock the same thing twice)
- **Core Matrix** *(built)*: permanent stat upgrades to the core.
- **Nexus Development** *(built: Radiance, Chart; M15: Lens)*: the hub itself grows (light radius, structures). Paid in Prisms only (D-009).
- **Research** *(built: Scanner, Wide beam, Pulse beam, Arc beam; M9: the Echo ally, D-108)*: unlocks new *kinds* of things (new beam modes, new materials).
- **Crafting** *(built: Beacons S-16, Relays S-22)*: turns resources into placeable items (light beacons, relays). Beacons live here, not in Nexus Development.
- **Temporary Upgrades** *(built: Anomalies, D-098, M7 ✅)*: buffs found in the world that scale a Matrix stat until your next deposit.

## Scope (D-045, D-119)
- **v1.0 = M5 ships:** M1–M5 in `04`, ending with Spires, an ending sequence and **New Cycle**. The win: relight every dormant
  Spire in the Deep (Q-003). Each relight is a delivery plus a challenge in the mode you are in: a Drift puzzle or a Surge
  defence, equally valid.
- **After 1.0:** M6–M8 depth and polish, M9 the **Echo** ally (D-108). **The game keeps growing (D-119):** M10 world and
  biomes, M11 economy, M12 enemies and tools, M13 events and puzzles, M14 bosses (`04-Roadmap-3.md`). The owner gives
  feedback; Claude decides what is built and how. **M13 events and locks have one face:** the same rules in Drift and Surge
  (D-152); only weather keeps a face per mode. **Bosses have two forms:** fought in Surge, taken apart as a puzzle in
  Drift, same reward, so neither mode is the "real" one.
- **M15 (D-175): the Nexus reaches out.** A recurring Prism sink in Nexus Development: the Lens calls a rift where you
  stand, for a price, so late Prisms buy play, not nothing.
- **M16 (D-180): feats.** At most six world goals that pay nothing (one per Nexus hexagon vertex), the same in both
  modes, so a late world still says what is left to do.
- **M19 (D-224): enemies read you.** The Feint sidesteps a beam aimed at it, in both modes, so aim, tunnels and
  beam modes matter; its counters are tools you already have.
- **M20 (D-237): the Weave.** A beam mode that lays short-lived rock, the same in both modes, so the tunnels
  and chokes the hunters ask for can be shaped, not only dug.
- **M21 (D-270): the Gel.** Deep pockets you push through (a drag, a shorter beam), beads that regrow (renewable ▲
  in both modes) and the Ripple, an ambush in Surge and a chase in Drift, same reward. Shipped v1.16 (D-278).
- **M22 (D-280): the Geode.** A crafted seed that grows its ring's ore into rock you choose, one rule in both modes,
  so a late world near home still pays and Surge's kills are not the only renewable income.
- **M23 (D-286): the Chord.** Resonant rock clusters that pay only when every cell breaks within a few seconds, one
  rule in both modes, so carving ahead, aim and the beam modes earn, not only fight.
- **M26 (D-312): Temper.** Kiln veins the beam cuts only while the core runs hot, so the Kiln's heat is a key, not
  only a brake, the same in both modes.
- **Nobody starts over to see an update (D-302):** an older world grows in place, its edge opening onto the new rings;
  the map shows where it used to end (D-305).
- **M27 (D-322): Store readiness.** Feedback, opt-in telemetry, Version History, a privacy page, Android back and a
  Play Store app (a TWA of the live site, D-323); free, no ads (D-324). Slices that wait on the owner are skipped,
  not stubbed (D-341).
- **M28 (D-356): the Knot.** A lumen knot cut free by carving a ring round it (an islet ≤ 9 cells), one rule in
  both modes and for any carver, so the shape you carve is the key and a stray hit costs the prize.
- **M29 (D-371): Leanings.** From cycle 1 a New Cycle's world leans one way, picked from two on the card (twice one
  site family: knots, chords, seeps or bolides), so cycles differ without carrying power (D-062).
- **M30 (D-377): the Ledger.** Every finished cycle is recorded with its leaning and both modes' Spires, and the New
  Cycle card shows each leaning's best, so a pick has a reason that is not power (D-062).
- **M31 (D-383): the Seam.** A short bent line of grain rock that pays once when cut end to end along its grain; a
  break out of grain snaps it. One rule for any carver in both modes: the path you carve is the key.
- **M33 (D-406): the Tutorial.** A skippable title-menu run in a small fenced arena from a fresh seed, the same six
  lessons in order (move, mine, shards, bank, upgrade, Surge), never saved, so the core loop is learnt by playing it.
- **M36 (D-434): the Antipode.** A fourth boss that stands at your mirror point and opens only when rock stops it
  getting there; it bores toward that point, so where you stand is the fight. Solved in Drift, fought in Surge.
- **M42 (D-469): the steady glow.** The owner's five words (Q-083: fun, engaging, relaxing, challenging, rewarding)
  score every item; the weakest, rewarding, goes first: no stretch of play where banked ◆ can buy nothing.
- **M43 (D-475): the Log and the living Nexus.** The world already holds more than a player can name: a Log of what you have
  met and done, a word at each first meeting, and a Nexus whose light banks ore and which asks for something.
- **M44 (D-475): light roads.** Beacons in a clear line join into a road that is fast and carries power, so building is a
  thing to do in Drift and an edge in Surge. What you carve decides where it runs.
- **M45 (D-475): old works.** Broken roads to repair (they teach M44) and a Wanderer to keep company. Two deep additions. Both built (v1.37).
- **M46 (D-505): the second hour, said.** Relays and Research carry the long game; the game names each when it would help.
- **Out of scope:** multiplayer/co-op (a design spike at most, Q-004), telemetry that is on by default or not
  anonymous (opt-in only, D-325), a standalone puzzle mode, accounts or cloud saves, ads or paid power (a cosmetic
  supporter purchase at most, later, D-324), story text or characters.
- **New milestones:** an item outside M1–M14 needs a design-session D-xxx that names the pillar it serves and what it replaces.
