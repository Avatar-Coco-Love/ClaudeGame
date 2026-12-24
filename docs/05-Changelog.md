# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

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

## v1.35.333 — 2026-12-20
- Planning: the next stretch is about steady rewards. Soon, once the first upgrades are bought, Shards ◆ will be able to
  stand in for missing Prisms ▲ at a price, and phones will buzz gently as you mine. Nothing changes on screen yet.

## v1.35.332 — 2026-12-20
- Behind the scenes: the phone-layout and world-code checks wait for the game to be ready instead of sleeping a fixed
  time, so every update reaches you a little sooner. Nothing changes on screen.

## v1.35.331 — 2026-12-20
- The map (N) now rings the Spire band: two faint dashed circles about the Nexus, 64 and 74 cells out, show where the
  five Spires stand until you've found them all. The legend's Spire row reads "Spires" beside a dashed ring, and the
  Guide says so too. The minimap is unchanged.

## v1.34.330 — 2026-12-20
- The "Prisms ▲ grow past 32 cells…" hint is a word shorter, so on the smallest phones with Large text it fits on two
  lines and no longer runs into the Core Matrix button.

## v1.34.329 — 2026-12-20
- The goal line now says how far you are: "Relight five dormant Spires, 64–74 cells out (you: 41)", the number counting
  up live as you dig away from the Nexus.

## v1.34.328 — 2026-12-20
- Design pass: the road to the first Spire was played and measured. Next up: the goal line will say how far out you
  are, and the map will ring the band where the Spires stand until you've found them all.

## v1.34.327 — 2026-12-20
- On phones 381–480 px wide (most phones in portrait) the hint now wraps onto a second line instead of being cut with
  "…": the goal line ("…find and relight them"), Surge's ▲ line ("…Glitches drop them too") and the facet line read whole.

## v1.34.326 — 2026-12-20
- A found Spire says what it needs: standing inside one reads "This Spire needs 80 ▲ (n fed): bring Prisms", or
  "Feeding the Spire: n / 80 ▲" while your ▲ flows in. Away from the Spires, once you've met one, the hint says
  "Spires take 80 ▲ each: Prisms grow past 32 cells". M40 the goal said is complete (v1.34).

## v1.33.325 — 2026-12-20
- Health check: on the Cycles sheet, copying a second world code right after the first no longer leaves the first
  row's label stuck on "Copied".
