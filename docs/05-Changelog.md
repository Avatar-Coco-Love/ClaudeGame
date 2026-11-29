# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

## v1.14.149 — 2026-11-29
- No change in play. Planning: a Guide to the buttons (from the menu) and a map you can zoom and drag are specced next
  after the Weave; the hunter fix that lets your beam hit a hunter pressed against the core is re-planned.

## v1.14.148 — 2026-11-29
- Touch: a swipe that starts on the minimap now aims, just like a swipe under the cargo panel on the left. Only a quick
  tap on the minimap opens the map; a mouse click on it still does.

## v1.14.147 — 2026-11-29
- Rock now reads as cut crystal: every wall is faceted into lit triangles in its own colour, brighter on the faces
  turned to the top left. Tunnels, woven walls, the world's border and structures (vaults, Spires) stay plain.
  Graphics Low keeps flat rock.

## v1.14.146 — 2026-11-29
- No change in play. The fix for the beam missing a hunter pressed against the core was measured against every balance
  check; it upsets the Deep's Surge balance under every tuning tried, so it waits for a design pass.

## v1.14.145 — 2026-11-29
- No change in play. Health check: two fixes to the hunter test bot's trace (a lone hunter hitting twice no longer
  counts as a pile-up; a one-seed trace no longer prints a pass / fail verdict).

## v1.14.144 — 2026-11-29
- No change in play. The hunter test bot can now trace every hunter contact; it found that the beam misses a hunter
  sitting right on the core (fixed next, with the hunters' Surge balance).

## v1.14.143 — 2026-11-29
- No change in play. Design pass: the Weave's Surge trouble is narrowed to the Kiln, and faceted rock is planned.

## v1.14.142 — 2026-11-29
- No change in play. The hunter test bot now tries the Weave; it helps in Drift but not yet in Surge, so the Weave's
  balance gets a design look before its test joins the release checks.

## v1.14.141 — 2026-11-29
- The Weave no longer lays rock on top of a placed Beacon, Relay, Heat Sink, Ward or Decoy: those cells stay open
  ("Something is in the way"), so a placed item is never buried, dark or out of sight.

## v1.14.140 — 2026-11-29
- No change in play. Two ideas from the owner are now on the roadmap: rock with a cut-crystal, faceted look (next after
  the Weave), and gel pockets you push through, with their own crystals and one creature (an M21 candidate).

## v1.14.139 — 2026-11-29
- A hunter walled in by the Weave now waits at the lattice instead of vanishing, and comes on the moment it opens or
  you break it. A Weave press now lays where you aim, not where the core was facing when you pressed.

## v1.14.138 — 2026-11-29
- Design pass on the Weave: no change in play yet. Found that walling a hunter in made it vanish at once, and that a
  quick press could lay a cell where the core was facing instead of where you aimed. Both are fixed next.

## v1.14.137 — 2026-11-29
- **New Research: Weave Beam (● 45).** A fifth beam mode (⊠) that lays rock instead of mining it: hold fire and the open
  cell before your beam's end fills with a pale lattice, one every quarter second, 1 ◆ from your hold each. Seal a
  thief's route in Drift, build a choke in Surge. Woven cells last 45 s (they blink before opening), up to 24 at once;
  any beam hit opens one. Not inside the Nexus ring, on anything that moves, or in a vault, Spire or lair.

## v1.14.136 — 2026-11-29
- **The Feint now turns up for real** from the Deep out: after you beam a Tracer down, the next hunter in that slot is
  often a Feint. A Feint circling your Decoy still reads your beam and dodges, so a Decoy no longer makes it a sitting target.
- Decoys hold a hunter for 3 s (was 4). In Drift a thief's touch takes 34 ◆-worth (was 30).

## v1.14.135 — 2026-11-29
- Touch, short landscape phones: switching the beam mode no longer flashes its name over the ◇ / ❖ buttons under ⟂;
  the mode's name still shows in the message by the bank, as on every screen.

## v1.14.134 — 2026-11-29
- Design notes only, nothing changes on screen yet. Next up: the **Feint** starts turning up for real in the Deep and
  beyond (until now it almost never spawned), and then **M20, the Weave**: a beam mode that lays rock for a short while,
  so you can wall off a thief's route or pin a Feint in a tunnel you made.

## v1.14.133 — 2026-11-29
- **Touch: the action buttons left the bottom-right corner,** where they got in the way of aiming. ⟂ ◎ ✦ ◇ ❖ now sit
  in the top-right with ♪ ≡ and the minimap: a row under ♪ ≡ on a portrait phone or tablet, the top row on a landscape
  phone. A beam-mode switch shows its name just below ⟂. Desktop is unchanged.

## v1.14.132 — 2026-11-28
- **M19, the Feint, is complete (v1.14).** Behind the scenes: the check that a Feint can be beaten, but is no
  easier to beat than a Tracer, now runs on every update.

## v1.13.131 — 2026-11-28
- The first time a **Feint** comes into your light, a toast says how to beat it: "A Feint reads your beam: pin it in
  a tunnel". It plays once per world. A Feint you can see now shows on the minimap and the map as a violet diamond,
  and the map's legend lists it. An Echo on Defend shoots at Feints too, so it can hit one that dodged your beam.

## v1.13.130 — 2026-11-28
- Behind the scenes: the hunter measure no longer counts hunters swept away by your core's death as ones you beamed
  down, so its kill rates for the Feint and Tracer are honest. No change in play.

## v1.13.129 — 2026-11-28
- The **Feint**'s dodge now lunges a little toward you: when your beam lands on it, it slips sideways *and*
  forward, so missing its tell costs you ground. Its white chevron points the way it will go. In a 1-wide tunnel it
  still can't dodge.

## v1.13.128 — 2026-11-28
- Design notes for the **Feint**: the next build makes it actually show up in the Deep and beyond (every other hunter
  slot), and its sideways dodge will also lunge toward you, so letting it read your beam costs you. No change in play yet.

## v1.13.127 — 2026-11-28
- Behind the scenes: a new measure of the **Feint** (the hunter that dodges your beam). It found that a player who
  beams Tracers down quickly almost never meets one; the next sessions decide how often it should appear.

## v1.13.126 — 2026-11-28
- An **older world** (from before the map grew) now says so on the title, under Continue: one quiet line naming what a
  New World would add (the Shoal & Kiln rings, 4 outer vaults and Overdrive). Continue is unchanged; an up-to-date
  world shows nothing.

## v1.13.125 — 2026-11-28
- With **Reduce motion** on, the Feint's white chevron now still shows before it darts aside: it is a still mark, and
  the only warning you get.
