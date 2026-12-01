# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.16.174 — 2026-12-01
- New craft: the Geode ⬢ (● 2 ▲ 4 ◆ 20, Craft tab). Set it on open floor in the Hearth, Veil or Deep and it slowly
  grows crystals (Prisms in the Deep) into the plain rock around it. Mine one and the rock closes up and grows again.
  Carry 2, place up to 3; B / ✦ on one picks it up. Same in Drift and Surge.

## v1.16.173 — 2026-12-01
- Planning: the Geode's plan is tightened before it is built. It will cost less (● 2 ▲ 4 ◆ 20), grow at the same
  worth in every ring, and a grown crystal you mine closes back to rock and grows again. Nothing changes on screen yet.

## v1.16.172 — 2026-12-01
- Planning: the next milestone is the Geode, a crafted seed you set in a rock alcove that slowly grows crystals
  (Prisms in the Deep) into the walls around it, the same in Drift and Surge. Nothing changes on screen yet.

## v1.16.171 — 2026-12-01
- Milestone M21, the Gel, is complete: the pockets were play-tested by a bot over 32 worlds × 15 minutes, and
  gathering beads and taking the Ripple pays the same in Drift and Surge (within 2 %). Nothing changes on screen.

## v1.15.170 — 2026-12-01
- Fix: a Ripple you finish off in the same instant your core falls or you switch modes now still pays out
  (its pocket refills and it drops 3 ▲) instead of diving and lunging again with no health left.

## v1.15.169 — 2026-12-01
- Fix: the Ripple now takes beam hits even when it surfaces right on top of your core.
- The Ripple's wounds last between surfacings (until it returns after 5 minutes), so even a starting beam
  wins in Surge over two lunges. Gel beads draw a little larger, so they read as hexagons.

## v1.15.168 — 2026-12-01
- No change in play. Play-test of the Gel: next, the Ripple will take beam hits even when it is right on top of
  your core, and keep its wounds between surfacings, so a fresh core in Surge can still win; beads will draw a bit larger.

## v1.15.167 — 2026-12-01
- New: **the Ripple**: each gel pocket hides one creature you only see by the rings it spreads. In Surge, come close
  and it tightens its rings, then lunges (16 damage) and stays surfaced for a moment: beam it down. In Drift it flees
  through the gel leaving a trail of rings and surfaces briefly at the far side: touch it to tag it. Either way the
  pocket refills to six beads and drops three Prisms ▲; the Ripple returns after five minutes of play.

## v1.15.166 — 2026-12-01
- New: **Gel beads**: each gel pocket holds six small jade hexagons. Touch one to take a Prism ▲ into cargo (it waits
  if cargo is full). A pocket grows one back every two minutes of play while it holds fewer than six; a closed tab grows
  none. Same in Drift and Surge; the gel's drag is the price of gathering them.

## v1.15.165 — 2026-12-01
- Fix: the map's legend now lists **Gel** whenever any seen part of a pocket is on screen (zoomed or panned so only its
  lower part showed, the row was missing).

## v1.15.164 — 2026-12-01
- New: **Gel pockets**: four pools of jade gel hide in the Deep of every world. Inside, the core drags (it builds speed
  slowly and moves at half pace), the beam reaches less far and your light shrinks; both come back over a couple of
  seconds after you leave. Same in Drift and Surge. Seen gel shows on the map, with a "Gel" row in its legend.

## v1.15.163 — 2026-12-01
- No change in play. Design notes: the next milestone is the **Gel**, glowing pockets in the Deep you push through,
  with beads that grow back and a creature seen only by its ripples (an ambush in Surge, a chase in Drift).

## v1.15.162 — 2026-11-30
- Changed: in **Surge**, hunters (Tracers and Pincer pairs) hit softer past the Deep: 4 less in the Shoal, 8 less in
  the Kiln. The far rings were costing Surge players about half again what Drift players paid; now the two match.

## v1.15.161 — 2026-11-30 — M20 the Weave complete
- Changed: a **woven** cell that opens by itself after 45 s now gives its 1 ◆ back to your cargo (a small Shard glint
  where it stood), if you have room. A cell you beam open, or the oldest one a 25th replaces, gives nothing back.

## v1.14.160 — 2026-11-30
- Fix: scrolling on a **trackpad** zoomed the map all the way in at once. It now zooms smoothly with the swipe; a mouse
  wheel notch still doubles or halves the view.

## v1.14.159 — 2026-11-30
- New: the **map zooms and pans**. Pinch or scroll the wheel to zoom in (down to 32 cells across), drag with a finger or
  the mouse to move around; ⌖ in its corner puts it back. A drag or pinch never closes the map; a tap still does.

## v1.14.158 — 2026-11-30
- No change in play. Design notes: the Weave will give back the Shard of a woven cell that opens by itself (next
  Weave update), and the hunters' Drift / Surge balance in the far rings was re-measured over 32 worlds for a retune.

## v1.14.157 — 2026-11-30
- New: a **Guide** button beside Settings on the title (≡ in play leads there). One card per button (♪ ≡ map ◎ ◇ ❖ ⟂ ✦
  Core Matrix) with what it does and its key (your own binding), Drift and Surge, and the resources you have found.
  Buttons you have not unlocked show dim with "Unlocks later".

## v1.14.156 — 2026-11-30
- No change in play. The Weave was measured against hunters over 32 worlds a mode: as laid by the test bot it does not
  yet save time, so its balance goes back to design before the milestone closes (the version stays 1.14).

## v1.14.155 — 2026-11-30
- The HUD card's "+n" no longer vanishes when you spend while items are still banking (crafting, a Lens call or a
  purchase mid-deposit): it keeps counting what came in during that run (B-129).

## v1.14.154 — 2026-11-30
- A hunter that slips under your core can now be beamed: Focus and a Pulse hit it at the core's nose instead of passing
  over it. To keep hunters a real threat in the outer rings, their hits there land a little harder (Pincers most).
- Behind the scenes: the faceted-rock speed check now compares whole frames with facets on and off (B-128).

## v1.14.153 — 2026-11-30
- Nothing changes in play yet. Design pass on the hunters: the fix for a hunter that parks on your core where the beam
  can't reach it is now specced to ship next, with balance checks that read real costs instead of lucky draws.

## v1.14.152 — 2026-11-30
- Nothing changes in play. Behind the scenes, the hunter balance tool now shows how noisy each cost reading is, after a
  hunter retune fell short of its bar and was held back (the next design session decides the fix).

## v1.14.151 — 2026-11-30
- **Settings → Faceted rock** (your idea): switch the cut-crystal rock shading off for flat rock, or back on. On by
  default; it remembers your choice. Graphics Low still draws flat rock either way.
