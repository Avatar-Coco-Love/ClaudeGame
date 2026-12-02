# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.18.184 — 2026-12-02
- Pulse shows its shot: while you charge, the cells a release would break now get a thin outline (the first bright,
  the rest dimmer), so you can let go the moment it is enough instead of waiting for a full charge. The Guide says so.

## v1.18.183 — 2026-12-02
- Design pass: no change in play. Next up: the Pulse beam will mark the cells a release would break, then M24 the Seep,
  springs of light that flood the tunnels you carve and make the ore beside them richer.

## v1.18.182 — 2026-12-02
- M23 The Chord is complete (v1.18). Chord cells are a little softer (as plain rock), so every chord can be struck whole
  in its 4 seconds even with a starting beam in the Veil; resolving one is as fair in Surge as in Drift.

## v1.17.181 — 2026-12-02
- Chords now read from afar: live ones pulse together, and once you strike one its other cells blink with a ring that
  drains over the 4 seconds. Each cell rings a note as it breaks, a resolved chord sounds whole, a silenced one thuds.
  A seen chord gets a lime three-dot mark on the map (legend: Chord), and the Guide explains them under Resources.

## v1.17.180 — 2026-12-02
- Health check: no change on screen. Chords were checked against everything else that cuts rock; a Spire's Wake lane
  crosses a chord in about 1 site of 37, as designed (its break starts that chord's window).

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

Older entries: `archive/changelog-*.md` (latest: `changelog-v1.15.161-v1.15.170.md`).
