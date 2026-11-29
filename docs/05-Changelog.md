# 05 — Changelog

One entry per merged PR, newest first. Version = `<major>.<minor>.<PR count>` (D-046: minor = milestones shipped; 1.0 = M5; D-105: patch = PRs since 1.0.0). `VERSION` in `src/config.js` must match the top entry
(`tests/docs.cjs` enforces it). Write for a player: what changed on screen, not how it was coded. Detail lives in `09`.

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

## v1.13.124 — 2026-11-28
- **The Feint** arrives: from the Deep out, the second hunter on your trail can be a violet diamond that reads your beam.
  Point the beam at it and a white chevron flashes on one side, then it darts that way. In a 1-wide tunnel it has nowhere
  to go: pin it there. Same Feint in Drift and Surge.

## v1.13.123 — 2026-11-28
- No change in play yet: the next enemy is chosen. **The Feint** will read your beam and sidestep it, in both modes;
  pin it in a tunnel, sweep it with Wide or Arc, or let your Echo or a Decoy deal with it. Planned for v1.14.

## v1.13.122 — 2026-11-28
- **M18 done.** The Nexus wears your feats: each feat done lights a small white dot on a corner of the Nexus's outermost
  ring, turning with it (one corner per feat, always the same one). A feat earned just now makes its corner flash.

## v1.12.121 — 2026-11-28
- The **Charted** feat now asks for 20 % of a new (large) world, down from 35 %, which was out of reach for most runs;
  an older, smaller world asks for 40 %. Visiting only the Spires never earns it: open the vaults and find the lairs.

## v1.12.120 — 2026-11-28
- Health check. On a phone, the thumb-arc buttons now move out of the way when the top-left panel grows (Surge's
  Integrity bar, Anomaly chips) instead of keeping their old spot. No gameplay change.

## v1.12.119 — 2026-11-28
- Decoys now come from a one-time Nexus build, **Lure** (▲ 30): it gives you 2 Decoys and tops them up whenever you
  bank (at the Nexus or a Relay). The Craft tab no longer sells them. A hunter drawn to a Decoy can't touch you while
  it circles: drop one at your feet and you keep your cargo (Drift) or your Integrity (Surge) for the hold. Saves that
  held a Decoy get Lure built for free.

## v1.12.118 — 2026-11-28
- Design pass, no change in play yet: the Decoy's next fix is planned. Today a hunter drawn to a Decoy at your feet
  can still rob you on the way; next it will never touch you while a Decoy holds it, and Decoys will come free at
  every deposit from a one-time Nexus build, Lure.

## v1.12.117 — 2026-11-28
- New: finishing a **Feat** now says so: a toast ("Feat: Rift runner (2 / 6)") and one bright note, once per feat (a
  reload or a mode switch never repeats it). The ending card adds a "Feats n / N" row after Bosses.

## v1.12.116 — 2026-11-28
- New: **Feats** at the bottom of the Nexus tab: six world goals (four in a smaller world) that pay nothing, each with
  its progress, e.g. "Charted 21 % / 35 %", "Rift runner 2 / 5". Quiet lairs, Open vaults, Three lights (an Anomaly of
  every kind), Charted, Overdriven, Rift runner (a rift pocket mined clean before it closes). Same in Drift and Surge.
