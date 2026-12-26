# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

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

## v1.35.349 — 2026-12-24
**Old works: broken light roads, waiting for one lamp.** Four halls now lie out in the dark, two in the Veil, two in the Deep: a lane of old posts with
a gap in it, and at its end a grey machine, two triangles that don't quite meet.
- Set a Beacon in the gap and the light runs through: the machine closes, turns and pays 20 ◆ + 6 ▲ (Veil) or 30 ◆ + 12 ▲ (Deep), once.
- A Deep hall misses two posts, and rock has fallen across it. With a Beacon in hand, dotted lines show what it would join.
- An awake work stays awake: take your Beacon back if you like. ⋈ marks a hall you have seen on the map; the Log has a row for it.
- Your world gets them too, only where you haven't looked yet.

## v1.35.348 — 2026-12-24
**Planning, no change in play.** The next pieces are measured and drawn up: old, broken light roads out in the Veil and Deep that wait for one
Beacon of yours, and roads that make what stands beside them work better.

## v1.35.347 — 2026-12-24
**The Nexus brings home what its light reaches.** Once you have Radiance, ore you break inside the Nexus's light flies to the Nexus and banks itself.
- It takes no room in your cargo, and works with a full one. It isn't a deposit, so an Anomaly's buff lives on.
- A thin ring shows how far the light reaches: 13 cells at level 1, 25 at level 5. A Geode planted inside it needs no trips.

## v1.35.346 — 2026-12-24
**A road shows what it needs.** While you carry a Beacon, dotted lines show what it would join from where you are.
- **Bright** dots: set it down here and it joins. **Dim** dots: something is in the way, and each cell in the way gets a thin outline. Mine those
  and the road joins. No line: too far.
- Near a Beacon that is still dark, its line and the cells in its way stay on show, even when you carry none.
- **A Beacon costs 2 ▲** (was 5), so a road is worth building. Its text now says a road must reach the Nexus.

## v1.35.345 — 2026-12-24
**Messages keep out of the way.** "Deposited", "A rift opened nearby" and the like now show at the bottom of the screen, above the hint line, not next to
your core.
- On the smallest phones held sideways, a message no longer covers a boss's health bar.
- The one-time note about a new kind of rock comes back if you opened a menu before you could read it.

## v1.35.344 — 2026-12-24
**Nothing written where you mine.** The label that sat over the cell under your beam ("Rock", "Dense rock" and the rest) is gone.
- **Dense rock shows itself:** it is the grey hatched stone, and as your beam works on it the hatch lights up line by line until it
  breaks. Plain rock cracks from its middle, as before.
- What a new kind of rock or crystal is for is said **once**, for 5 seconds, in the hint line at the bottom of the screen, then never again.
- On a phone, a quick tap on ✦ right after sliding on its ring now always places the item.
