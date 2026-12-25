# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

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

## v1.35.343 — 2026-12-24
**A shorter Log.** Twelve of its rules are cut to two lines on a phone, so the page is quicker to read. Nothing a rule tells you is gone.

## v1.35.342 — 2026-12-24
**Light roads.** Beacons now do more than glow.
- Set Beacons up to 9 cells apart with nothing but open floor between them and a line of light joins them. Bring that line to
  the Nexus ring and it lights up: **you fly 40 % faster along it**, in Drift and in Surge.
- A rock left in the way breaks the line; mine it and the road joins at once. A chain that doesn't reach the Nexus yet is dim.
- Roads show on the map. Beacons you have already placed in a row join by themselves.
- You can carry 5 Beacons (was 3), and Place on a Beacon picks it up again.

## v1.35.341 — 2026-12-24
**The Log.** A new page that keeps track of what you have met and done.
- 17 rows: every site, event and boss. A kind you haven't met is a "?" with the ring it lives in; once you meet it, the row
  says its name and how it works; finish one and it gets a ✓ and a count.
- Open it from the pause menu, the Guide, or the Feats heading in the Nexus tab.
- It stays with you through a New World and a New Cycle. If you already have a world, it starts with what you did there.
- The long site and boss texts moved from the Guide into the Log, so the Guide is much shorter.

## v1.35.340 — 2026-12-24
Small fixes:
- On iPhones, title music and menu sounds should now start from your first tap, and come back after a call.
- The place ring always follows your arrow keys, even after you switched to another window with one held.
- The Guide says you can hold Place to choose what to set down.

## v1.35.339 — 2026-12-24
More from players' feedback:
- **Choose what to place.** Hold **B** (or hold ✦ on a phone) and a ring shows everything you carry: point and let go, or
  tap one. A Relay can go down before a Geode, in any order. A quick tap still places the next one.
- **A Geode shows it is working:** a dial fills to its next ore and a thread creeps to the rock it is turning. Its hint counts
  the seconds and says it works by itself: leave it where it is.
- **Dense rock looks like rock:** grey, hatched stone in place of violet and pink blocks with marks that looked like ore.
- **Your beam names what it hits,** and at first says what it is for.

## v1.35.338 — 2026-12-24
- Nothing new on screen: a planning update. Next from players' feedback: a Log of everything you have met and done, Beacons
  that join into fast roads of light, a Nexus whose light banks the ore you break in it, and old broken roads to repair.

## v1.35.337 — 2026-12-24
Straight from players' feedback:
- **The map is easy to find yourself on.** You are a gold arrow marked "You", pointing where you point, on the minimap too.
  The map now fills a large screen, and **M** opens it (N mutes; keys you changed yourself stay as they are).
- **Esc opens a pause menu:** Resume, Settings, Guide, Quit to title. The world waits.
- **Music and button sounds on the title** and in the menus, from your first click or key.
- **Upgrades say what they do for you** in plain words, in cells and percent. Radiance, for one: it lights and maps more
  caves round the Nexus, so you can see the ore there.
- **Feedback** says what GitHub is and how to send, with "Copy my message" if you have no account.
- The background grid lines are all equally bright.

## v1.35.336 — 2026-12-21
- On a phone the core now buzzes in your hand: a light tick as cells break, a pulse when you bank cargo, a triple pulse for
  an upgrade, a knock when you take a hit, a long swell when a Spire relights. Settings → Vibration turns it off.

## v1.35.335 — 2026-12-20
- On phones the title screen's Settings, Guide and Tutorial buttons, and the tutorial card's Title button, are now full
  finger-size (44 px), like every other button.

## v1.35.334 — 2026-12-20
- Refract: once a Core Matrix row needs Prisms ▲ you don't have, it shows a second price, "or ◆n", that pays the missing
  ▲ in Shards ◆ (12 ◆ each; your own ▲ go first). Your Shards always have a use, and going out for ▲ still pays far better.
- The hint now says where ▲ grow, and that you can refract, even when an anomaly is near.
