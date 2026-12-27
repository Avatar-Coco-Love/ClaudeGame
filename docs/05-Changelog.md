# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.40.366 — 2026-12-27
**Fairer hunters far out.** Measured against a miner who empties the whole hold, hunters past the Deep cost you more in Surge than in Drift. Now it's even.
- In Surge, a hunter that touches you hits for 2 less in the Shoal and 4 less in the Kiln. Drift is as it was.

## v1.40.365 — 2026-12-27
**A smaller bite.** In Drift, the Kiln's Burrower cost you more ore than it costs a Surge player. Now it's even.
- In Drift a Burrower that catches you takes 3 items from your hold (was 4). Surge is as it was.

## v1.40.364 — 2026-12-27
**Where new tools come from.** Once your first upgrades are done, the game tells you what to look for next, and says when you can afford it.
- With every Core Matrix row at level 3 and no Lumen ● yet, the hint line says what gold Lumen buys, how far out it lies, and how far out you are.
- When your bank first covers a Research, you're told, and the Core Matrix opens on Research that one time.
- The Echo's row says what it does for you: it mines beside you, a quarter more ore, or defends you.

## v1.39.363 — 2026-12-27
**Bolides and Seams pay what the trip is worth.** Measured again against a miner who empties the whole hold, two finds paid less than the digging they took you from. The same in Drift and Surge.
- A Bolide towed home banks 8–12 ◆ and 2–4 ▲ (was 6–9 and 1–2).
- A Seam cut end to end pays 5–8 ◆ and 5–7 ▲ (was 5–7 and 4–6).
- Many light pools on screen at once draw about a third faster.

## v1.39.362 — 2026-12-26
**A shorter way home.** When your hold keeps filling far from the Nexus, the game now tells you about the Relay ⊕, which banks your cargo out there.
- After two trips that filled up 36 cells out or more, "Cargo full" names it instead of the arrow. Close to home it points to the arrow again.
- Back at the Nexus, once you can pay for one, the hint line says where to craft it. Craft or place a Relay and both lines are gone for good.
- The Relay's row in Craft says what it is worth: a miner far out earns a third more with one.

## v1.39.361 — 2026-12-26
**Walls that stay.** With the Weave beam, rock you build beside a lit light road no longer fades: set rock, yours for good, in Drift and Surge alike.
- Weave within 4 cells of a Beacon that is joined to the Nexus (or a post of an old work you woke) and the cell stays, also after a reload: rooms, courts, chokes in a tunnel. Up to 160 a world.
- You see which it is: set rock is a bright lattice on a filled plate; a woven cell is hollow and still opens after 45 seconds. On the road's own line you always get a woven one: a gate.
- One touch of any beam opens set rock and gives its ◆ back. Hunters go round it; a room closed all the way keeps them out.
- Weave no longer builds over the posts of an old work.
- Fixed: a game saved while you leaned on a wall to your right or below you could put you back at the Nexus. You now wake up where you were.

## v1.38.360 — 2026-12-26
**A health check, no change in play.** The newest parts of the game were read through again (the Nexus's asks, the Wanderer, the new prices) and hold up.

## v1.38.359 — 2026-12-26
**A steadier climb.** The next upgrade is closer, above all in your first quarter of an hour, in Drift and Surge alike.
- Core Matrix levels cost less the higher you go: level 3 takes 20 ◆ + 2 ▲ (was 23 + 3), level 6 takes 84 ◆ + 8 ▲ (was 107 + 12). What you own stays yours.
- **A thief in Drift can no longer empty a small hold.** One touch takes at most 45 % of what your cargo can carry: 9 of a new core's 20 slots, not all 20.
- Drift now says what is true: "Calm. Nothing can hurt you." Hunters past the Hearth may take some cargo, never you.

## v1.37.358 — 2026-12-26
**Planning, no change in play.** Measured and drawn up next: steadier upgrade prices, thieves in Drift that can no longer empty a small hold, walls that
stay, and a word about Relays and Lumen at the moment they would help you most.

## v1.37.357 — 2026-12-26
**The Wanderer.** Every seven to ten minutes something passes through: a great slow star, turning, with a light and a low hum of its own.
- The rock opens before it, so it leaves you a tunnel, ready for a light road. It touches nothing, and leaves your ore where it stands.
- Stay close to it for 20 seconds in all and it leaves a gift behind it. The arc around it shows how far along you are.
- Beam it and it dives, gift and all. Your map shows where it is while it is here, and the Log has a new row for it.

## v1.36.356 — 2026-12-26
**The Nexus asks.** Open the Nexus tab and it asks for something you have found and not finished: a Knot to free, a Chord, a Seep, a Vault, an old work …
- It says how far and which way, and a white ring marks the spot on your maps. Kinds you have never done come first. Tap "Another" for a different one.
- Do it and the Nexus pays 2 ▲ more, or 4 ▲ beyond the Veil, straight into your bank. There is no timer, and nothing is lost if it goes wrong.

## v1.35.355 — 2026-12-26
**Small fixes.**
- The first word about a Bolide points at the Bolide. If you had already towed it away, it used to point at the empty pocket.
- On the smallest phones, messages during a boss fight stay low, on the boss's bar, instead of close under your core.

## v1.35.354 — 2026-12-26
**A word the first time you meet something.** Find your first Chord, Knot, Seep, Vault, old work or other new sight, and one line tells you what to
do with it while a ring runs out from the spot. It is said once, never with a Glitch at your heels.
- The first time you finish one, the Log says so: "Log: Knot done (4 / 18)".
- Reach rings show only when you need them: a Relay's as you bring cargo near, a Heat Sink's while your beam is hot, the Wards' while you hold one to place.

## v1.35.353 — 2026-12-26
**Planning, no change in play.** Next up, measured and drawn up: a word the first time you meet something new, a Nexus that asks for a site you have found,
a Wanderer that passes through and leaves a tunnel, and walls that stay.

## v1.35.352 — 2026-12-25
**A lit road powers what stands beside it.** Put a Geode, Relay, Ward or Heat Sink within 4 cells of a lit Beacon and a thin line ties them together.
- A **Geode** grows 50 % faster. A **Relay** banks from 4 cells instead of 2. A **Ward** bolts every 0.5 s instead of 0.8. A **Heat Sink** cools 7 cells instead of 5.
- The posts of an old work you woke power things too, so an outpost can live far from home.
- Cut the road and the power stops at once. What a Geode has already grown stays.

## v1.35.351 — 2026-12-25
**An old work you wake now powers roads.** Its machine is a second source of light, wherever it stands.
- The old lane itself is a fast road, and so is every Beacon road you join to it, with no line all the way back to the Nexus.
- Sparks run out from whatever feeds a road, the Nexus or the machine, so you can see where its light comes from.

## v1.35.350 — 2026-12-25
**Old works wake calmly.** The machine closes, then turns slowly. If you had been playing for a while it used to spin in a blur for a moment.
- In the Tutorial, an old work outside the arena no longer shows through its edge.
