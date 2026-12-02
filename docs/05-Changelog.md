# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.17.179 — 2026-12-02
- Chords: six lime clusters of resonant rock in the Veil and six in the Deep, 3–4 cells (marked with three bars) round a
  rock centre. Break the first and you have 4 seconds to break the rest: do it and the chord pays 6 ◆ a cell in the Veil
  or 3 ▲ a cell in the Deep; too slow and it falls silent and turns to plain rock. Cracks you leave alone heal after a
  second, so carve in first. Same rule in Drift and Surge. Old saves keep every chord they had not seen yet.

## v1.17.178 — 2026-12-02
- Next milestone planned: the Chord. Lime clusters of resonant rock in the Veil and the Deep pay out only if you break
  every cell of one within a few seconds, in Drift and Surge alike; carve in first and pick your beam. No change in play yet.

## v1.17.177 — 2026-12-01
- The Geode milestone is complete (v1.17). Measured over 32 worlds × 20 minutes in each mode: three Geodes add about
  a sixth of a miner's income and pay back their cost in about 14 minutes, the same in Drift and Surge.
- Fix: a Geode boxed in by rock no longer grows the corner cells you could only reach by breaking its other rock.
  A corner cell grows only beside open floor, so every crystal it grows can be mined without losing a slot.

## v1.16.176 — 2026-12-01
- Geodes read from afar: a filled hexagon on the minimap and map in its ore's colour (dim until it has grown
  something), a "Geode" row in the map legend, a Geode card in the Guide's new Craft group, a soft two-note chime
  when one grows, and a "Geode grew ◆" toast on the first growth after you deposit (at most one a minute).

## v1.16.175 — 2026-12-01
- Fix: a Geode set on the line between the Veil and the Deep now grows only its own ring's crystals, and the ore it
  grew stays put after you pick it up and reload (before, some of it turned back into plain rock).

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

Older entries: `archive/changelog-*.md` (latest: `changelog-v1.14.151-v1.14.160.md`).
