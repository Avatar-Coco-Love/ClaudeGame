# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.40.372 — 2026-12-28
**Late turns work.** From the play-tester's report: his biggest snag was the ship stopping dead when he turned into a side tunnel a moment too late.
- Press the turn a little early or a little late: your ship slides over and flies in, at its own speed. Before, it crept round the corner, or stopped.
- Fly straight at a single rock and you slip round it. While you dig, your ship stays where you put it, as before.

## v1.40.371 — 2026-12-28
**A Triad that keeps moving.** A health check of the game and of the bots that test it.
- The Triad's Heart no longer freezes at the edge of its ground. In about one Drift fight in ten it could stop there with all its tethers up, out of reach of any rock; now it slips away along the edge.
- The "Cyan crystal veins" hint goes as soon as you have dug enough.

## v1.40.370 — 2026-12-28
**A play-tester's report, first part.** Small things that confused or got in the way. The late turn into a narrow tunnel is measured and drawn up next.
- On touch, a thumb held at a slant no longer pins your ship under the corner of a side tunnel.
- The Anomaly hint says what to do: open its rock, fly through.
- The Core Matrix button at the Nexus stands alone; the line under it only speaks up for your first upgrade.
- The Guide says where each locked thing comes from, the Log explains the ring names, and every scroll bar is dark like its panel.

## v1.40.369 — 2026-12-28
**An Echo that gets back to work.** On Auto it stood guard for two seconds after every fight, and at the top Focus it dug so well that it did more than its share.
- On Auto, your Echo goes back to mining 1.2 seconds after the last threat (was 2), and turns to defend you a little sooner.
- Echo Focus levels 1 and 2 mine at × 0.55 and × 0.6 of your Beam Power (were × 0.7 and × 0.9). With all three Echo upgrades at the top you bring home about 9 % less in Drift and 6 % less in Surge than before. Prices are the same.

## v1.40.368 — 2026-12-28
**Planning, no change in play.** Measured and drawn up next: an Echo that gets back to mining sooner after a fight, a top Echo Focus closer to the others, and a Burrower that steals less in Drift.

## v1.40.367 — 2026-12-27
**A lighter Ballast, a steadier start.** A bigger hold keeps you out longer between two upgrades, and in Drift the first 15 minutes sometimes waited too long.
- The Anomaly Ballast raises your cargo limit by 20 % (was 50 %). Overclock and Lodestone are as they were.
- In Drift, a hunter takes 1 or 2 fewer items from a hold of 50 to 65 slots.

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
